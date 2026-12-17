export type GameEntry = {
	id: string;
	title: string;
	/** File inside static/roms/ (provided separately, never bundled). */
	rom: string;
	/** Accent color for the menu card. */
	accent: string;
	/** Lucide icon name key used by the menu card. */
	icon: 'swords' | 'brain' | 'blocks' | 'scissors' | 'skull';
	/** License / source of the ROM file. Fill in when adding the ROM. */
	license: string;
};

/** Open-source homebrew ROMs — safe to ship with the app. */
export const GAMES: GameEntry[] = [
	{
		id: 'enkidu',
		title: 'Enkidu',
		rom: 'Enkidu_jam-CORRECTED.gbc',
		accent: '#a78bfa',
		icon: 'swords',
		license: 'Open source · GBJAM entry',
	},
	{
		id: 'memory-palace',
		title: 'Memory Palace',
		rom: 'MEMORYPALACE_jam.gbc',
		accent: '#f472b6',
		icon: 'brain',
		license: 'Open source · GBJAM entry',
	},
	{
		id: 'ormblok',
		title: 'OrmBlok',
		rom: 'OrmBlok_jam.gbc',
		accent: '#22d3ee',
		icon: 'blocks',
		license: 'Open source · GBJAM entry',
	},
	{
		id: 'sheep-split',
		title: 'SheepSplit',
		rom: 'SheepSplit_v1.0_jam.gbc',
		accent: '#a3e635',
		icon: 'scissors',
		license: 'Open source · GBJAM entry',
	},
	{
		id: 'skulls',
		title: 'Skulls',
		rom: 'skulls.gbc',
		accent: '#f87171',
		icon: 'skull',
		license: 'Open source · homebrew',
	},
];

export function getGame(id: string): GameEntry | undefined {
	return GAMES.find((g) => g.id === id);
}
