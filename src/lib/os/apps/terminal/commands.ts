import type { audio as audioType } from '../../audio/engine.svelte';
import type { os as osType } from '../../state/os.svelte';
import { skillCategories, skills } from '$lib/data/skills';
import { enabledApps, getApp } from '../registry';
import { C_NUM, C_STR, highlightJson, type Seg } from './format';

export type TermKind = 'in' | 'out' | 'err' | 'art';
export type TermLine = { id: number; kind: TermKind; segs: Seg[] };
export type TermCtx = {
	audio: typeof audioType;
	os: typeof osType;
	accent: string;
	resolution: string;
	uptime: string;
	sudoAttempts: number;
};

let uid = 0;
const line = (kind: TermKind, segs: Seg[] | string): TermLine => ({
	id: uid++,
	kind,
	segs: typeof segs === 'string' ? [{ t: segs }] : segs,
});

const C_ERR = '#ff7b72';
const C_DIM = '#8b98a9';
const err = (t: string) => line('err', [{ t, c: C_ERR }]);

export const COMMANDS: Record<string, { usage: string; desc: string }> = {
	neofetch: { usage: 'neofetch', desc: 'Show system info' },
	help: { usage: 'help', desc: 'Show this list' },
	player: {
		usage: 'player [play|pause|toggle|next|prev|mute|unmute|volume <0-100>]',
		desc: 'Control audio playback',
	},
	'fetch-skills': { usage: 'fetch-skills', desc: 'Print tech stack as JSON' },
	open: { usage: 'open <app>', desc: 'Open an app (music, terminal, ...)' },
	sudo: { usage: 'sudo', desc: 'Become superuser (good luck)' },
	whoami: { usage: 'whoami', desc: 'Who are you?' },
	clear: { usage: 'clear', desc: 'Clear the screen' },
};

export function parse(input: string): { cmd: string; args: string[] } {
	const parts = input.trim().split(/\s+/).filter(Boolean);
	return { cmd: (parts[0] ?? '').toLowerCase(), args: parts.slice(1) };
}

const ART = [
	'         .--.         ',
	'       .\'    \'.       ',
	'     .\'  ____  \'.     ',
	'    /   /    \\   \\    ',
	'   |   |  ()  |   |   ',
	'    \\   \\____/   /    ',
	'     \'.        .\'     ',
	'       \'.____.\'       ',
];

function neofetch(ctx: TermCtx): TermLine[] {
	const { audio, accent } = ctx;
	const now = audio.playing
		? `▶ ${audio.track.title} — ${audio.track.artist}`
		: '⏸ idle';
	const rows: [string, string][] = [
		['OS', 'PhoneOS 1.0 (web)'],
		['Shell', 'os-sh'],
		['Resolution', ctx.resolution],
		['Theme', audio.theme],
		['Now playing', now],
		['Uptime', ctx.uptime],
	];
	return [
		line('art', [{ t: ART.join('\n'), c: accent }]),
		line('out', [
			{ t: 'denyl', c: '#ffffff' },
			{ t: '@', c: C_DIM },
			{ t: 'phone-os', c: accent },
		]),
		...rows.map(([k, v]) =>
			line('out', [
				{ t: `${k}: `, c: accent },
				{ t: v, c: '#e5e9f0' },
			]),
		),
	];
}

function help(): TermLine[] {
	const names = Object.keys(COMMANDS);
	const pad = Math.max(...names.map((n) => COMMANDS[n].usage.length));
	return [
		line('out', [{ t: 'Available commands:', c: '#ffffff' }]),
		...names.map((n) =>
			line('out', [
				{ t: `  ${COMMANDS[n].usage.padEnd(pad)}  `, c: '#43d9ad' },
				{ t: COMMANDS[n].desc, c: C_DIM },
			]),
		),
	];
}

function statusLine(ctx: TermCtx): TermLine {
	const { audio } = ctx;
	const state = audio.playing ? '▶ Playing' : '⏸ Paused';
	const vol = audio.muted ? 'muted' : `${Math.round(audio.volume * 100)}%`;
	return line('out', [
		{
			t: `${state} — ${audio.track.title} — ${audio.track.artist} · vol ${vol}`,
		},
	]);
}

async function player(args: string[], ctx: TermCtx): Promise<TermLine[]> {
	const { audio } = ctx;
	const sub = (args[0] ?? '').toLowerCase();
	switch (sub) {
		case '':
			return [statusLine(ctx)];
		case 'play':
			await audio.play();
			if (!audio.playing)
				return [
					err(
						'Playback blocked by the browser — press play in the Music app first.',
					),
				];
			return [statusLine(ctx)];
		case 'pause':
			audio.pause();
			return [statusLine(ctx)];
		case 'toggle':
			await audio.toggle();
			return [statusLine(ctx)];
		case 'next':
			audio.next();
			return [statusLine(ctx)];
		case 'prev':
			audio.prev();
			return [statusLine(ctx)];
		case 'mute':
			audio.setMuted(true);
			return [statusLine(ctx)];
		case 'unmute':
			audio.setMuted(false);
			return [statusLine(ctx)];
		case 'volume': {
			const raw = (args[1] ?? '').replace('%', '');
			const n = Number(raw);
			if (raw === '' || !Number.isFinite(n) || n < 0 || n > 100)
				return [err('Usage: player volume <0-100>')];
			audio.setMuted(false);
			audio.setVolume(n > 1 ? n / 100 : n);
			return [statusLine(ctx)];
		}
		default:
			return [
				err(
					`Unknown player command: ${sub} — try: play, pause, next, prev, volume <0-100>`,
				),
			];
	}
}

function fetchSkills(): TermLine[] {
	const grouped: Record<string, { name: string; level: number }[]> = {};
	for (const cat of skillCategories) grouped[cat] = [];
	for (const s of skills) {
		if (!grouped[s.category]) grouped[s.category] = [];
		grouped[s.category].push({ name: s.name, level: s.level });
	}
	const json = JSON.stringify(grouped, null, 2);
	return json.split('\n').map((l) => line('out', highlightJson(l)));
}

function openApp(args: string[], ctx: TermCtx): TermLine[] {
	const avail = enabledApps();
	if (args.length === 0) {
		return [
			line('out', [
				{ t: 'Usage: open <app>   available: ', c: C_DIM },
				{ t: avail.map((a) => a.id).join(', '), c: C_STR },
			]),
		];
	}
	const want = args[0].toLowerCase();
	const app = getApp(want) ?? avail.find((a) => a.name.toLowerCase() === want);
	if (!app) return [err(`No such app: ${want}`)];
	if (!app.enabled)
		return [
			line('out', [
				{ t: `${app.name} is coming soon. `, c: C_NUM },
				{ t: 'Available: ', c: C_DIM },
				{ t: avail.map((a) => a.id).join(', '), c: C_STR },
			]),
		];
	ctx.os.openApp(app.id);
	return [line('out', [{ t: `Opening ${app.name}…`, c: C_STR }])];
}

function sudo(ctx: TermCtx): TermLine[] {
	const n = ctx.sudoAttempts + 1;
	ctx.sudoAttempts = n;
	if (n === 1) return [err('Nice try. Permission denied.')];
	if (n === 2)
		return [err('Still denied. The password is definitely not "password".')];
	return [err('OK, the FBI has been notified. (Not really.)')];
}

export type RunResult = { lines: TermLine[]; clear?: boolean };

export async function run(raw: string, ctx: TermCtx): Promise<RunResult> {
	const { cmd, args } = parse(raw);
	if (cmd === '') return { lines: [] };
  switch (cmd) {
    case 'fastfetch':
		case 'neofetch':
			return { lines: neofetch(ctx) };
		case 'help':
			return { lines: help() };
		case 'player':
			return { lines: await player(args, ctx) };
		case 'fetch-skills':
		case 'fetchskills':
			return { lines: fetchSkills() };
		case 'open':
			return { lines: openApp(args, ctx) };
		case 'sudo':
			return { lines: sudo(ctx) };
		case 'whoami':
			return { lines: [line('out', [{ t: 'denyl' }])] };
		case 'clear':
			return { lines: [], clear: true };
		default:
			return { lines: [err(`Command not found: ${cmd} — type help`)] };
	}
}
