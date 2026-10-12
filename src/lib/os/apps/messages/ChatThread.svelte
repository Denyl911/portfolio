<script lang="ts">
import { ChevronLeft, SendHorizonal } from 'lucide-svelte';
import { onMount, tick } from 'svelte';
import { goto } from '$app/navigation';
import type { Contact, ThreadState } from './chats';
import { fmtTime } from './engine';

let {
	contact,
	thread,
	accent,
	typing,
	onBack,
	onSend,
}: {
	contact: Contact;
	thread: ThreadState;
	accent: string;
	typing: boolean;
	onBack: () => void;
	onSend: (text: string) => void;
} = $props();

let value = $state('');
let scroller: HTMLDivElement | null = $state(null);
let inputEl: HTMLInputElement | null = $state(null);

$effect(() => {
	void thread.messages.length;
	void typing;
	tick().then(() => scroller?.scrollTo({ top: scroller?.scrollHeight ?? 0 }));
});

function send(raw: string) {
	const text = raw.trim();
	if (text === '') return;
	value = '';
	onSend(text);
}

onMount(() => {
	if (window.matchMedia?.('(pointer: fine)').matches) inputEl?.focus();
});
</script>

<div class="flex min-h-0 flex-1 flex-col bg-[#011627]">
	<div
		class="flex shrink-0 items-center gap-1.5 border-b border-white/10 px-1.5 py-1.5"
	>
		<button
			type="button"
			onclick={onBack}
			aria-label="Back to chats"
			class="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
		>
			<ChevronLeft size={18} />
		</button>
		<span
			aria-hidden="true"
			class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[#020618]"
			style="background: {contact.color}"
		>
			{contact.initials}
		</span>
		<span class="min-w-0 flex-1">
			<span class="block truncate text-[13px] font-semibold text-white"
				>{contact.name}</span
			>
			<span class="block truncate text-[10px] text-slate-400"
				>{contact.role}</span
			>
		</span>
	</div>

	<div
		role="log"
		aria-live="polite"
		aria-label={`Chat with ${contact.name}`}
		bind:this={scroller}
		class="os-scroll flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-3 py-2"
	>
		{#each thread.messages as m (m.id)}
			<div class="flex {m.from === 'me' ? 'justify-end' : 'justify-start'}">
				<div
					class="max-w-[85%] rounded-2xl px-2.5 py-1.5 text-xs leading-relaxed break-words {m.from === 'me'
	? 'rounded-br-md text-[#020618]'
	: 'rounded-bl-md bg-white/10 text-slate-100'}"
					style={m.from === 'me' ? `background: ${accent}` : undefined}
				>
					<p>{m.text}</p>
					{#if m.cta}
						{@const cta = m.cta}
						<button
							type="button"
							onclick={() => goto(cta.href)}
							class="mt-1.5 block w-full rounded-lg bg-black/25 px-2 py-1.5 text-center text-[11px] font-semibold text-white hover:bg-black/40"
						>
							{cta.label}
							→
						</button>
					{/if}
					<p
						class="mt-0.5 text-right text-[9px] tabular-nums {m.from === 'me' ? 'text-black/50' : 'text-slate-500'}"
					>
						{fmtTime(m.ts)}
					</p>
				</div>
			</div>
		{/each}
		{#if typing}
			<div
				class="flex justify-start"
				role="status"
				aria-label={`${contact.name} is typing`}
			>
				<div
					class="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white/10 px-3 py-2.5"
					aria-hidden="true"
				>
					<span class="typing-dot h-1.5 w-1.5 rounded-full bg-slate-300"></span>
					<span
						class="typing-dot h-1.5 w-1.5 rounded-full bg-slate-300"
						style="animation-delay: 0.2s"
					></span>
					<span
						class="typing-dot h-1.5 w-1.5 rounded-full bg-slate-300"
						style="animation-delay: 0.4s"
					></span>
				</div>
			</div>
		{/if}
	</div>

	{#if thread.quick.length > 0}
		<div
			class="scrollbar-hide flex shrink-0 gap-1.5 overflow-x-auto px-3 pb-1.5"
		>
			{#each thread.quick as q (q)}
				<button
					type="button"
					onclick={() => send(q)}
					class="shrink-0 rounded-full border border-white/20 px-2.5 py-1 text-[11px] text-slate-200 transition-colors hover:border-white/40 hover:text-white"
					style="border-color: {accent}66"
				>
					{q}
				</button>
			{/each}
		</div>
	{/if}

	<form
		class="flex shrink-0 items-center gap-1.5 border-t border-white/10 px-2 py-1.5"
		onsubmit={(e) => {
	e.preventDefault();
	send(value);
}}
	>
		<label class="sr-only" for="os-msg-input">Message</label>
		<input
			id="os-msg-input"
			bind:this={inputEl}
			bind:value
			type="text"
			autocomplete="off"
			autocapitalize="off"
			spellcheck={false}
			enterkeyhint="send"
			aria-label="Message"
			placeholder="iMessage"
			class="min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs text-slate-100 caret-[#43d9ad] outline-none placeholder:text-slate-500 focus:border-white/30"
		>
		<button
			type="submit"
			aria-label="Send message"
			disabled={value.trim() === ''}
			class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#020618] transition-opacity disabled:opacity-40"
			style="background: {accent}"
		>
			<SendHorizonal size={16} />
		</button>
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
.typing-dot {
	animation: typing-bounce 1.2s ease-in-out infinite;
}
@keyframes typing-bounce {
	0%,
	60%,
	100% {
		transform: translateY(0);
		opacity: 0.5;
	}
	30% {
		transform: translateY(-3px);
		opacity: 1;
	}
}
@media (prefers-reduced-motion: reduce) {
	.typing-dot {
		animation: none;
		opacity: 0.8;
	}
}
</style>
