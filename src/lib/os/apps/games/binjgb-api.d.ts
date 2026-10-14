/**
 * Minimal ambient types for the vendored binjgb WASM module
 * (static/vendor/binjgb/binjgb.js — Emscripten MODULARIZE/UMD build).
 * Only the functions used by src/lib/os/apps/games/emulator.ts are declared.
 */

export type BinjgbModule = {
	HEAP8: { buffer: ArrayBuffer };
	_malloc(size: number): number;
	_free(ptr: number): void;
	_emulator_new_simple(
		romPtr: number,
		romSize: number,
		sampleRate: number,
		audioFrames: number,
		cgbColorCurve: number,
	): number;
	_emulator_delete(e: number): void;
	_emulator_run_until_f64(e: number, ticks: number): number;
	_emulator_get_ticks_f64(e: number): number;
	_emulator_was_ext_ram_updated(e: number): number;
	_emulator_read_ext_ram(e: number, fileDataPtr: number): void;
	_emulator_write_ext_ram(e: number, fileDataPtr: number): void;
	_emulator_set_builtin_palette(e: number, paletteId: number): void;
	_get_file_data_ptr(fileDataPtr: number): number;
	_get_file_data_size(fileDataPtr: number): number;
	_file_data_delete(fileDataPtr: number): void;
	_ext_ram_file_data_new(e: number): number;
	_state_file_data_new(e: number): number;
	_emulator_read_state(e: number, fileDataPtr: number): void;
	_emulator_write_state(e: number, fileDataPtr: number): void;
	_joypad_new(): number;
	_joypad_delete(joypadPtr: number): void;
	_emulator_set_default_joypad_callback(e: number, joypadPtr: number): void;
	_get_audio_buffer_ptr(e: number): number;
	_get_audio_buffer_capacity(e: number): number;
	_get_frame_buffer_ptr(e: number): number;
	_get_frame_buffer_size(e: number): number;
	_set_joyp_up(e: number, down: boolean): void;
	_set_joyp_down(e: number, down: boolean): void;
	_set_joyp_left(e: number, down: boolean): void;
	_set_joyp_right(e: number, down: boolean): void;
	_set_joyp_select(e: number, down: boolean): void;
	_set_joyp_start(e: number, down: boolean): void;
	_set_joyp_B(e: number, down: boolean): void;
	_set_joyp_A(e: number, down: boolean): void;
};

export type BinjgbFactory = (opts?: {
	locateFile?: (path: string) => string;
}) => Promise<BinjgbModule>;

declare global {
	// Exposed by the classic <script> tag (UMD global fallback).
	// eslint-disable-next-line no-var
	var Binjgb: BinjgbFactory | undefined;
}
