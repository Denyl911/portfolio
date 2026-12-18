<script lang="ts">
import { _ } from 'svelte-i18n';
import {
	BADGE_DOT_STYLES,
	badgeLabelKey,
	type Project,
} from '$lib/data/projects';

let {
	project,
	openModal,
}: { project: Project; openModal: (project: Project) => void } = $props();

const badge = $derived(project.badge);
const visibleTechs = $derived((project.technologies ?? []).slice(0, 4));
const extraTechs = $derived(
	Math.max(0, (project.technologies ?? []).length - 4),
);
const badgeLabel = $derived($_(badgeLabelKey(badge)));
</script>

<article
	class="group relative flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-ink-850 transition-colors hover:border-white/20 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent"
>
	<div class="relative aspect-[16/10] overflow-hidden border-white/10 border-b">
		<img
			src={project.imageUrl}
			alt=""
			width={800}
			height={500}
			loading="lazy"
			decoding="async"
			class="h-full w-full object-cover"
		>
		{#if badge}
			<span
				class="absolute top-3 right-3 flex items-center gap-1.5 rounded-md border border-white/10 bg-ink-900/80 px-2 py-1 font-mono text-[11px] text-fog"
			>
				<span
					aria-hidden="true"
					class="h-1.5 w-1.5 rounded-full {BADGE_DOT_STYLES[badge]}"
				></span>
				{badgeLabel}
			</span>
		{/if}
	</div>
	<div class="flex flex-1 flex-col p-5">
		<h3 class="font-display mb-2 text-lg font-medium">
			<span class="text-mist">//</span>
			<button
				type="button"
				onclick={() => openModal(project)}
				aria-haspopup="dialog"
				class="text-paper after:absolute after:inset-0 after:content-[''] hover:text-accent"
			>
				{project.title}
			</button>
		</h3>
		<p
			class="mb-3 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-fog"
		>
			{project.description}
		</p>
		{#if visibleTechs.length > 0}
			<ul class="mb-4 flex flex-wrap gap-1.5" aria-label="Technologies">
				{#each visibleTechs as tech (tech)}
					<li
						class="rounded-md border border-white/10 bg-ink-800 px-2 py-0.5 text-[11px] text-fog"
					>
						{tech}
					</li>
				{/each}
				{#if extraTechs > 0}
					<li
						class="rounded-md border border-white/10 bg-ink-800 px-2 py-0.5 text-[11px] text-mist"
					>
						+{extraTechs}
					</li>
				{/if}
			</ul>
		{/if}
		<span
			aria-hidden="true"
			class="mt-auto flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-ink-800 px-6 py-3 text-sm font-medium text-paper transition-colors duration-300 group-hover:bg-accent group-hover:text-accent-ink"
		>
			{$_('viewProject')} <span>→</span>
		</span>
	</div>
</article>
