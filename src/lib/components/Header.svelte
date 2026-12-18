<script lang="ts">
import { Languages, Menu } from 'lucide-svelte';
import XIcon from 'lucide-svelte/icons/x';
import { onMount } from 'svelte';
// biome-ignore lint/correctness/noUnusedImports: translations
import { _, locale } from 'svelte-i18n';
import { page } from '$app/state';

let mobileMenuOpen = $state(false);
let selectedLang = $state('');
function changeLanguage() {
	locale.set(selectedLang);
}

const navItems = [
	{ href: '/', key: 'home' },
	{ href: '/about-me', key: 'about' },
	{ href: '/projects', key: 'projects' },
] as const;

$effect(() => {
	void page.url.pathname;
	mobileMenuOpen = false;
});

$effect(() => {
	if (typeof document === 'undefined') return;
	document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
	return () => {
		document.body.style.overflow = '';
	};
});

onMount(() => {
	const saved = localStorage.getItem('locale');
	selectedLang = saved && ['en', 'es', 'fr'].includes(saved) ? saved : 'en';
});

function toggleMobileMenu() {
	mobileMenuOpen = !mobileMenuOpen;
}
</script>

<header
	class="sticky top-0 z-50 flex h-12 shrink-0 items-stretch border-white/10 border-b bg-ink-900"
>
	<a
		href="/"
		class="flex items-center whitespace-nowrap border-white/10 px-4 text-lg font-medium text-paper lg:border-r md:px-6"
	>
		denilson-de-la-rosa
	</a>

	<nav class="hidden lg:flex" aria-label="Main">
		{#each navItems as item (item.href)}
			<a
				href={item.href}
				class="nav-link flex h-full items-center whitespace-nowrap border-white/10 border-r px-4 text-sm text-fog transition-colors hover:text-paper"
				class:active={page.url.pathname === item.href}
			>
				{$_(item.key)}
			</a>
		{/each}
	</nav>

	<div class="ml-auto hidden items-stretch lg:flex">
		<div class="flex items-center gap-2 px-3">
			<Languages
				class="text-mist"
				aria-hidden="true"
				size={16}
				strokeWidth={1.5}
			/>
			<select
				bind:value={selectedLang}
				onchange={() => changeLanguage()}
				class="h-8 rounded-control border border-white/10 bg-ink-800 px-2 text-xs text-fog"
				aria-label="Select language"
			>
				<option value="en">EN</option>
				<option value="es">ES</option>
				<option value="fr">FR</option>
			</select>
		</div>
		<a
			href="/contact-me"
			class="nav-link flex items-center whitespace-nowrap border-white/10 border-l px-4 text-sm text-fog transition-colors hover:text-paper"
			class:active={page.url.pathname === '/contact-me'}
		>
			{$_('contact')}
		</a>
	</div>

	<div class="ml-auto flex items-center gap-2 pr-2 lg:hidden">
		<Languages
			class="text-mist"
			aria-hidden="true"
			size={16}
			strokeWidth={1.5}
		/>
		<select
			bind:value={selectedLang}
			onchange={() => changeLanguage()}
			class="h-8 rounded-control border border-white/10 bg-ink-800 px-1.5 text-xs text-fog"
			aria-label="Select language"
		>
			<option value="en">EN</option>
			<option value="es">ES</option>
			<option value="fr">FR</option>
		</select>
		<button
			type="button"
			onclick={toggleMobileMenu}
			aria-label="Toggle menu"
			aria-expanded={mobileMenuOpen}
			class="flex h-9 w-9 items-center justify-center text-fog focus-visible:outline-2 focus-visible:outline-accent"
		>
			{#if mobileMenuOpen}
				<XIcon size={16} strokeWidth={1.5} />
			{:else}
				<Menu size={16} strokeWidth={1.5} />
			{/if}
		</button>
	</div>
</header>

{#if mobileMenuOpen}
	<div
		class="fixed inset-0 z-40 flex flex-col items-start overflow-y-auto bg-ink-900 p-1 pt-14 lg:hidden"
		role="dialog"
		aria-modal="true"
		aria-label="Menu"
	>
		<p class="mt-6 w-full border-white/10 border-b p-4 text-xl text-mist">
			{$_('navigate')}
		</p>
		<a
			href="/"
			onclick={() => (mobileMenuOpen = false)}
			class="flex min-h-12 w-full items-center border-white/10 border-b p-4 text-xl text-paper hover:text-accent"
			>{$_('home')}</a
		>
		<a
			href="/about-me"
			onclick={() => (mobileMenuOpen = false)}
			class="flex min-h-12 w-full items-center border-white/10 border-b p-4 text-xl text-paper hover:text-accent"
			>{$_('about')}</a
		>
		<a
			href="/projects"
			onclick={() => (mobileMenuOpen = false)}
			class="flex min-h-12 w-full items-center border-white/10 border-b p-4 text-xl text-paper hover:text-accent"
			>{$_('projects')}</a
		>
		<a
			href="/contact-me"
			onclick={() => (mobileMenuOpen = false)}
			class="flex min-h-12 w-full items-center border-white/10 border-b p-4 text-xl text-paper hover:text-accent"
			>{$_('contact')}</a
		>
	</div>
{/if}

<style>
.nav-link {
	position: relative;
	overflow: hidden;
}
.nav-link::before {
	content: "";
	position: absolute;
	right: 51%;
	bottom: 0;
	left: 51%;
	height: 2px;
	background: var(--color-accent);
	transition:
		left 0.3s ease-out,
		right 0.3s ease-out;
}
.nav-link:hover::before,
.nav-link:focus-visible::before,
.nav-link.active::before {
	left: 0;
	right: 0;
}
.nav-link.active {
	color: var(--color-paper);
}
</style>
