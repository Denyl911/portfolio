<script lang="ts">
import { onMount, tick } from 'svelte';
import { goto } from '$app/navigation';
import { audio } from '../../audio/engine.svelte';
import { themeAccent } from '../../audio/tracks';
import { os } from '../../state/os.svelte';
import { run, type TermCtx, type TermLine } from './commands';

type SavedTerm = {
	lines: TermLine[];
	history: string[];
	sudo: number;
	cwd: string;
};

const PROMPT = '➜ ~';
const C_PROMPT = '#43d9ad';

let lines = $state<TermLine[]>([]);
let history = $state<string[]>([]);
let sudoAttempts = $state(0);
let cwd = $state('/');
let value = $state('');
let histIdx = $state(-1);
let scroller: HTMLDivElement | null = $state(null);
let inputEl: HTMLInputElement | null = $state(null);
let booted = $state(false);

const accent = $derived(themeAccent(audio.theme));
const t0 = Date.now();

function fmtUptime(): string {
	const s = Math.floor((Date.now() - t0) / 1000);
	if (s < 60) return `${s}s`;
	const m = Math.floor(s / 60);
	if (m < 60) return `${m}m ${s % 60}s`;
	return `${Math.floor(m / 60)}h ${m % 60}m`;
}

function ctx(): TermCtx {
	return {
		audio,
		os,
		accent,
		resolution:
			typeof window === 'undefined'
				? '—'
				: `${window.innerWidth}x${window.innerHeight}`,
		uptime: fmtUptime(),
		sudoAttempts,
		cwd,
		setCwd: (p: string) => {
			cwd = p;
		},
		go: (href: string) => {
			void goto(href);
		},
	};
}

function persist() {
	os.saveAppState<SavedTerm>('terminal', {
		lines: lines.slice(-200),
		history: history.slice(-50),
		sudo: sudoAttempts,
		cwd,
	});
}

async function submit(raw: string) {
	const input = raw.trim();
	lines = [
		...lines,
		{
			id: Date.now() + Math.random(),
			kind: 'in',
			segs: [{ t: `➜ ${cwd} `, c: C_PROMPT }, { t: raw }],
		},
	];
	if (input !== '') {
		history = [...history.slice(-49), input];
		const c = ctx();
		const res = await run(input, c);
		sudoAttempts = c.sudoAttempts;
		lines = res.clear ? [] : [...lines.slice(-200), ...res.lines].slice(-200);
	}
	histIdx = -1;
	value = '';
	persist();
	await tick();
	scroller?.scrollTo({ top: scroller.scrollHeight });
}

function onKey(e: KeyboardEvent) {
	// Enter lo gestiona el submit del form; aquí solo historial.
	if (e.key === 'ArrowUp') {
		e.preventDefault();
		if (history.length === 0) return;
		histIdx = histIdx < 0 ? history.length - 1 : Math.max(0, histIdx - 1);
		value = history[histIdx] ?? '';
	} else if (e.key === 'ArrowDown') {
		e.preventDefault();
		if (histIdx < 0) return;
		histIdx = histIdx + 1;
		if (histIdx >= history.length) {
			histIdx = -1;
			value = '';
		} else {
			value = history[histIdx] ?? '';
		}
	}
}

onMount(async () => {
	const saved = os.loadAppState<SavedTerm>('terminal');
	if (saved && saved.lines.length > 0) {
		lines = saved.lines.slice(-200);
		history = saved.history ?? [];
		sudoAttempts = saved.sudo ?? 0;
		if (typeof saved.cwd === 'string' && saved.cwd.startsWith('/'))
			cwd = saved.cwd;
	} else {
		const c = ctx();
		const res = await run('neofetch', c);
		lines = res.lines;
	}
	booted = true;
	await tick();
	scroller?.scrollTo({ top: scroller?.scrollHeight ?? 0 });
	if (window.matchMedia?.('(pointer: fine)').matches) inputEl?.focus();
});
</script>

<div
	class="flex min-h-0 flex-1 flex-col bg-[#011627] font-mono text-xs leading-relaxed"
>
	<div
		bind:this={scroller}
		role="log"
		aria-live="polite"
		aria-label="Terminal output"
		class="os-scroll min-h-0 flex-1 overflow-y-auto px-3 pt-2"
	>
		{#each lines as l, i (i)}
			<div class="whitespace-pre-wrap break-words">
				{#each l.segs as s, j (j)}
					<span style={s.c ? `color: ${s.c}` : undefined}>{s.t}</span>
				{/each}
			</div>
		{/each}
		{#if !booted}
			<div class="text-slate-500">booting…</div>
		{/if}
	</div>
	<form
		class="flex shrink-0 items-center gap-2 border-t border-white/10 px-3 py-2"
		onsubmit={(e) => {
	e.preventDefault();
	void submit(value);
}}
	>
		<span
			aria-hidden="true"
			class="shrink-0 font-bold"
			style="color: {C_PROMPT}"
			>{PROMPT}</span
		>
		<label class="sr-only" for="os-term-input">Terminal input</label>
		<input
			id="os-term-input"
			bind:this={inputEl}
			bind:value
			onkeydown={onKey}
			type="text"
			autocomplete="off"
			autocapitalize="off"
			spellcheck={false}
			enterkeyhint="send"
			aria-label="Terminal input"
			class="min-w-0 flex-1 bg-transparent text-slate-100 caret-[#43d9ad] outline-none placeholder:text-slate-600"
			placeholder="type help"
		>
	</form>
</div>

<style>
.sr-only {
	position: absolute;
	width: 1px;
	height: 1px;
	padding: 0;
	margin: -1px;
	overflow: hidden;
	clip: rect(0, 0, 0, 0);
	white-space: nowrap;
	border: 0;
}
</style>
