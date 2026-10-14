import type { GbButton } from '../emulator';

/** Keyboard map (scoped by GamesApp: only active while the emulator runs). */
export const KEYMAP: Record<string, GbButton> = {
	ArrowUp: 'up',
	ArrowDown: 'down',
	ArrowLeft: 'left',
	ArrowRight: 'right',
	KeyZ: 'b',
	KeyX: 'a',
	Enter: 'start',
	ShiftLeft: 'select',
	ShiftRight: 'select',
};

export type UiAction = 'menu' | 'pause' | 'mute' | 'help';

/** UI shortcuts (handled by GamesApp, not the emulator core). */
export const UI_KEYS: Record<string, UiAction> = {
	Escape: 'menu',
	KeyP: 'pause',
	KeyM: 'mute',
	Slash: 'help',
};

export const KEY_LABELS: { code: string; label: string }[] = [
	{ code: '← ↑ ↓ →', label: 'D-pad' },
	{ code: 'Z', label: 'B' },
	{ code: 'X', label: 'A' },
	{ code: 'Enter', label: 'Start' },
	{ code: 'Shift', label: 'Select' },
	{ code: 'P', label: 'Pause' },
	{ code: 'M', label: 'Mute' },
	{ code: 'Esc', label: 'Menu' },
];
