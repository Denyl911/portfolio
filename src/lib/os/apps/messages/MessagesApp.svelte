<script lang="ts">
import { onDestroy, onMount } from 'svelte';
import { audio } from '../../audio/engine.svelte';
import { themeAccent } from '../../audio/tracks';
import ChatList from './ChatList.svelte';
import ChatThread from './ChatThread.svelte';
import {
	CONTACTS,
	type Contact,
	getContact,
	type Msg,
	type ThreadState,
} from './chats';
import {
	fallbackReply,
	makeMsg,
	nextScriptBeat,
	resolveReply,
	type ScriptedReply,
	typingDelay,
} from './engine';
import { complete, type LlmMsg } from './llm';

const KEY = 'portfolio-os:messages:v1';
type Stored = { threads: Record<string, ThreadState>; greeted: boolean };

let threads = $state<Record<string, ThreadState>>({});
let greeted = $state(false);
let view = $state<{ name: 'list' } | { name: 'thread'; id: string }>({
	name: 'list',
});
let typingIn = $state<string | null>(null);
let timers: ReturnType<typeof setTimeout>[] = [];
let llmBusy = $state<Record<string, boolean>>({});
let ready = $state(false);

const accent = $derived(themeAccent(audio.theme));

function seed(): Record<string, ThreadState> {
	const now = Date.now();
	const out: Record<string, ThreadState> = {};
	for (const c of CONTACTS) {
		out[c.id] = {
			messages: c.seed.map((s, i) => ({
				id: `seed-${c.id}-${i}`,
				from: s.from,
				text: s.text,
				ts: now - s.minsAgo * 60000,
			})),
			unread: c.id === 'elliot' ? 1 : 0,
			scriptIdx: 0,
			quick: [...c.quick],
		};
	}
	return out;
}

function persist() {
	try {
		const trimmed: Record<string, ThreadState> = {};
		for (const [id, t] of Object.entries(threads)) {
			trimmed[id] = { ...t, messages: t.messages.slice(-100) };
		}
		localStorage.setItem(KEY, JSON.stringify({ threads: trimmed, greeted }));
	} catch {
		/* storage unavailable: session-only */
	}
}

function later(ms: number, fn: () => void) {
	const id = setTimeout(() => {
		timers = timers.filter((t) => t !== id);
		fn();
	}, ms);
	timers.push(id);
}

function deliver(threadId: string, text: string, cta?: Msg['cta']) {
	const t = threads[threadId];
	if (!t) return;
	t.messages = [
		...t.messages.slice(-99),
		makeMsg('them', text, Date.now(), cta),
	];
	if (view.name !== 'thread' || view.id !== threadId) t.unread += 1;
	persist();
}

function scheduleReply(threadId: string, r: ScriptedReply) {
	typingIn = threadId;
	later(typingDelay(r.text), () => {
		const t = threads[threadId];
		if (!t) {
			if (typingIn === threadId) typingIn = null;
			return;
		}
		if (r.advance) t.scriptIdx += 1;
		t.quick = [...r.quick];
		if (typingIn === threadId) typingIn = null;
		deliver(threadId, r.text, r.cta);
	});
}

function send(threadId: string, text: string) {
	const t = threads[threadId];
	const c = getContact(threadId);
	if (!t || !c) return;
	t.messages = [...t.messages.slice(-99), makeMsg('me', text)];
	const r = resolveReply(c, text);
	persist();
	if (r.kind === 'llm') {
		void sendLlm(threadId);
		return;
	}
	scheduleReply(threadId, r);
}

async function sendLlm(threadId: string) {
	const c: Contact | undefined = getContact(threadId);
	const t = threads[threadId];
	if (!c || !t) return;
	// One in-flight LLM reply per thread. Without LLM (busy or failure),
	// serve the offline tour: next script beat, then generic fallbacks.
	const offline = () => {
		const live = threads[threadId];
		if (!live) return;
		scheduleReply(threadId, nextScriptBeat(c, live) ?? fallbackReply(c, live));
	};
	if (llmBusy[threadId]) {
		offline();
		return;
	}
	llmBusy[threadId] = true;
	typingIn = threadId;
	try {
		const history: LlmMsg[] = t.messages.slice(-10).map((m) => ({
			role: m.from === 'me' ? 'user' : 'assistant',
			content: m.text,
		}));
		const text = await complete(c.id, history);
		const live = threads[threadId];
		if (live) live.quick = [...c.quick];
		if (typingIn === threadId) typingIn = null;
		deliver(threadId, text);
	} catch {
		if (typingIn === threadId) typingIn = null;
		offline();
	} finally {
		llmBusy[threadId] = false;
	}
}

function openThread(id: string) {
	view = { name: 'thread', id };
	const t = threads[id];
	if (t && t.unread > 0) {
		t.unread = 0;
		persist();
	}
}

const GREET = 'Psst — you found the Messages app. I was first, you know. 1843.';

onMount(() => {
	let stored: Stored | null = null;
	try {
		const raw = localStorage.getItem(KEY);
		if (raw) stored = JSON.parse(raw) as Stored;
	} catch {
		stored = null;
	}
	const fresh = seed();
	if (stored?.threads && typeof stored.threads === 'object') {
		for (const [id, t] of Object.entries(stored.threads)) {
			// Storage may be corrupt or from an older shape: never throw here,
			// or `ready` never flips and the app sticks on "loading…".
			if (
				!t ||
				typeof t !== 'object' ||
				!fresh[id] ||
				!Array.isArray(t.messages)
			)
				continue;
			const validMsgs = t.messages.filter(
				(m): m is Msg =>
					!!m &&
					typeof m === 'object' &&
					(m.from === 'me' || m.from === 'them') &&
					typeof m.text === 'string' &&
					Number.isFinite(m.ts),
			);
			fresh[id] = {
				messages: validMsgs
					.map((m, i) => ({
						id: typeof m.id === 'string' && m.id ? m.id : `restored-${id}-${i}`,
						from: m.from,
						text: m.text,
						ts: m.ts,
						...(m.cta &&
						typeof m.cta.label === 'string' &&
						typeof m.cta.href === 'string'
							? { cta: { label: m.cta.label, href: m.cta.href } }
							: {}),
					}))
					.slice(-100),
				unread: Number.isFinite(t.unread) ? t.unread : 0,
				scriptIdx: Number.isFinite(t.scriptIdx) ? t.scriptIdx : 0,
				quick:
					Array.isArray(t.quick) && t.quick.some((q) => typeof q === 'string')
						? t.quick.filter((q): q is string => typeof q === 'string')
						: fresh[id].quick,
			};
		}
		greeted = stored.greeted === true;
	}
	threads = fresh;
	ready = true;
	if (!greeted) {
		greeted = true;
		persist();
		later(2500, () => {
			if (!threads.ada) return;
			typingIn = 'ada';
			later(typingDelay(GREET), () => {
				if (typingIn === 'ada') typingIn = null;
				deliver('ada', GREET);
			});
		});
	}
});

onDestroy(() => {
	for (const t of timers) clearTimeout(t);
	timers = [];
});
</script>

<div class="flex min-h-0 flex-1 flex-col bg-[#011627]">
	{#if !ready}
		<p class="p-3 text-xs text-slate-500">loading…</p>
	{:else if view.name === 'thread'}
		{@const tid = view.id}
		{@const contact = getContact(tid)}
		{#if contact && threads[tid]}
			<ChatThread
				{contact}
				thread={threads[tid]}
				{accent}
				typing={typingIn === tid}
				onBack={() => (view = { name: 'list' })}
				onSend={(text) => send(tid, text)}
			/>
		{:else}
			<ChatList contacts={CONTACTS} {threads} onOpen={openThread} />
		{/if}
	{:else}
		<div class="os-scroll min-h-0 flex-1 overflow-y-auto">
			<ChatList contacts={CONTACTS} {threads} onOpen={openThread} />
		</div>
	{/if}
</div>
