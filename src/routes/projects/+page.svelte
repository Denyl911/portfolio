<script lang="ts">
import {
	SiBun,
	SiExpo,
	SiGo,
	SiHtml5,
	SiLua,
	SiNodedotjs,
	SiReact,
	SiSolid,
	SiStripe,
	SiSvelte,
	SiTauri,
	SiVuedotjs,
} from '@icons-pack/svelte-simple-icons';
import Bot from 'lucide-svelte/icons/bot';
import CheckSquare from 'lucide-svelte/icons/check-square';
import ChevronDown from 'lucide-svelte/icons/chevron-down';
import ChevronRight from 'lucide-svelte/icons/chevron-right';
import Columns2 from 'lucide-svelte/icons/columns-2';
import Globe from 'lucide-svelte/icons/globe';
import LayoutGrid from 'lucide-svelte/icons/layout-grid';
import Smartphone from 'lucide-svelte/icons/smartphone';
import Square from 'lucide-svelte/icons/square';
import Star from 'lucide-svelte/icons/star';
import Terminal from 'lucide-svelte/icons/terminal';
import XIcon from 'lucide-svelte/icons/x';
// biome-ignore lint/correctness/noUnusedImports: translation
import { _, locale } from 'svelte-i18n';
import ProjectCard from '$lib/components/ProjectCard.svelte';
import ProjectModal from '$lib/components/ProjectModal.svelte';
import { loadProjectsTranslations, type Project } from '$lib/data/projects';
import MiniPlayer from '$lib/os/components/MiniPlayer.svelte';

let showProjectModal: boolean = $state(false);
let selectedProject: Project | null = $state(null);

// Reactive state for desktop sidebar
let personalInfoOpenDesktop: boolean = $state(true);

// Reactive state for mobile sidebar
let openMobileAccordion: string | null = $state('');

const categoryGroups = [
	{
		label: 'Frontend',
		items: ['Svelte', 'React', 'Vue', 'Solid', 'React Native', 'HTML'],
	},
	{
		label: 'Backend & data',
		items: ['BunJs', 'NodeJs', 'Go', 'Lua'],
	},
	{ label: 'Platforms', items: ['Tauri', 'Mobile'] },
	{ label: 'Integrations', items: ['Stripe', 'AI', 'Scraper'] },
	{ label: 'Other', items: ['Creative', 'CLI', 'Featured'] },
];
const categories = categoryGroups.flatMap((g) => g.items);

// Card grid density (columns on large screens), toggled from the topbar.
let density: 2 | 3 = $state(3);
const gridCols = $derived(
	density === 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2',
);

// Project filtering logic: start with everything visible so no project
// is hidden on first load. Empty selection also means "show all".
let selectedCategories: string[] = $state([...categories]);

// Projects data
let projects = $state<Project[]>([]);

async function loadProjects() {
	const loaded = await loadProjectsTranslations();
	if (loaded) projects = loaded;
}

function toggleCategory(category: string) {
	if (selectedCategories.includes(category)) {
		selectedCategories = selectedCategories.filter((cat) => cat !== category);
	} else {
		selectedCategories = [...selectedCategories, category];
	}
}
const filteredProjects = $derived(
	projects.filter((project) => {
		if (selectedCategories.length === 0) {
			return true;
		}
		return project.categories.some((category) =>
			selectedCategories.includes(category),
		);
	}),
);

// Stable key for the grid: re-animate only when the visible set changes,
// not when the selection order changes.
const filteredKey = $derived(filteredProjects.map((p) => p.id).join(','));

// Per-category counts (0 until translations load).
const categoryCounts = $derived(
	Object.fromEntries(
		categories.map((category) => [
			category,
			projects.filter((p) => p.categories.includes(category)).length,
		]),
	) as Record<string, number>,
);

const allSelected = $derived(selectedCategories.length === categories.length);

function toggleAll() {
	selectedCategories = allSelected ? [] : [...categories];
}

function toggleMobileAccordion(section: string) {
	if (openMobileAccordion === section) {
		openMobileAccordion = null;
	} else {
		openMobileAccordion = section;
	}
}

function openProjectModal(project: Project) {
	selectedProject = project;
	showProjectModal = true;
}

function closeProjectModal() {
	showProjectModal = false;
	selectedProject = null; // Clear selected project when closing
}

$effect(() => {
	const unsubscribe = locale.subscribe(async (lang) => {
		if (lang) {
			await loadProjects();
		}
	});
	return unsubscribe;
});
</script>

{#snippet showCategoryIcon(
	category: string,
)}
	{#if category === 'HTML'}
		<SiHtml5 size={16} />
	{/if}
	{#if category === 'React'}
		<SiReact size={16} />
	{/if}
	{#if category === 'Vue'}
		<SiVuedotjs size={16} />
	{/if}
	{#if category === 'Svelte'}
		<SiSvelte size={16} />
	{/if}
	{#if category === 'React Native'}
		<SiExpo size={16} />
	{/if}
	{#if category === 'NodeJs'}
		<SiNodedotjs size={16} />
	{/if}
	{#if category === 'BunJs'}
		<SiBun size={16} />
	{/if}
	{#if category === 'Solid'}
		<SiSolid size={16} />
	{/if}
	{#if category === 'Tauri'}
		<SiTauri size={16} />
	{/if}
	{#if category === 'Stripe'}
		<SiStripe size={16} />
	{/if}
	{#if category === 'AI'}
		<Bot size={16} strokeWidth={1.5} />
	{/if}
	{#if category === 'Go'}
		<SiGo size={16} />
	{/if}
	{#if category === 'Lua'}
		<SiLua size={16} />
	{/if}
	{#if category === 'Creative'}
		<Bot size={16} strokeWidth={1.5} />
	{/if}
	{#if category === 'Mobile'}
		<Smartphone size={16} strokeWidth={1.5} />
	{/if}
	{#if category === 'CLI'}
		<Terminal size={16} strokeWidth={1.5} />
	{/if}
	{#if category === 'Scraper'}
		<Globe size={16} strokeWidth={1.5} />
	{/if}
	{#if category === 'Featured'}
		<Star size={16} strokeWidth={1.5} />
	{/if}
{/snippet}

<div
	class="text-paper relative flex h-full min-h-0 flex-col bg-ink-900 overflow-hidden"
>
	<div
		class="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row"
	>
		<div
			class="max-h-[45%] w-full flex-shrink-0 overflow-y-auto overscroll-contain border-b border-white/10 bg-ink-900 text-sm text-paper lg:flex lg:max-h-none lg:w-[264px] lg:flex-col lg:border-r lg:border-b-0"
		>
			<div class="hidden min-h-0 flex-1 overflow-y-auto lg:flex lg:flex-col">
				<div class="mb-4 min-h-0 flex-1 overflow-y-auto">
					<button
						type="button"
						onclick={() => (personalInfoOpenDesktop = !personalInfoOpenDesktop)}
						class="flex h-[42px] w-full items-center pl-4 hover:text-paper {personalInfoOpenDesktop ? 'text-white' : ''} border-b border-white/10"
					>
						{#if personalInfoOpenDesktop}
							<ChevronDown
								class="mr-2 fill-current transition-transform duration-200"
								size={16}
								strokeWidth={1.5}
							/>
						{:else}
							<ChevronRight
								class="mr-2 fill-current transition-transform duration-200"
								size={16}
								strokeWidth={1.5}
							/>
						{/if}
						{$_('_technologies')}
						<span class="ml-auto pr-4 text-xs text-mist">
							{selectedCategories.length} {$_('active')}
						</span>
					</button>
					{#if personalInfoOpenDesktop}
						<div class="pt-2 pl-4">
							{#each categoryGroups as group (group.label)}
								<p class="mt-3 mb-1 font-mono text-[11px] text-mist first:mt-0">
									{group.label}
								</p>
								{#each group.items as category (category)}
								<label
									class="flex cursor-pointer items-center py-1 {selectedCategories.includes(category) ? 'text-paper' : 'text-mist'}  hover:text-paper"
								>
									<input
										type="checkbox"
										class="hidden"
										checked={selectedCategories.includes(category)}
										onchange={() => toggleCategory(category)}
									>
									{#if selectedCategories.includes(category)}
										<CheckSquare
											class="mr-2 text-[#41d5aa]"
											size={16}
											strokeWidth={1.5}
										/>
									{:else}
										<Square class="mr-2 " size={16} strokeWidth={1.5} />
									{/if}
									{@render showCategoryIcon(category)}
									<span class="ml-1">{category}</span>
									<span class="ml-auto pr-4 text-xs text-mist"
										>{categoryCounts[category] ?? 0}</span
									>
								</label>
							{/each}
							{/each}
							<button
								type="button"
								onclick={toggleAll}
								class="mt-2 cursor-pointer pr-4 text-xs text-mist hover:text-paper"
							>
								{allSelected ? `⦾ ${$_('clearAll')} ` : $_('selectAll')}
							</button>
						</div>
					{/if}
				</div>
				<!-- <div class="mt-auto border-t border-white/10 px-4 py-3 text-xs text-mist">
					<span class="float-right">v0.0.2</span>
				</div> -->
			</div>
			<MiniPlayer variant="dock" visible />

			<div class="lg:hidden">
				<div>
					<button
						type="button"
						onclick={() => toggleMobileAccordion('projects')}
						class="flex w-full items-center justify-between border-b border-white/10 p-4 hover:bg-ink-800/70"
					>
						<span class="flex items-center text-white">
							{#if openMobileAccordion === 'projects'}
								<ChevronDown
									class="mr-2 transition-transform duration-200"
									size={16}
									strokeWidth={1.5}
								/>
							{:else}
								<ChevronRight
									class="mr-2 transition-transform duration-200"
									size={16}
									strokeWidth={1.5}
								/>
							{/if}
							{$_('_technologies')}
						</span>
					</button>
					{#if openMobileAccordion === 'projects'}
						<div class="bg-ink-850 pl-4 text-sm">
							{#each categoryGroups as group (group.label)}
								<p class="mt-3 mb-1 font-mono text-[11px] text-mist first:mt-0">
									{group.label}
								</p>
								{#each group.items as category (category)}
								<label
									class="flex min-h-[44px] cursor-pointer items-center py-2 hover:text-paper"
								>
									<input
										type="checkbox"
										class="hidden"
										checked={selectedCategories.includes(category)}
										onchange={() => toggleCategory(category)}
									>
									{#if selectedCategories.includes(category)}
										<CheckSquare
											class="mr-2 text-[#41d5aa]"
											size={16}
											strokeWidth={1.5}
										/>
									{:else}
										<Square class="mr-2 " size={16} strokeWidth={1.5} />
									{/if}
									{@render showCategoryIcon(category)}
									<span class="ml-1">{category}</span>
									<span class="ml-auto pr-4 text-xs text-mist"
										>{categoryCounts[category] ?? 0}</span
									>
								</label>
							{/each}
							{/each}
							<button
								type="button"
								onclick={toggleAll}
								class="w-full py-2 pr-4 text-left text-xs text-mist hover:text-paper"
							>
								{allSelected ? `⦾ ${$_('clearAll')} ` : $_('selectAll')}
							</button>
						</div>
					{/if}
				</div>
			</div>
		</div>

		<div class="flex min-h-0 flex-1 flex-col overflow-hidden">
			<div
				class="hidden h-[42px] flex-shrink-0 items-center border-b border-white/10 lg:flex"
			>
				{#if selectedCategories.length > 0 && !allSelected}
					<div
						class="flex items-center border-r border-white/10 px-4 text-white"
					>
						{selectedCategories.join(', ')}
						<button
							type="button"
							class="ml-1 cursor-pointer"
							onclick={() => (selectedCategories = [])}
						>
							<XIcon
								class=" text-paper hover:text-paper"
								size={16}
								strokeWidth={1.5}
							/>
						</button>
					</div>
				{:else}
					<div
						class="flex items-center border-r border-white/10 px-4 text-white"
					>
						{$_('allProjects')}
					</div>
				{/if}
				<div class="ml-auto flex items-center gap-4 px-4 text-xs text-mist">
					<span class="hidden xl:inline">workspace / production / repos</span>
					<span>{$_('showing')}: {filteredProjects.length}</span>
					<button
						type="button"
						onclick={() => (density = density === 3 ? 2 : 3)}
						class="flex min-h-[32px] min-w-[32px] cursor-pointer items-center justify-center rounded hover:text-paper"
						aria-pressed={density === 3}
						title={density === 3 ? '3 columns' : '2 columns'}
					>
						{#if density === 3}
							<LayoutGrid size={16} strokeWidth={1.5} />
						{:else}
							<Columns2 size={16} strokeWidth={1.5} />
						{/if}
					</button>
				</div>
			</div>

			<div class="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 lg:p-6">
				{#key filteredKey}
					{#if filteredProjects.length === 0}
						<p class="text-center text-sm text-mist">
							{$_('noProjects')}
						</p>
					{:else}
						<div class="grid grid-cols-1 gap-4 sm:gap-6 {gridCols}">
							{#each filteredProjects as project, i (project.id)}
								<div
									class="card-enter h-full"
									style="animation-delay: {Math.min(i, 8) * 50}ms"
								>
									<ProjectCard {project} openModal={openProjectModal} />
								</div>
							{/each}
						</div>
					{/if}
				{/key}
			</div>
		</div>
		<ProjectModal
			project={selectedProject}
			showModal={showProjectModal}
			onClose={closeProjectModal}
		/>
	</div>
</div>

<style>
input[type="checkbox"] {
	position: absolute;
	opacity: 0;
	width: 0;
	height: 0;
}

.card-enter {
	animation: card-enter 0.6s ease both;
	will-change: opacity, transform;
}

@keyframes card-enter {
	from {
		opacity: 0;
		transform: translateY(16px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
}

@media (prefers-reduced-motion: reduce) {
	.card-enter {
		animation: none;
	}
}
</style>
