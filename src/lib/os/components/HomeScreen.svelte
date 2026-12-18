<script lang="ts">
import { Gamepad2, MessageCircle, Music, SquareTerminal } from 'lucide-svelte';
// biome-ignore lint/correctness/noUnusedImports: i18n translation
import { _ } from 'svelte-i18n';
import wallpaper from '$lib/assets/la-creacion-dithered.png';
import { apps } from '../apps/registry';
import { os } from '../state/os.svelte';

const icons = {
	music: Music,
	terminal: SquareTerminal,
	games: Gamepad2,
	messages: MessageCircle,
} as const;

let now = $state(new Date());

$effect(() => {
	const id = setInterval(() => (now = new Date()), 10000);
	return () => clearInterval(id);
});

const time = $derived(
	now
		.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
		.replace(/\s?[AP]M/i, ''),
);
const date = $derived(
	new Intl.DateTimeFormat([], {
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		year: 'numeric',
	}).format(now),
);
</script>

<div class="relative min-h-0 flex-1 overflow-hidden bg-ink-900">
	<!-- Fondo: La Creación (dominio público, Miguel Ángel) en monocromo dithered -->
	<img
		src={wallpaper}
		alt=""
		aria-hidden="true"
		width={560}
		height={284}
		loading="lazy"
		decoding="async"
		class="absolute top-[38%] left-1/2 w-[125%] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-90"
	>
	<!-- Viñetas para legibilidad del reloj y las apps -->
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-900 via-transparent to-ink-900"
	></div>

	<div class="relative flex h-full flex-col px-3 pt-5 pb-3">
		<p class="text-center text-sm font-medium text-white/80 capitalize">
			{date}
		</p>
		<p
			class="font-display text-center text-[56px] leading-none font-medium text-white/90 tabular-nums"
		>
			{time}
		</p>

		<div class="mt-auto">
			<ul
				class="grid list-none grid-cols-4 gap-1.5 p-0"
				aria-label={$_('os.appsLabel')}
			>
				{#each apps.slice(0, 4) as app (app.id)}
					{@const Icon = icons[app.icon as keyof typeof icons] ?? Music}
					<li class="min-w-0">
						<button
							type="button"
							onclick={() => os.openApp(app.id)}
							aria-label={app.enabled
	? `${$_('os.openApp')}: ${app.name}`
	: `${app.name}: ${$_('os.soon')}`}
							aria-disabled={!app.enabled}
							class="group flex w-full flex-col items-center gap-1 rounded-2xl p-1 transition-[transform,background-color] {app.enabled ? 'active:scale-[0.97]' : 'opacity-50'}"
						>
							<span
								class="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-ink-900/70 text-slate-100 transition-colors {app.enabled ? 'group-hover:border-white/35 group-hover:bg-ink-800' : ''}"
							>
								<Icon size={24} aria-hidden="true" />
							</span>
							<span
								class="w-full truncate text-center text-xs font-medium text-slate-200"
							>
								{app.name}
							</span>
							{#if !app.enabled}
								<span
									class="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-slate-400"
									>{$_('os.soon')}</span
								>
							{/if}
						</button>
					</li>
				{/each}
			</ul>
		</div>
	</div>
</div>
