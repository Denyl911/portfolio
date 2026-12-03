<script lang="ts">
import { _ } from 'svelte-i18n';
import { page } from '$app/state';
import FuzzyText from '$lib/components/bits/FuzzyText.svelte';

const isNotFound = $derived(page.status === 404);
const statusLabel = $derived(isNotFound ? '404' : String(page.status));
const title = $derived(isNotFound ? $_('notFoundTitle') : $_('errorGeneric'));
const message = $derived(
	isNotFound
		? $_('notFoundMessage')
		: (page.error?.message ?? $_('errorGeneric')),
);
</script>

<div
	class="relative flex flex-grow flex-col items-center justify-center gap-6 overflow-hidden bg-gradient-to-br from-[#011627] to-[#0a2442] px-6 py-16 text-center"
	data-interactive-cursor="text"
>
	<div class="relative z-10 flex w-full justify-center">
		<FuzzyText
			text={statusLabel}
			fontSize="clamp(5rem, 22vw, 12rem)"
			fontWeight={900}
			fontFamily="'Fira Code', monospace"
			color="#fea55f"
			baseIntensity={0.18}
			hoverIntensity={0.55}
			fuzzRange={28}
			fps={60}
			direction="horizontal"
			trigger="always"
			intro
			introDuration={1200}
			glitchMode
			glitchInterval={3400}
			glitchDuration={180}
			class="max-w-full"
		/>
	</div>

	<h1 class="relative z-10 text-xl font-semibold text-[#e5e9f0] sm:text-2xl">
		{title}
	</h1>
	<p class="relative z-10 max-w-md text-sm leading-relaxed text-[#607b96]">
		{message}
	</p>

	<a
		href="/"
		data-interactive-cursor="btn"
		class="relative z-10 mt-2 inline-flex min-h-[48px] items-center justify-center rounded-md bg-gradient-to-r from-[#ffb86a] to-[#FEA55F] px-8 py-3.5 text-sm font-medium text-[#020618] transition-all duration-300 hover:from-[#FEA55F] hover:to-[#ffb86a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffb86a]"
	>
		{$_('backHome')}
	</a>

	<p class="relative z-10 font-mono text-xs text-[#4d5bce]">
		<span aria-hidden="true">&gt;</span> {page.url.pathname}
	</p>
</div>
