<script lang="ts">
import {
	Blocks,
	Brain,
	Pause,
	Play,
	Scissors,
	Skull,
	Swords,
	Upload,
	Volume2,
	VolumeX,
	X,
} from 'lucide-svelte';
import { onDestroy, onMount, tick } from 'svelte';
// biome-ignore lint/correctness/noUnusedImports: i18n translation
import { _ } from 'svelte-i18n';
import { audio } from '../../audio/engine.svelte';
import { os } from '../../state/os.svelte';
import { GAMES, type GameEntry, getGame } from './catalog';
import GamePad from './controls/GamePad.svelte';
import { KEYMAP, UI_KEYS, type UiAction } from './controls/keymap';
import { type GbButton, GbEmulator } from './emulator';

const ROM_CACHE = new Map<string, ArrayBuffer>();
const BAT_KEY = (id: string) => `gb-battery-${id}`;
const STATE_KEY = (id: string) => `gb-state-${id}`;
const CUSTOM_ID = 'custom';
const MAX_ROM_BYTES = 8 * 1024 * 1024;

const CARD_ICONS = {
	swords: Swords,
	brain: Brain,
	blocks: Blocks,
	scissors: Scissors,
	skull: Skull,
} as const;

type Status = 'menu' | 'loading' | 'ready' | 'missing' | 'error';

let view = $state<'menu' | 'emu'>('menu');
let gameId = $state<string | null>(null);
let status = $state<Status>('menu');
let emu = $state<GbEmulator | null>(null);
let paused = $state(false);
let muted = $state(false);
let showHelp = $state(false);
let coarse = $state(false);
let keysAttached = false;
/** Invalidated by every destroyEmu() so a boot finishing after exit bails out. */
let bootSeq = 0;
let customName = $state('');
let battId = $state('');
let fileInput: HTMLInputElement | null = $state(null);

let canvasEl: HTMLCanvasElement | null = $state(null);

const game = $derived<GameEntry | undefined>(
	gameId === CUSTOM_ID
		? {
				id: CUSTOM_ID,
				title: customName || 'Custom ROM',
				rom: customName,
				accent: '#8b98a9',
				icon: 'blocks',
				license: '',
			}
		: gameId
			? getGame(gameId)
			: undefined,
);

function loadBattery(id: string): Uint8Array | undefined {
	try {
		const raw = localStorage.getItem(BAT_KEY(id));
		if (!raw) return undefined;
		const u8 = new Uint8Array(JSON.parse(raw) as number[]);
		return u8.length > 0 ? u8 : undefined;
	} catch {
		return undefined;
	}
}

function saveBattery(id: string, bytes: Uint8Array) {
	try {
		localStorage.setItem(BAT_KEY(id), JSON.stringify(Array.from(bytes)));
	} catch {
		/* quota ignored */
	}
}

function loadSavedState(id: string): Uint8Array | undefined {
	try {
		const raw = localStorage.getItem(STATE_KEY(id));
		if (!raw) return undefined;
		const u8 = new Uint8Array(JSON.parse(raw) as number[]);
		return u8.length > 0 ? u8 : undefined;
	} catch {
		return undefined;
	}
}

function stashSnapshot() {
	// Snapshot only when paused: exiting while running means a fresh boot
	// next time. (Battery SRAM always persists — that's the cartridge's own
	// save, independent of this snapshot.)
	if (!emu || !battId || !paused) return;
	try {
		const snap = emu.saveState();
		if (snap)
			localStorage.setItem(STATE_KEY(battId), JSON.stringify(Array.from(snap)));
	} catch {
		/* quota ignored */
	}
}

function customStore(name: string): string {
	return `custom-${name
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.slice(0, 40)}`;
}

function saveProgress() {
	os.saveAppState('games', { gameId, customName, store: battId });
}

function clearSnapshot(id: string) {
	try {
		localStorage.removeItem(STATE_KEY(id));
	} catch {
		/* ignore */
	}
}

function destroyEmu() {
	bootSeq++;
	if (emu) {
		emu.destroy();
		emu = null;
	}
	detachKeys();
}

async function boot(
	entry: { id: string; title: string },
	loadRom: () => Promise<ArrayBuffer>,
	store: string,
	opts?: { startPaused?: boolean },
) {
	destroyEmu();
	const seq = bootSeq;
	gameId = entry.id;
	battId = store;
	if (entry.id === CUSTOM_ID) customName = entry.title;
	view = 'emu';
	status = 'loading';
	paused = false;
	// Don't mix game audio with music.
	audio.pause();
	await tick();
	if (seq !== bootSeq) return;
	try {
		const rom = await loadRom();
		if (seq !== bootSeq) return;
		if (!canvasEl) throw new Error('no-canvas');
		const em = await GbEmulator.create(canvasEl, {
			rom,
			battery: loadBattery(store),
			muted,
			onBattery: (b) => saveBattery(store, b),
		});
		if (seq !== bootSeq) {
			em.destroy();
			return;
		}
		// Restore exact position only if we left paused (e.g. after lock).
		// Otherwise the ROM boots fresh from the start.
		const snap = loadSavedState(store);
		const restored = snap ? em.loadState(snap) : false;
		emu = em;
		status = 'ready';
		paused = false;
		if (restored && opts?.startPaused) {
			// No gesture here (remount): leave it paused so resume — and its
			// audio — happens on user tap.
			em.pause();
			paused = true;
		}
		attachKeys();
		saveProgress();
	} catch (e) {
		if (seq !== bootSeq) return;
		status = (e as Error).message === 'missing' ? 'missing' : 'error';
	}
}

async function selectGame(id: string, opts?: { startPaused?: boolean }) {
	const g = getGame(id);
	if (!g) return;
	await boot(
		{ id: g.id, title: g.title },
		async () => {
			let rom = ROM_CACHE.get(id);
			if (!rom) {
				const res = await fetch(`/roms/${g.rom}`);
				if (!res.ok) throw new Error('missing');
				rom = await res.arrayBuffer();
				ROM_CACHE.set(id, rom);
			}
			return rom;
		},
		id,
		opts,
	);
}

async function loadCustomFile(file: File) {
	if (
		!/\.gbc?$/i.test(file.name) ||
		file.size === 0 ||
		file.size > MAX_ROM_BYTES
	) {
		destroyEmu();
		gameId = CUSTOM_ID;
		battId = customStore(file.name);
		customName = file.name;
		view = 'emu';
		status = 'error';
		paused = false;
		return;
	}
	const bytes = await file.arrayBuffer();
	ROM_CACHE.set(CUSTOM_ID, bytes);
	await boot(
		{ id: CUSTOM_ID, title: file.name },
		async () => bytes,
		customStore(file.name),
	);
}

function onFilePicked(e: Event) {
	const input = e.target as HTMLInputElement;
	const file = input.files?.[0];
	input.value = '';
	if (file) void loadCustomFile(file);
}

function exitToMenu() {
	if (paused) stashSnapshot();
	else if (battId) clearSnapshot(battId);
	destroyEmu();
	view = 'menu';
	gameId = null;
	status = 'menu';
	paused = false;
	os.saveAppState('games', { gameId: null, customName: '', store: '' });
}

function pauseGame() {
	if (emu && status === 'ready' && !paused) {
		emu.pause();
		paused = true;
	}
}

function resumeGame() {
	if (emu && status === 'ready' && paused) {
		emu.resume();
		paused = false;
	}
}

function toggleMute() {
	muted = !muted;
	emu?.setMuted(muted);
}

function doAction(action: UiAction) {
	if (action === 'menu') exitToMenu();
	else if (action === 'pause') paused ? resumeGame() : pauseGame();
	else if (action === 'mute') toggleMute();
	else if (action === 'help') showHelp = !showHelp;
}

function press(btn: GbButton, down: boolean) {
	emu?.setButton(btn, down);
}

function releaseAll() {
	const buttons: GbButton[] = [
		'up',
		'down',
		'left',
		'right',
		'a',
		'b',
		'start',
		'select',
	];
	for (const b of buttons) emu?.setButton(b, false);
}

function onKeyDown(e: KeyboardEvent) {
	// keepAlive keeps this listener mounted while another app is shown.
	if (!emu || status !== 'ready' || os.activeApp !== 'games' || !os.unlocked)
		return;
	const t = e.target as HTMLElement | null;
	if (
		t &&
		(t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
	)
		return;
	const btn = KEYMAP[e.code];
	if (btn) {
		e.preventDefault();
		emu.setButton(btn, true);
		return;
	}
	const action = UI_KEYS[e.code];
	if (action && !e.repeat) {
		e.preventDefault();
		doAction(action);
	}
}

function onKeyUp(e: KeyboardEvent) {
	if (!emu) return;
	const btn = KEYMAP[e.code];
	if (btn) {
		e.preventDefault();
		emu.setButton(btn, false);
	}
}

function onBlur() {
	releaseAll();
}

function attachKeys() {
	if (keysAttached || typeof window === 'undefined') return;
	keysAttached = true;
	window.addEventListener('keydown', onKeyDown);
	window.addEventListener('keyup', onKeyUp);
	window.addEventListener('blur', onBlur);
}

function detachKeys() {
	if (!keysAttached || typeof window === 'undefined') return;
	keysAttached = false;
	releaseAll();
	window.removeEventListener('keydown', onKeyDown);
	window.removeEventListener('keyup', onKeyUp);
	window.removeEventListener('blur', onBlur);
}

function onVisibility() {
	if (document.visibilityState === 'hidden') pauseGame();
}

onMount(() => {
	coarse =
		window.matchMedia?.('(pointer: coarse), (max-width: 640px)').matches ??
		false;
	document.addEventListener('visibilitychange', onVisibility);
	// Resume where we left off (e.g. after lock): reload ROM + snapshot,
	// starting paused (no gesture on remount, so no autoplay).
	const saved = os.loadAppState<{
		gameId: string | null;
		customName?: string;
		store?: string;
	}>('games');
	if (saved?.gameId && getGame(saved.gameId)) {
		void selectGame(saved.gameId, { startPaused: true });
	} else if (saved?.gameId === CUSTOM_ID && saved.store) {
		const cached = ROM_CACHE.get(CUSTOM_ID);
		if (cached) {
			const store = saved.store;
			customName = saved.customName ?? 'Custom ROM';
			void boot(
				{ id: CUSTOM_ID, title: customName },
				async () => cached,
				store,
				{
					startPaused: true,
				},
			);
		}
	}
	return () => document.removeEventListener('visibilitychange', onVisibility);
});

// Auto-pause when leaving the app or locking (component stays mounted
// thanks to keepAlive; resume is always manual for autoplay safety).
$effect(() => {
	if ((os.activeApp !== 'games' || !os.unlocked) && emu && status === 'ready') {
		pauseGame();
	}
});

onDestroy(() => {
	stashSnapshot();
	os.saveAppState('games', { gameId });
	destroyEmu();
});
</script>

<div class="flex min-h-0 flex-1 flex-col bg-[#011627]">
	{#if view === 'menu'}
		<div
			class="os-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3"
		>
			{#each GAMES as g (g.id)}
				{@const Icon = CARD_ICONS[g.icon]}
				<button
					type="button"
					onclick={() => selectGame(g.id)}
					class="group flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 text-left transition-all hover:scale-[1.02] hover:border-white/25 active:scale-[0.98]"
				>
					<span
						class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl"
						style="background: {g.accent}22; border: 1px solid {g.accent}55; color: {g.accent}"
					>
						<Icon size={28} aria-hidden="true" />
					</span>
					<span class="min-w-0 flex-1">
						<span class="block truncate text-sm font-bold text-white"
							>{g.title}</span
						>
						<span
							class="mt-0.5 inline-block rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-slate-300"
						>
							GAME BOY
						</span>
						<span class="mt-1 block truncate text-[10px] text-slate-500"
							>{g.license}</span
						>
					</span>
					<span
						aria-hidden="true"
						class="shrink-0 text-lg text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
						>›</span
					>
				</button>
			{/each}
			<button
				type="button"
				onclick={() => fileInput?.click()}
				aria-label={$_('os.games.customTitle')}
				class="group flex w-full items-center gap-3 rounded-2xl border border-dashed border-white/20 bg-transparent p-3 text-left transition-all hover:scale-[1.02] hover:border-white/40 active:scale-[0.98]"
			>
				<span
					class="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-slate-300"
				>
					<Upload size={26} aria-hidden="true" />
				</span>
				<span class="min-w-0 flex-1">
					<span class="block truncate text-sm font-bold text-white">
						{$_('os.games.customTitle')}
					</span>
					<span class="mt-1 block truncate text-[10px] text-slate-500">
						{$_('os.games.customSub')}
					</span>
				</span>
				<span
					aria-hidden="true"
					class="shrink-0 text-lg text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
					>›</span
				>
			</button>
			<input
				bind:this={fileInput}
				type="file"
				accept=".gb,.gbc"
				hidden
				onchange={onFilePicked}
			>
		</div>
	{:else}
		<div class="flex min-h-0 flex-1 flex-col gap-1.5 p-2">
			<div class="relative flex min-h-0 flex-1 items-center justify-center">
				<canvas
					bind:this={canvasEl}
					width="160"
					height="144"
					aria-label={game ? `${game.title} screen` : 'Game screen'}
					class="h-full max-w-full rounded-lg border border-[#1E2D3D] bg-black"
					style="aspect-ratio: 10 / 9; image-rendering: pixelated;"
				></canvas>
				{#if status === 'loading'}
					<div
						class="absolute inset-0 flex items-center justify-center rounded-lg bg-black/70"
					>
						<p class="animate-pulse text-xs text-slate-300">
							{$_('os.games.loading')}
						</p>
					</div>
				{/if}
				{#if status === 'missing'}
					<div
						class="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-[#011627]/95 p-4 text-center"
					>
						<p class="text-sm font-bold text-white">
							{$_('os.games.missingTitle')}
						</p>
						<p class="text-[11px] text-slate-400">
							{$_('os.games.missingText')}
						</p>
						<code
							class="rounded bg-white/10 px-2 py-1 text-[11px] text-[#fea55f]"
							>static/roms/{game?.rom}</code
						>
						<button
							type="button"
							onclick={exitToMenu}
							class="mt-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-white hover:border-white/40"
						>
							{$_('os.games.exit')}
						</button>
					</div>
				{/if}
				{#if status === 'error'}
					<div
						class="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-[#011627]/95 p-4 text-center"
					>
						<p class="text-sm font-bold text-white">
							{$_('os.games.invalidTitle')}
						</p>
						<p class="text-[11px] text-slate-400">
							{$_('os.games.invalidText')}
						</p>
						<button
							type="button"
							onclick={exitToMenu}
							class="mt-1 rounded-lg border border-white/20 px-3 py-1.5 text-xs text-white hover:border-white/40"
						>
							{$_('os.games.exit')}
						</button>
					</div>
				{/if}
				{#if status === 'ready' && paused}
					<button
						type="button"
						onclick={resumeGame}
						aria-label={$_('os.games.resume')}
						class="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-black/70"
					>
						<span
							class="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black"
						>
							<Play size={22} />
						</span>
						<span class="text-xs font-medium text-white"
							>{$_('os.games.resume')}</span
						>
					</button>
				{/if}
			</div>
			<div
				class="flex shrink-0 items-center justify-center gap-1.5"
				role="toolbar"
				aria-label={game?.title ?? 'Game'}
			>
				<button
					type="button"
					onclick={exitToMenu}
					aria-label={$_('os.games.exit')}
					class="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:text-white"
				>
					<X size={16} />
				</button>
				<button
					type="button"
					onclick={() => (paused ? resumeGame() : pauseGame())}
					aria-label={paused ? $_('os.games.resume') : $_('os.games.pause')}
					disabled={status !== 'ready'}
					class="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:text-white disabled:opacity-40"
				>
					{#if paused}
						<Play size={16} />
					{:else}
						<Pause size={16} />
					{/if}
				</button>
				<button
					type="button"
					onclick={toggleMute}
					aria-label={muted ? $_('os.games.unmute') : $_('os.games.mute')}
					aria-pressed={muted}
					disabled={status !== 'ready'}
					class="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:text-white disabled:opacity-40"
				>
					{#if muted}
						<VolumeX size={16} />
					{:else}
						<Volume2 size={16} />
					{/if}
				</button>
				<button
					type="button"
					onclick={() => (showHelp = !showHelp)}
					aria-label={$_('os.games.help')}
					aria-expanded={showHelp}
					class="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-slate-300 hover:text-white"
				>
					<span class="text-sm font-bold">?</span>
				</button>
			</div>
			{#if showHelp && !coarse}
				<div
					class="grid shrink-0 grid-cols-2 gap-x-3 gap-y-1 rounded-xl bg-white/5 px-3 py-2 text-[10px] text-slate-300"
				>
					<span><b>← ↑ ↓ →</b> · {$_('os.games.kDpad')}</span>
					<span
						><b>Z</b>
						· {$_('os.games.kB')} · <b>X</b> · {$_('os.games.kA')}</span
					>
					<span
						><b>Enter</b>
						· {$_('os.games.kStart')} · <b>Shift</b> ·
						{$_('os.games.kSelect')}</span
					>
					<span
						><b>P</b>
						· {$_('os.games.kPause')} · <b>M</b> · {$_('os.games.kMute')} ·
						<b>Esc</b>
						· {$_('os.games.kMenu')}</span
					>
				</div>
			{/if}
			{#if coarse && status === 'ready'}
				<GamePad press={(btn, down) => press(btn, down)} />
			{/if}
		</div>
	{/if}
</div>

<style>
canvas {
	max-height: 100%;
}
@media (prefers-reduced-motion: reduce) {
	.group {
		transition: none;
	}
}
</style>
