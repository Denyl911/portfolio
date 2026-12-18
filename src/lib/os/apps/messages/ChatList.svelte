<script lang="ts">
import type { Contact, ThreadState } from './chats';
import { fmtTime } from './engine';

let {
	contacts,
	threads,
	onOpen,
}: {
	contacts: Contact[];
	threads: Record<string, ThreadState>;
	onOpen: (id: string) => void;
} = $props();
</script>

<ul class="flex flex-col" aria-label="Chats">
	{#each contacts as c (c.id)}
		{@const t = threads[c.id]}
		{@const last = t?.messages[t.messages.length - 1]}
		<li>
			<button
				type="button"
				onclick={() => onOpen(c.id)}
				aria-label={t && t.unread > 0 ? `${c.name}, ${t.unread} unread` : c.name}
				class="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-white/5"
			>
				<span
					aria-hidden="true"
					class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-medium text-accent-ink"
					style="background: {c.color}"
				>
					{c.initials}
				</span>
				<span class="min-w-0 flex-1">
					<span class="flex items-baseline justify-between gap-2">
						<span class="truncate text-[13px] font-medium text-white"
							>{c.name}</span
						>
						{#if last}
							<span class="shrink-0 text-[11px] tabular-nums text-slate-500"
								>{fmtTime(last.ts)}</span
							>
						{/if}
					</span>
					<span class="flex items-center justify-between gap-2">
						<span class="min-w-0 flex-1 truncate text-xs text-slate-400">
							{#if last}
								{#if last.from === 'me'}
									You:
								{/if}
								{last.text}
							{:else}
								{c.role}
							{/if}
						</span>
						{#if t && t.unread > 0}
							<span
								aria-hidden="true"
								class="flex min-h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1 text-[11px] font-medium text-accent-ink"
								style="background: {c.color}"
							>
								{t.unread}
							</span>
						{/if}
					</span>
				</span>
			</button>
		</li>
	{/each}
</ul>
