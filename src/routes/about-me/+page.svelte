<script lang="ts">
import {
	SiAmazons3,
	SiAnthropic,
	SiBun,
	SiCss3,
	SiDocker,
	SiDrizzle,
	SiExpo,
	SiFigma,
	SiFirebase,
	SiGit,
	SiGo,
	SiHtml5,
	SiJavascript,
	SiLua,
	SiMariadb,
	SiMarkdown,
	SiMysql,
	SiNodedotjs,
	SiOpenai,
	SiPostgresql,
	SiPython,
	SiReact,
	SiSolid,
	SiStripe,
	SiSvelte,
	SiTailwindcss,
	SiTauri,
	SiTelegram,
	SiTypescript,
	SiWordpress,
} from '@icons-pack/svelte-simple-icons';
import ChevtonDownIcon from 'lucide-svelte/icons/chevron-down';
import ChevtonRightIcon from 'lucide-svelte/icons/chevron-right';
import FolderIcon from 'lucide-svelte/icons/folder';
import MailIcon from 'lucide-svelte/icons/mail';
import PhoneIcon from 'lucide-svelte/icons/phone';
import XIcon from 'lucide-svelte/icons/x';
import { marked } from 'marked';
import { get } from 'svelte/store';
import { _, locale } from 'svelte-i18n';
import avatar from '$lib/assets/me-dither.webp';
import CountUp from '$lib/components/bits/CountUp.svelte';
import CodeSnippetCard from '$lib/components/CodeSnippetCard.svelte';
import {
	type CodeSnippet,
	codeSnippets,
	contactItems,
	type PersonalInfoItemsType,
} from '$lib/data/personalInfo';
import { projectsData } from '$lib/data/projects';
import { skillCategories, skills } from '$lib/data/skills';
import MiniPlayer from '$lib/os/components/MiniPlayer.svelte';

let anima = $state<HTMLElement>();
// Display label of the open tab (translated). Selection identity lives in
// activeItemKey/activeSubKey below: JSON keys stay English in all languages,
// only `text` and `content` are translated.
let activeDesktopTab = $state('my-bio');
let activeItemKey = $state('bio');
let activeSubKey: string | null = $state('myBio');
let showSkills = $state(false);
const isMyBio = $derived(
	!showSkills && activeItemKey === 'bio' && activeSubKey === 'myBio',
);
let openMobileAccordion = $state('');
let personalInfoEducationOpenDesktop = $state(true);
let contactsOpenDesktop = $state(true);
let shuffledSnippets = $state(shuffle([...codeSnippets]));
let PersonalInfoItems = $state({} as PersonalInfoItemsType);
let currentContent = $state(''); // Default content

let renderedBio = $state('');
let bioKey = $state(0);
let snippetsExpanded = $state(false);
const visibleSnippets = $derived(
	snippetsExpanded ? shuffledSnippets : shuffledSnippets.slice(0, 3),
);

/** Icon component per skills.ts icon name ('' means no icon). */
const skillIcons: Record<string, typeof SiGo> = {
	SiGo,
	SiLua,
	SiMariadb,
	SiJavascript,
	SiTypescript,
	SiPython,
	SiReact,
	SiSvelte,
	SiNodedotjs,
	SiBun,
	SiFirebase,
	SiPostgresql,
	SiMysql,
	SiDrizzle,
	SiExpo,
	SiTauri,
	SiSolid,
	SiStripe,
	SiTelegram,
	SiOpenai,
	SiAnthropic,
	SiWordpress,
	SiAmazons3,
	SiHtml5,
	SiCss3,
	SiTailwindcss,
	SiGit,
	SiDocker,
	SiFigma,
};

let translationsSeq = 0;

/** Returns false when a newer load superseded this one (stale response). */
async function loadTranslations(): Promise<boolean> {
	const seq = ++translationsSeq;
	let lang = 'en';
	const unsubscribe = locale.subscribe((value) => {
		if (value && ['en', 'es', 'fr'].includes(value)) {
			lang = value;
		}
	});
	unsubscribe();
	try {
		const response = await fetch(`/i18n/personalInfo/${lang}.json`);
		if (!response.ok) throw new Error(`personalInfo i18n: ${response.status}`);
		const items = (await response.json()) as PersonalInfoItemsType;
		if (seq !== translationsSeq) return false;
		PersonalInfoItems = items;
		currentContent = PersonalInfoItems.bio.subItems.myBio.content;
		showSkills = false;
		activeItemKey = 'bio';
		activeSubKey = 'myBio';
		activeDesktopTab = PersonalInfoItems.bio.subItems.myBio.text;
		return true;
	} catch (error) {
		if (seq !== translationsSeq) return false;
		console.error('Error loading translations:', error);
		currentContent = 'Content not available.';
		return true;
	}
}

async function renderBio() {
	renderedBio = await marked.parse(currentContent);
	bioKey += 1;
}

$effect(() => {
	const unsubscribe = locale.subscribe(async (lang) => {
		if (lang && (await loadTranslations())) {
			await renderBio();
		}
	});
	return unsubscribe;
});

async function selectContent(
	itemKey: string,
	subItemKey: string | null = null,
) {
	showSkills = false;
	activeItemKey = itemKey;
	activeSubKey = subItemKey;
	if (subItemKey && PersonalInfoItems[itemKey]?.subItems?.[subItemKey]) {
		if (subItemKey === 'skills') {
			showSkills = true;
			activeDesktopTab = PersonalInfoItems[itemKey].subItems[subItemKey].text;
			return;
		}
		currentContent = PersonalInfoItems[itemKey].subItems[subItemKey].content;
		activeDesktopTab = PersonalInfoItems[itemKey].subItems[subItemKey].text;
		await renderBio();
	} else if (itemKey === 'contacts') {
		currentContent = '## Contact \n\n';
		currentContent += contactItems
			.map((c) => `- ${c.type}: ${c.value}`)
			.join('\n\n');
		activeDesktopTab = get(_)('contacts');
		await renderBio();
	} else if (PersonalInfoItems[itemKey]?.content) {
		// Fallback if no subItems or direct item content
		currentContent = PersonalInfoItems[itemKey].content;
		activeDesktopTab = PersonalInfoItems[itemKey].text;
		await renderBio();
	}
	// Close mobile accordion after a selection (desktop ignores this state)
	if (subItemKey || itemKey === 'contacts') {
		openMobileAccordion = '';
	}
}

function toggleMobileAccordion(section: string) {
	openMobileAccordion = openMobileAccordion === section ? '' : section;
}

function shuffle(array: CodeSnippet[]) {
	for (let i = array.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[array[i], array[j]] = [array[j], array[i]];
	}
	return array;
}
</script>

<div class="flex h-full min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
	<div
		class="border-white/10 text-mist flex-shrink-0 text-sm lg:flex lg:w-[264px] lg:flex-col lg:border-r"
	>
		<div class="hidden min-h-0 flex-1 overflow-y-auto lg:block">
			<div class="mb-4">
				<button
					type="button"
					onclick={() => (personalInfoEducationOpenDesktop = !personalInfoEducationOpenDesktop)}
					class="hover:text-paper flex h-[42px] w-full items-center pl-4 {personalInfoEducationOpenDesktop ? 'text-paper' : ''} border-white/10 border-b"
				>
					{#if personalInfoEducationOpenDesktop}
						<ChevtonDownIcon
							class="mr-2 fill-current transition-transform duration-200"
							size={16}
							strokeWidth={1.5}
						/>
					{:else}
						<ChevtonRightIcon
							class="mr-2 fill-current transition-transform duration-200"
							size={16}
							strokeWidth={1.5}
						/>
					{/if}
					{$_('personalInfo')}
				</button>
				{#if personalInfoEducationOpenDesktop}
					<div class="pt-2">
						{#each Object.entries(PersonalInfoItems) as [key, item] (key)}
							{#if item.subItems}
								<button
									type="button"
									onclick={() => {
	item.isOpen = !item.isOpen;
}}
									class="hover:text-paper flex w-full items-center py-1 pl-3"
								>
									{#if item.isOpen}
										<ChevtonDownIcon
											class="mr-1 transition-transform duration-200"
											size={16}
											strokeWidth={1.5}
										/>
									{:else}
										<ChevtonRightIcon
											class="mr-1 transition-transform duration-200"
											size={16}
											strokeWidth={1.5}
										/>
									{/if}
									<FolderIcon
										class="mr-2 fill-current {item.iconColor}"
										size={16}
										strokeWidth={1.5}
									/>
									{item.text}
								</button>
								{#if item.isOpen}
									<div class="pl-8">
										{#each Object.entries(item.subItems) as [subKey, subItem] (subKey)}
											<button
												type="button"
												onclick={() => selectContent(key, subKey)}
												class="hover:text-paper flex w-full items-center py-1 {activeDesktopTab === subItem.text ? 'text-paper' : ''}"
											>
												<SiMarkdown size={16} />
												<span class="ml-2">{subItem.text}</span>
											</button>
										{/each}
									</div>
								{/if}
							{/if}
						{/each}
					</div>
				{/if}
			</div>
			<div>
				<button
					type="button"
					class="hover:text-paper flex h-[42px] w-full items-center pl-4 {contactsOpenDesktop ? 'text-paper' : ''} border-white/10 border-y"
					onclick={() => (contactsOpenDesktop = !contactsOpenDesktop)}
				>
					{#if contactsOpenDesktop}
						<ChevtonDownIcon
							class="mr-2 fill-current transition-transform duration-200"
							size={16}
							strokeWidth={1.5}
						/>
					{:else}
						<ChevtonRightIcon
							class="mr-2 fill-current transition-transform duration-200"
							size={16}
							strokeWidth={1.5}
						/>
					{/if}
					{$_('contacts')}
				</button>
				{#if contactsOpenDesktop}
					<div class="pt-2 pl-8">
						{#each contactItems as contact (contact.value)}
							<button
								type="button"
								onclick={() => selectContent('contacts')}
								class="hover:text-paper flex w-full items-center pt-1 text-xs {activeDesktopTab === 'contacts' ? 'text-paper' : ''}"
							>
								{#if contact.type === 'email'}
									<MailIcon class="mr-2 " size={16} strokeWidth={1.5} />
								{/if}
								{#if contact.type === 'phone'}
									<PhoneIcon class="mr-2 " size={16} strokeWidth={1.5} />
								{/if}
								{contact.value}
							</button>
						{/each}
					</div>
				{/if}
			</div>
		</div>
		<MiniPlayer variant="dock" visible />

		<div class="relative flex-shrink-0 lg:hidden">
			<div class="border-white/10 flex h-11 border-b text-sm">
				<button
					type="button"
					onclick={() => toggleMobileAccordion('personal-info')}
					aria-expanded={openMobileAccordion === 'personal-info'}
					class="border-white/10 flex min-h-[44px] flex-1 items-center justify-center gap-1.5 border-r px-2 {openMobileAccordion === 'personal-info' ? 'text-paper' : ''}"
				>
					{#if openMobileAccordion === 'personal-info'}
						<ChevtonDownIcon
							class=" shrink-0 transition-transform duration-200"
							size={16}
							strokeWidth={1.5}
						/>
					{:else}
						<ChevtonRightIcon
							class=" shrink-0 transition-transform duration-200"
							size={16}
							strokeWidth={1.5}
						/>
					{/if}
					<span class="truncate">{$_('personalInfo')}</span>
				</button>
				<button
					type="button"
					onclick={() => toggleMobileAccordion('contacts')}
					aria-expanded={openMobileAccordion === 'contacts'}
					class="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 px-2 {openMobileAccordion === 'contacts' ? 'text-paper' : ''}"
				>
					{#if openMobileAccordion === 'contacts'}
						<ChevtonDownIcon
							class=" shrink-0 transition-transform duration-200"
							size={16}
							strokeWidth={1.5}
						/>
					{:else}
						<ChevtonRightIcon
							class=" shrink-0 transition-transform duration-200"
							size={16}
							strokeWidth={1.5}
						/>
					{/if}
					<span class="truncate">{$_('contacts')}</span>
				</button>
			</div>
			{#if openMobileAccordion === 'personal-info'}
				<div
					class="border-white/10 absolute inset-x-0 top-full z-20 max-h-[50dvh] overflow-y-auto overscroll-contain border-b bg-ink-900/95 shadow-xl"
				>
					{#each Object.entries(PersonalInfoItems) as [key, item] (key)}
						{#if item.subItems}
							<button
								type="button"
								onclick={() => (item.isOpen = !item.isOpen)}
								class="border-white/10 hover:bg-ink-800 flex min-h-[44px] w-full items-center px-3 py-2.5 text-left"
							>
								{#if item.isOpen}
									<ChevtonDownIcon
										class="mr-1.5 shrink-0 transition-transform duration-200"
										size={16}
										strokeWidth={1.5}
									/>
								{:else}
									<ChevtonRightIcon
										class="mr-1.5 shrink-0 transition-transform duration-200"
										size={16}
										strokeWidth={1.5}
									/>
								{/if}
								<FolderIcon
									class="mr-2 shrink-0 fill-current {item.iconColor}"
									size={16}
									strokeWidth={1.5}
								/>
								<span class="truncate">{item.text}</span>
							</button>
							{#if item.isOpen}
								{#each Object.entries(item.subItems) as [subKey, subItem] (subKey)}
									<button
										type="button"
										onclick={() => selectContent(key, subKey)}
										class="border-white/10 hover:bg-ink-800 flex min-h-[44px] w-full items-center px-3 py-2.5 pl-9 text-left {activeDesktopTab === subItem.text ? 'text-paper' : ''}"
									>
										<SiMarkdown size={16} />
										<span class="ml-2 truncate">{subItem.text}</span>
									</button>
								{/each}
							{/if}
						{/if}
					{/each}
				</div>
			{:else if openMobileAccordion === 'contacts'}
				<div
					class="border-white/10 absolute inset-x-0 top-full z-20 max-h-[50dvh] overflow-y-auto overscroll-contain border-b bg-ink-900/95 shadow-xl"
				>
					{#each contactItems as contact (contact.value)}
						<button
							type="button"
							onclick={() => selectContent('contacts')}
							class="border-white/10 hover:bg-ink-800 flex min-h-[44px] w-full items-center px-3 py-2.5 text-left"
						>
							{#if contact.type === 'email'}
								<MailIcon class="mr-2 shrink-0" size={16} strokeWidth={1.5} />
							{/if}
							{#if contact.type === 'phone'}
								<PhoneIcon class="mr-2 shrink-0" size={16} strokeWidth={1.5} />
							{/if}
							<span class="truncate text-xs">{contact.value}</span>
						</button>
					{/each}
				</div>
			{/if}
		</div>
	</div>

	<div class="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
		<div
			class="border-white/10 flex min-h-0 w-full flex-1 flex-col p-0 lg:flex-grow lg:border-r lg:border-b-0"
		>
			<div
				class="border-white/10 flex h-8 flex-shrink-0 items-center gap-2 border-b px-3 text-xs lg:hidden"
			>
				<span class="text-mist truncate">// {activeDesktopTab}</span>
			</div>
			<div
				class="border-white/10 hidden h-[42px] flex-shrink-0 border-b lg:flex"
			>
				<div class="border-white/10 text-paper flex items-center border-r px-4">
					{activeDesktopTab}
					<XIcon
						class="text-mist hover:text-paper ml-2 "
						size={16}
						strokeWidth={1.5}
					/>
				</div>
			</div>
			<div
				class="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain p-4 text-sm leading-relaxed break-words sm:p-6"
			>
				{#if isMyBio}
					<div
						class="border-white/10 mb-6 flex flex-col gap-4 rounded-xl bg-ink-850/60 p-5 sm:flex-row sm:items-center sm:gap-5"
					>
						<img
							src={avatar}
							alt="Denilson De La Rosa"
							width={80}
							height={80}
							fetchpriority="high"
							decoding="async"
							class="h-20 w-20 shrink-0 rounded-full border-2 border-accent/40 object-cover"
						>
						<div class="min-w-0">
							<h2 class="font-display text-paper text-xl font-medium">
								Denilson De La Rosa
							</h2>
							<p class="text-sm text-accent">
								{$_('fullStackDeveloper')}
								· Veracruz, México.
							</p>
							<div class="mt-3 flex flex-wrap gap-x-6 gap-y-2">
								<div>
									<span class="text-paper text-lg font-medium">2+</span>
									<span class="text-mist ml-1 text-xs"
										>{$_('statExperience')}</span
									>
								</div>
								<div>
									<span class="text-paper text-lg font-medium"
										><CountUp to={projectsData.length} duration={1.5} /></span
									>
									<span class="text-mist ml-1 text-xs"
										>{$_('statProjects')}</span
									>
								</div>
								<div>
									<span class="text-paper text-lg font-medium"
										><CountUp to={skills.length} duration={1.5} /></span
									>
									<span class="text-mist ml-1 text-xs">{$_('statSkills')}</span>
								</div>
							</div>
							<div class="mt-4 flex flex-wrap gap-2">
								<a
									href="/projects"
									class="rounded-lg bg-accent px-4 py-2 text-xs font-medium text-accent-ink transition-all duration-300 hover:bg-accent/85"
								>
									{$_('viewProjects')}
								</a>
								<a
									href="/contact-me"
									class="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-paper transition-colors duration-300 hover:border-[#E5E9F0]"
								>
									{$_('contact')}
								</a>
							</div>
						</div>
					</div>
				{/if}
				{#if showSkills}
					<div class="skills-section">
						<h2
							class="font-display text-paper mb-4 border-white/10 border-b pb-3 text-3xl"
						>
							{$_('skillsTitle')}
						</h2>
						<div class="skills-rows flex flex-col">
							{#each skillCategories as category (category)}
								{@const items = skills.filter((s) => s.category === category)}
								<section
									class="flex flex-col gap-4 border-white/10 border-b py-6 sm:flex-row sm:items-start sm:gap-6"
								>
									<div
										class="flex w-full items-baseline justify-between gap-3 sm:w-64 sm:shrink-0"
									>
										<h3 class="text-base">
											<span class="text-mist">// </span>
											<span class="text-paper">{category}</span>
										</h3>
									</div>
									<ul class="flex flex-wrap gap-2.5">
										{#each items as skill (skill.name)}
											{@const Icon = skillIcons[skill.icon]}
											<li class="keycap">
												<span class="keycap-face text-sm">
													{#if Icon}
														<Icon size={16} />
													{/if}
													<span class="text-paper">{skill.name}</span>
												</span>
											</li>
										{/each}
									</ul>
								</section>
							{/each}
						</div>
					</div>
				{:else}
					{#key bioKey}
						<article
							bind:this={anima}
							class="bio-article anima max-w-full overflow-x-hidden break-words"
						>
							{@html renderedBio}
						</article>
					{/key}
				{/if}
				<div class="mt-8 lg:hidden">
					<div class="border-white/10 mb-10 border-t"></div>
					<h3 class="text-paper mb-4 text-lg">{$_('codeSnippetShowcase')}</h3>
					{#each visibleSnippets as snippet (snippet.code)}
						<div class="mb-6">
							<CodeSnippetCard {...snippet} />
						</div>
					{/each}
					{#if shuffledSnippets.length > 3}
						<button
							type="button"
							onclick={() => (snippetsExpanded = !snippetsExpanded)}
							class="w-full rounded-lg border border-white/10 py-2.5 text-xs text-mist hover:border-[#E5E9F0] hover:text-paper"
						>
							{snippetsExpanded
	? $_('showLess')
	: `${$_('showMore')} (+${shuffledSnippets.length - 3})`}
						</button>
					{/if}
				</div>
			</div>
		</div>

		{#if !showSkills}
		<div class="hidden w-1/3 flex-shrink-0 overflow-y-auto p-4 lg:block">
			<h3 class="text-md text-mist mb-4">{$_('codeSnippetShowcase')}</h3>
			{#each visibleSnippets as snippet (snippet.code)}
				<div class="mb-6">
					<CodeSnippetCard {...snippet} />
				</div>
			{/each}
			{#if shuffledSnippets.length > 3}
				<button
					type="button"
					onclick={() => (snippetsExpanded = !snippetsExpanded)}
					class="w-full rounded-lg border border-white/10 py-2.5 text-xs text-mist hover:border-[#E5E9F0] hover:text-paper"
				>
					{snippetsExpanded
	? $_('showLess')
	: `${$_('showMore')} (+${shuffledSnippets.length - 3})`}
				</button>
			{/if}
		</div>
		{/if}
	</div>
</div>

<style>
/* Bio typography: bright body copy so the text wins over the snippets. */
/* Skill keycaps: the hero photo is a keyboard, so a skill is a key.
   Two layers: the dark base is the key well, the face carries the legend. */
.keycap {
	border-radius: 8px;
	background: var(--color-ink-950);
	padding: 0 0 4px;
}
.keycap-face {
	display: flex;
	align-items: center;
	gap: 8px;
	padding: 8px 14px 9px;
	border-radius: 7px 7px 6px 6px;
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-top-color: rgba(255, 255, 255, 0.16);
	background: var(--color-ink-800);
	box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
	transition:
		transform 120ms var(--ease-out),
		background-color 120ms var(--ease-out);
}
.keycap:hover .keycap-face {
	transform: translateY(1px);
	background: #222836;
}
.keycap:active .keycap-face {
	transform: translateY(4px);
}
/* One row at a time: hovering the list quiets the other rows. */
.skills-rows > section {
	transition: opacity 160ms var(--ease-out);
}
.skills-rows:hover > section {
	opacity: 0.55;
}
.skills-rows > section:hover {
	opacity: 1;
}

.bio-article {
	font-family: "Space Grotesk", sans-serif;
	color: var(--color-paper);
	font-size: 1.0625rem;
	line-height: 1.75;
}
:global(.bio-article > p:first-of-type) {
	font-size: 1.08rem;
	line-height: 1.75;
	color: #ffffff;
}
:global(.bio-article h3) {
	display: flex;
	align-items: center;
	gap: 0.5rem;
	margin: 0 0 1rem;
	font-size: 1.35rem;
	font-weight: 500;
	color: #ffffff;
}
:global(.bio-article h3::before) {
	content: "//";
	color: var(--color-accent);
	font-weight: 500;
}
:global(.bio-article strong) {
	color: var(--color-accent);
	font-weight: 500;
}
:global(.bio-article a) {
	color: var(--color-accent);
	text-decoration: underline;
	text-underline-offset: 3px;
}
:global(.bio-article a:hover) {
	color: var(--color-accent);
}
:global(.bio-article blockquote) {
	margin: 1.25rem 0;
	padding: 0.9rem 1.1rem;
	border-left: 3px solid var(--color-accent);
	border-radius: 0 0.5rem 0.5rem 0;
	background: var(--color-ink-850);
	font-size: 1.05rem;
	line-height: 1.7;
	color: #ffffff;
}
:global(.bio-article blockquote p) {
	margin: 0;
}
:global(.bio-article ul) {
	list-style: none;
	padding-left: 0;
	margin: 0.75rem 0;
}
:global(.bio-article ul li) {
	position: relative;
	margin: 0.4rem 0;
	padding-left: 1.4rem;
}
:global(.bio-article ul li::before) {
	content: "\25B8";
	position: absolute;
	left: 0;
	color: #43d9ad;
}
:global(.bio-article p) {
	margin: 0 0 1rem;
}
</style>
