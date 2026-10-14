import type { OsApp } from './types';

export const apps: OsApp[] = [
	{
		id: 'music',
		name: 'Music',
		icon: 'music',
		enabled: true,
		keepAlive: true,
		component: () => import('./music/MusicApp.svelte'),
	},
	{
		id: 'terminal',
		name: 'Terminal',
		icon: 'terminal',
		enabled: true,
		component: () => import('./terminal/TerminalApp.svelte'),
	},
	{
		id: 'games',
		name: 'Games',
		icon: 'games',
		enabled: true,
		keepAlive: true,
		component: () => import('./games/GamesApp.svelte'),
	},
	{
		id: 'messages',
		name: 'Messages',
		icon: 'messages',
		enabled: true,
		keepAlive: true,
		component: () => import('./messages/MessagesApp.svelte'),
	},
	// Las apps futuras sustituyen su component por su import() real
	// sin tocar Phone.svelte ni OsHost: solo cambian enabled y component.
];

export function getApp(id: string): OsApp | undefined {
	return apps.find((a) => a.id === id);
}

export function enabledApps(): OsApp[] {
	return apps.filter((a) => a.enabled);
}
