export type GameEntry = {
	id: string;
	title: string;
	/** File inside static/roms/ (provided separately, never bundled). */
	rom: string;
	/** Accent color for the menu card. */
	accent: string;
	/** Lucide icon name key used by the menu card. */
	icon: 'rabbit' | 'blocks' | 'flag';
	/** License / source of the ROM file. Fill in when adding the ROM. */
	license: string;
};

export const GAMES: GameEntry[] = [
	{
		id: 'pokemon',
		title: 'Pokémon',
		rom: 'Pokemon-Red_Version.gb',
		accent: '#f5c518',
		icon: 'rabbit',
		license: 'Commercial — local user copy, not distributed',
	},
	{
		id: 'tetris',
		title: 'Tetris',
		rom: 'Tetris.gb',
		accent: '#22d3ee',
		icon: 'blocks',
		license: 'Commercial — local user copy, not distributed',
	},
	{
		id: 'mario',
		title: 'Super Mario',
		rom: 'Super_Mario_Land.gb',
		accent: '#ef4444',
		icon: 'flag',
		license: 'Commercial — local user copy, not distributed',
	},
];

export function getGame(id: string): GameEntry | undefined {
	return GAMES.find((g) => g.id === id);
}
