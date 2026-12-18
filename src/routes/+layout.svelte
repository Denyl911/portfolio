<script lang="ts">
import { fade } from 'svelte/transition';
import '../app.css';
import { onMount } from 'svelte';
import { addMessages, init, locale } from 'svelte-i18n';
import { page } from '$app/state';
import Footer from '$lib/components/Footer.svelte';
import Header from '$lib/components/Header.svelte';
import en from '$lib/i18n/en.json';
import es from '$lib/i18n/es.json';
import fr from '$lib/i18n/fr.json';
import MiniPlayer from '$lib/os/components/MiniPlayer.svelte';
import OsAudioHost from '$lib/os/components/OsAudioHost.svelte';

let { children } = $props();
let saveData = $state(false);
const onHello = $derived(page.url.pathname === '/');

addMessages('en', en);
addMessages('es', es);
addMessages('fr', fr);

init({
	fallbackLocale: 'en',
	initialLocale: 'en',
});

onMount(() => {
	saveData =
		(window.navigator as unknown as { connection?: { saveData?: boolean } })
			.connection?.saveData === true;
	// Defer Vercel analytics off the critical path.
	const idle2 = (
		window as unknown as { requestIdleCallback?: typeof requestIdleCallback }
	).requestIdleCallback;
	const loadAnalytics = () => {
		import('@vercel/analytics/sveltekit').then(({ injectAnalytics }) => {
			import('$app/environment').then(({ dev }) =>
				injectAnalytics({ mode: dev ? 'development' : 'production' }),
			);
		});
	};
	if (typeof idle2 === 'function')
		idle2(() => loadAnalytics(), { timeout: 3000 });
	else setTimeout(loadAnalytics, 2000);
	const savedLocale = localStorage.getItem('locale');
	if (savedLocale && ['en', 'es', 'fr'].includes(savedLocale)) {
		locale.set(savedLocale);
	}
	locale.subscribe((value) => {
		value && localStorage.setItem('locale', value);
	});
});
</script>

<div
	class="flex min-h-dvh w-full items-center justify-center bg-ink-950 p-0 sm:p-2"
>
	<div
		class="flex h-dvh w-full flex-col overflow-hidden border-white/10 bg-ink-900 font-['Fira_Code'] text-paper sm:rounded-panel sm:border lg:h-[97vh] lg:w-[97vw]"
	>
		<Header />
		{#key page.url.pathname}
			<main
				class="flex min-h-0 flex-grow flex-col overflow-x-hidden overflow-y-auto lg:flex-row"
				in:fade={{ duration: 200 }}
			>
				{@render children()}
			</main>
		{/key}

		<Footer />
		{#if !saveData}
			<!-- Host persistente: fuera del {#key} para sobrevivir a la navegación -->
			<OsAudioHost />
			<MiniPlayer visible={!onHello} />
		{/if}
	</div>
</div>
