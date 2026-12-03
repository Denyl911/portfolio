<script lang="ts">
import { onMount } from 'svelte';
// biome-ignore lint/correctness/noUnusedImports: transalations
import { _ } from 'svelte-i18n';
import GlareHover from '$lib/components/bits/GlareHover.svelte';
import SpotlightCard from '$lib/components/bits/SpotlightCard.svelte';
import {
	getProjectBadge,
	type Project,
	type ProjectBadge,
} from '$lib/data/projects';

let {
	project,
	openModal,
}: { project: Project; openModal: (project: Project) => void } = $props();

// Heavy pointer effects only on precise pointers; touch gets the flat card.
let reduceEffects = $state(true);
onMount(() => {
	reduceEffects =
		(window.matchMedia?.('(pointer: coarse)').matches ?? true) ||
		(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
});

const badge = $derived(getProjectBadge(project));
const visibleTechs = $derived((project.technologies ?? []).slice(0, 4));
const extraTechs = $derived(
	Math.max(0, (project.technologies ?? []).length - 4),
);

const badgeStyles: Record<ProjectBadge, string> = {
	live: 'border-amber-400/30 bg-amber-950/70 text-amber-300',
	'open-source': 'border-emerald-400/30 bg-emerald-950/70 text-emerald-300',
	private: 'border-violet-400/30 bg-violet-950/70 text-violet-300',
	product: 'border-sky-400/30 bg-sky-950/70 text-sky-300',
};

function activateCard() {
	openModal(project);
}

function onCardKeydown(event: KeyboardEvent) {
	if (event.key === 'Enter' || event.key === ' ') {
		event.preventDefault();
		activateCard();
	}
}

const badgeLabel = $derived(
	badge === 'live'
		? $_('badgeLive')
		: badge === 'open-source'
			? $_('badgeOpenSource')
			: badge === 'product'
				? $_('badgeProduct')
				: $_('badgePrivate'),
);
</script>

{#snippet cardBody()}
	<div class="relative aspect-[16/10] overflow-hidden">
		<picture>
			<source srcset={project.imageUrl} type="image/webp">
			<img
				src={project.imageUrl.replace('.webp', '.png')}
				alt={project.title ?? 'Project preview'}
				width={800}
				height={500}
				loading="lazy"
				decoding="async"
				class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
			>
		</picture>
		{#if badge}
			<span
				class="absolute top-3 right-3 rounded-md border px-2 py-1 text-[11px] font-medium backdrop-blur-sm {badgeStyles[badge]}"
			>
				{badgeLabel}
			</span>
		{/if}
		<div
			class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-90"
		></div>
	</div>
	<div
		class="flex flex-1 flex-col p-4 sm:p-5"
		data-interactive-cursor="navitem"
	>
		<h3 class="mb-2 flex items-baseline gap-1.5 text-lg font-semibold">
			<span class="text-[#607b96]">//</span>
			<span class="text-white">{project.title}</span>
		</h3>
		<p
			class="mb-3 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-gray-300"
		>
			{project.description}
		</p>
		{#if visibleTechs.length > 0}
			<!-- biome-ignore lint/a11y/useAriaPropsSupportedByRole: <explanation> -->
			<div class="mb-4 flex flex-wrap gap-1.5" aria-label="Technologies">
				{#each visibleTechs as tech (tech)}
					<span
						class="rounded-md border border-white/10 bg-[#1E2D3D]/80 px-2 py-0.5 text-[11px] text-gray-300"
					>
						{tech}
					</span>
				{/each}
				{#if extraTechs > 0}
					<span
						class="rounded-md border border-white/10 bg-[#1E2D3D]/80 px-2 py-0.5 text-[11px] text-[#607B96]"
					>
						+{extraTechs}
					</span>
				{/if}
			</div>
		{/if}
		<span
			class="mt-auto flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#45556c]/60 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-[#ffb86a] group-hover:to-[#FEA55F] group-hover:text-[#01080E]"
		>
			{$_('viewProject')} <span aria-hidden="true">→</span>
		</span>
	</div>
{/snippet}

{#if reduceEffects}
	<div
		role="button"
		tabindex="0"
		aria-haspopup="dialog"
		aria-label={project.title}
		onclick={activateCard}
		onkeydown={onCardKeydown}
		class="group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-white/20 bg-black/20 transition-transform duration-300 hover:scale-[1.01] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb86a]"
	>
		{@render cardBody()}
	</div>
{:else}
	<SpotlightCard
		spotlightColor="rgba(97, 95, 255, 0.25)"
		class="h-full !rounded-xl !border-white/20 !bg-black/20 !p-0 backdrop-blur-lg"
	>
		<GlareHover
			width="100%"
			height="100%"
			background="transparent"
			borderRadius="12px"
			borderColor="transparent"
			glareOpacity={0.25}
			transitionDuration={650}
			class="!border-0"
		>
			<div
				role="button"
				tabindex="0"
				aria-haspopup="dialog"
				aria-label={project.title}
				onclick={activateCard}
				onkeydown={onCardKeydown}
				class="group flex h-full cursor-pointer flex-col overflow-hidden rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb86a]"
			>
				{@render cardBody()}
			</div>
		</GlareHover>
	</SpotlightCard>
{/if}
