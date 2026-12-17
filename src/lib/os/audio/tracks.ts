export type MusicTheme = 'synthwave' | 'lofi' | 'chiptune';

export type Track = {
	id: string;
	title: string;
	artist: string;
	src: string;
	cover: string;
	license: string;
	attribution?: string;
	duration?: number;
};

/** Solo paletas de color: la playlist es única y no depende del tema. */
export const THEMES: { id: MusicTheme; name: string; accent: string }[] = [
	{ id: 'synthwave', name: 'Synthwave', accent: '#fe53bb' },
	{ id: 'lofi', name: 'Lofi', accent: '#43d9ad' },
	{ id: 'chiptune', name: 'Chiptune', accent: '#fea55f' },
];

const CC0 = 'CC0';
const ATTR =
	'Patrón original compuesto para este portafolio y renderizado offline (dominio público).';

export const TRACKS: Track[] = [
	{
		id: 'neon-drive',
		title: 'Neón Nocturno',
		artist: 'Circuito Fantasma',
		src: '/audio/neon-drive.mp3',
		cover: '/audio/covers/neon-drive.svg',
		license: CC0,
		attribution: ATTR,
	},
	{
		id: 'midnight-grid',
		title: 'Rejilla Medianoche',
		artist: 'Circuito Fantasma',
		src: '/audio/midnight-grid.mp3',
		cover: '/audio/covers/midnight-grid.svg',
		license: CC0,
		attribution: ATTR,
	},
	{
		id: 'cafe-lluvia',
		title: 'Café y Lluvia',
		artist: 'Taza Rota',
		src: '/audio/cafe-lluvia.mp3',
		cover: '/audio/covers/cafe-lluvia.svg',
		license: CC0,
		attribution: ATTR,
	},
	{
		id: 'ventana-abierta',
		title: 'Ventana Abierta',
		artist: 'Taza Rota',
		src: '/audio/ventana-abierta.mp3',
		cover: '/audio/covers/ventana-abierta.svg',
		license: CC0,
		attribution: ATTR,
	},
	{
		id: 'pixel-quest',
		title: 'Misión Píxel',
		artist: 'Chip Casero',
		src: '/audio/pixel-quest.mp3',
		cover: '/audio/covers/pixel-quest.svg',
		license: CC0,
		attribution: ATTR,
	},
	{
		id: 'jefe-final',
		title: 'Jefe Final',
		artist: 'Chip Casero',
		src: '/audio/jefe-final.mp3',
		cover: '/audio/covers/jefe-final.svg',
		license: CC0,
		attribution: ATTR,
	},
];

export function themeAccent(theme: MusicTheme): string {
	return THEMES.find((t) => t.id === theme)?.accent ?? '#43d9ad';
}
