<script lang="ts">
import { _ } from 'svelte-i18n';
import { page } from '$app/state';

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
	class="relative flex flex-grow flex-col items-center justify-center gap-6 overflow-hidden bg-ink-900 px-6 py-16 text-center"
>
	<p
		class="font-display relative z-10 text-[clamp(5rem,22vw,12rem)] leading-none font-medium text-paper tabular-nums"
	>
		{statusLabel}
	</p>

	<h1
		class="font-display relative z-10 text-xl font-medium text-paper sm:text-2xl"
	>
		{title}
	</h1>
	<p class="relative z-10 max-w-md text-sm leading-relaxed text-mist">
		{message}
	</p>

	<a
		href="/"
		class="relative z-10 mt-2 inline-flex min-h-[48px] items-center justify-center rounded-md bg-accent px-8 py-3.5 text-sm font-medium text-accent-ink transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
	>
		{$_('backHome')}
	</a>

	<p class="relative z-10 font-mono text-xs text-mist">
		<span aria-hidden="true">&gt;</span> {page.url.pathname}
	</p>
</div>
