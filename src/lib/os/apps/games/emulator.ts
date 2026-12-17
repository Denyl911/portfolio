import type { BinjgbModule } from './binjgb-api';

const VENDOR = '/vendor/binjgb';
const GB_W = 160;
const GB_H = 144;
const TICKS_PER_SEC = 4194304;
const EVT_NEW_FRAME = 1;
const EVT_AUDIO_FULL = 2;
const EVT_UNTIL_TICKS = 4;
const AUDIO_FRAMES = 4096;
const AUDIO_LATENCY_SEC = 0.1;
const MAX_UPDATE_SEC = 5 / 60;
/** SameBoy "Emulate Hardware" CGB color curve (per product decision). */
const CGB_COLOR_CURVE = 1;
const VOLUME = 0.5;

export type GbButton =
	| 'up'
	| 'down'
	| 'left'
	| 'right'
	| 'a'
	| 'b'
	| 'start'
	| 'select';

export type GbCreateOpts = {
	rom: ArrayBuffer;
	battery?: Uint8Array;
	muted?: boolean;
	onBattery?: (bytes: Uint8Array) => void;
};

let modulePromise: Promise<BinjgbModule> | null = null;
let scriptRequested = false;

function loadScript(): Promise<void> {
	if (typeof document === 'undefined')
		return Promise.reject(new Error('no-dom'));
	const existing =
		document.querySelector<HTMLScriptElement>(`script[data-binjgb]`);
	if (existing) {
		if ((globalThis as unknown as { Binjgb?: unknown }).Binjgb)
			return Promise.resolve();
		return new Promise((resolve, reject) => {
			existing.addEventListener('load', () => resolve());
			existing.addEventListener('error', () =>
				reject(new Error('binjgb script failed')),
			);
		});
	}
	if (scriptRequested) {
		return new Promise((resolve, reject) => {
			const iv = setInterval(() => {
				if ((globalThis as unknown as { Binjgb?: unknown }).Binjgb) {
					clearInterval(iv);
					resolve();
				}
			}, 50);
			setTimeout(() => {
				clearInterval(iv);
				reject(new Error('binjgb script timeout'));
			}, 15000);
		});
	}
	scriptRequested = true;
	return new Promise((resolve, reject) => {
		const s = document.createElement('script');
		s.src = `${VENDOR}/binjgb.js`;
		s.dataset.binjgb = '1';
		s.onload = () => resolve();
		s.onerror = () => reject(new Error('binjgb script failed'));
		document.head.appendChild(s);
	});
}

/** Load (once) and instantiate the vendored binjgb WASM module. */
export function loadModule(): Promise<BinjgbModule> {
	if (!modulePromise) {
		modulePromise = loadScript().then(() => {
			const factory = (globalThis as unknown as { Binjgb?: unknown }).Binjgb as
				| import('./binjgb-api').BinjgbFactory
				| undefined;
			if (!factory) throw new Error('Binjgb factory missing');
			return factory({ locateFile: (p: string) => `${VENDOR}/${p}` });
		});
		modulePromise.catch(() => {
			modulePromise = null;
			scriptRequested = false;
		});
	}
	return modulePromise;
}

function wasmBytes(
	module: BinjgbModule,
	ptr: number,
	size: number,
): Uint8Array {
	return new Uint8Array(module.HEAP8.buffer, ptr, size);
}

export class GbEmulator {
	private raf = 0;
	private lastRafSec = 0;
	private leftoverTicks = 0;
	private batteryTimer: ReturnType<typeof setInterval> | null = null;
	private batteryDirty = false;
	private destroyed = false;

	private constructor(
		private module: BinjgbModule,
		private e: number,
		private joypadPtr: number,
		private ctx2d: CanvasRenderingContext2D,
		private image: ImageData,
		private actx: AudioContext,
		private gain: GainNode,
		private audioBuf: Uint8Array,
		private audioStartSec: number,
		private opts: GbCreateOpts,
	) {}

	static async create(
		canvas: HTMLCanvasElement,
		opts: GbCreateOpts,
	): Promise<GbEmulator> {
		const module = await loadModule();
		const size = (opts.rom.byteLength + 0x7fff) & ~0x7fff;
		const romPtr = module._malloc(size);
		wasmBytes(module, romPtr, size).fill(0).set(new Uint8Array(opts.rom));
		const actx = new AudioContext({ latencyHint: 'interactive' });
		await actx.resume().catch(() => {});
		const e = module._emulator_new_simple(
			romPtr,
			size,
			actx.sampleRate,
			AUDIO_FRAMES,
			CGB_COLOR_CURVE,
		);
		if (e === 0) {
			// NOTE: no _free(romPtr) here — emulator_new() already ran
			// emulator_delete() internally, which owns and frees the ROM data.
			await actx.close().catch(() => {});
			throw new Error('Invalid ROM.');
		}
		const gain = actx.createGain();
		gain.gain.value = opts.muted ? 0 : 1;
		gain.connect(actx.destination);

		const ctx2d = canvas.getContext('2d');
		if (!ctx2d) {
			module._emulator_delete(e);
			await actx.close().catch(() => {});
			throw new Error('No 2d context.');
		}
		// The core only polls buttons through a registered joypad callback;
		// without this, set_joyp_* writes go nowhere (no rewind needed).
		const joypadPtr = module._joypad_new();
		module._emulator_set_default_joypad_callback(e, joypadPtr);
		if (opts.battery && opts.battery.byteLength > 0) {
			GbEmulator.loadBatteryInto(module, e, opts.battery);
		}
		const emu = new GbEmulator(
			module,
			e,
			joypadPtr,
			ctx2d,
			ctx2d.createImageData(GB_W, GB_H),
			actx,
			gain,
			new Uint8Array(
				module.HEAP8.buffer,
				module._get_audio_buffer_ptr(e),
				module._get_audio_buffer_capacity(e),
			),
			0,
			opts,
		);
		emu.batteryTimer = setInterval(() => emu.flushBattery(), 1000);
		emu.run();
		return emu;
	}

	private withFileData(
		make: () => number,
		cb: (ptr: number, buf: Uint8Array) => void,
	) {
		const fileDataPtr = make();
		const buf = wasmBytes(
			this.module,
			this.module._get_file_data_ptr(fileDataPtr),
			this.module._get_file_data_size(fileDataPtr),
		);
		try {
			cb(fileDataPtr, buf);
		} finally {
			this.module._file_data_delete(fileDataPtr);
		}
	}

	private static loadBatteryInto(
		module: BinjgbModule,
		e: number,
		saved: Uint8Array,
	) {
		const fileDataPtr = module._ext_ram_file_data_new(e);
		const buf = wasmBytes(
			module,
			module._get_file_data_ptr(fileDataPtr),
			module._get_file_data_size(fileDataPtr),
		);
		try {
			if (buf.byteLength === saved.byteLength) {
				buf.set(saved);
				module._emulator_read_ext_ram(e, fileDataPtr);
			}
		} finally {
			module._file_data_delete(fileDataPtr);
		}
	}

	saveState(): Uint8Array | null {
		if (this.destroyed) return null;
		let out: Uint8Array | null = null;
		this.withFileData(
			() => this.module._state_file_data_new(this.e),
			(fileDataPtr, buf) => {
				this.module._emulator_write_state(this.e, fileDataPtr);
				out = new Uint8Array(buf);
			},
		);
		return out;
	}

	loadState(saved: Uint8Array): boolean {
		if (this.destroyed) return false;
		let ok = false;
		this.withFileData(
			() => this.module._state_file_data_new(this.e),
			(fileDataPtr, buf) => {
				if (buf.byteLength === saved.byteLength) {
					buf.set(saved);
					this.module._emulator_read_state(this.e, fileDataPtr);
					ok = true;
				}
			},
		);
		return ok;
	}

	private flushBattery() {
		if (this.destroyed || !this.batteryDirty || !this.opts.onBattery) return;
		this.batteryDirty = false;
		this.withFileData(
			() => this.module._ext_ram_file_data_new(this.e),
			(fileDataPtr, buf) => {
				this.module._emulator_write_ext_ram(this.e, fileDataPtr);
				this.opts.onBattery?.(new Uint8Array(buf));
			},
		);
	}

	private frameSize(): number {
		return this.module._get_frame_buffer_size(this.e);
	}

	private frameBytes(): Uint8Array {
		return wasmBytes(
			this.module,
			this.module._get_frame_buffer_ptr(this.e),
			this.frameSize(),
		);
	}

	private runUntil(ticks: number) {
		for (;;) {
			const event = this.module._emulator_run_until_f64(this.e, ticks);
			if (event & EVT_NEW_FRAME) {
				this.image.data.set(this.frameBytes());
			}
			if (event & EVT_AUDIO_FULL) {
				this.pushAudio();
			}
			if (event & EVT_UNTIL_TICKS) break;
		}
		if (this.module._emulator_was_ext_ram_updated(this.e)) {
			this.batteryDirty = true;
		}
	}

	private pushAudio() {
		const nowSec = this.actx.currentTime;
		const startAt = this.audioStartSec || nowSec + AUDIO_LATENCY_SEC;
		if (startAt < nowSec) {
			this.audioStartSec = nowSec + AUDIO_LATENCY_SEC;
			return;
		}
		const buffer = this.actx.createBuffer(
			2,
			AUDIO_FRAMES,
			this.actx.sampleRate,
		);
		const ch0 = buffer.getChannelData(0);
		const ch1 = buffer.getChannelData(1);
		for (let i = 0; i < AUDIO_FRAMES; i++) {
			// Same sample math as upstream simple.js (unsigned buffer * volume).
			ch0[i] = (this.audioBuf[2 * i] * VOLUME) / 255;
			ch1[i] = (this.audioBuf[2 * i + 1] * VOLUME) / 255;
		}
		const src = this.actx.createBufferSource();
		src.buffer = buffer;
		src.connect(this.gain);
		src.start(startAt);
		this.audioStartSec = startAt + AUDIO_FRAMES / this.actx.sampleRate;
	}

	private loop = (startMs: number) => {
		if (this.destroyed) return;
		this.raf = requestAnimationFrame(this.loop);
		const startSec = startMs / 1000;
		const deltaSec = Math.max(startSec - (this.lastRafSec || startSec), 0);
		const deltaTicks = Math.min(deltaSec, MAX_UPDATE_SEC) * TICKS_PER_SEC;
		const runUntilTicks = this.ticks + deltaTicks - this.leftoverTicks;
		this.runUntil(runUntilTicks);
		this.leftoverTicks = (this.ticks - runUntilTicks) | 0;
		this.lastRafSec = startSec;
		this.ctx2d.putImageData(this.image, 0, 0);
	};

	private get ticks(): number {
		return this.module._emulator_get_ticks_f64(this.e);
	}

	private run() {
		this.lastRafSec = 0;
		this.leftoverTicks = 0;
		this.audioStartSec = 0;
		this.raf = requestAnimationFrame(this.loop);
	}

	get paused(): boolean {
		return this.raf === 0;
	}

	pause() {
		if (this.raf !== 0) {
			cancelAnimationFrame(this.raf);
			this.raf = 0;
			this.flushBattery();
			this.actx.suspend().catch(() => {});
		}
	}

	resume() {
		if (this.raf === 0 && !this.destroyed) {
			this.actx.resume().catch(() => {});
			this.run();
		}
	}

	setButton(btn: GbButton, down: boolean) {
		const fn =
			btn === 'up'
				? this.module._set_joyp_up
				: btn === 'down'
					? this.module._set_joyp_down
					: btn === 'left'
						? this.module._set_joyp_left
						: btn === 'right'
							? this.module._set_joyp_right
							: btn === 'select'
								? this.module._set_joyp_select
								: btn === 'start'
									? this.module._set_joyp_start
									: btn === 'b'
										? this.module._set_joyp_B
										: this.module._set_joyp_A;
		fn.call(this.module, this.e, down);
	}

	setMuted(muted: boolean) {
		this.gain.gain.value = muted ? 0 : 1;
	}

	destroy() {
		if (this.destroyed) return;
		// Flush before flagging destroyed: flushBattery() no-ops when destroyed.
		this.flushBattery();
		this.destroyed = true;
		if (this.raf !== 0) cancelAnimationFrame(this.raf);
		this.raf = 0;
		if (this.batteryTimer) clearInterval(this.batteryTimer);
		this.actx.close().catch(() => {});
		// NOTE: no _free(romPtr) — ownership of the ROM bytes transferred to
		// the emulator at creation; emulator_delete() frees them.
		this.module._emulator_delete(this.e);
		this.module._joypad_delete(this.joypadPtr);
	}
}

export const GB_SCREEN = { w: GB_W, h: GB_H };
