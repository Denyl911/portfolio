<script lang="ts">
import {
	SiBun,
	SiReact,
	SiSvelte,
	SiTailwindcss,
	SiTypescript,
} from '@icons-pack/svelte-simple-icons';
import { onMount } from 'svelte';
// biome-ignore lint/correctness/noUnusedImports: i18n translation
import { _ } from 'svelte-i18n';
import ElectricBorder from '$lib/components/bits/ElectricBorder.svelte';
import FoldText from '$lib/components/bits/FoldText.svelte';
import Dither from '$lib/components/svelte-bits/Dither.svelte';
import LogoLoop, {
	type LogoItem,
} from '$lib/components/svelte-bits/LogoLoop.svelte';

const githubLink = 'https://github.com/Denyl911/portfolio';

const techs = [
	{ Icon: SiTypescript, label: 'TypeScript' },
	{ Icon: SiBun, label: 'Bun' },
	{ Icon: SiSvelte, label: 'Svelte' },
	{ Icon: SiReact, label: 'React' },
	{ Icon: SiTailwindcss, label: 'Tailwind' },
];
// LogoLoop renders custom content through renderItem; only the title is used.
const techItems = techs.map(({ label }) => ({
	title: label,
})) as unknown as LogoItem[];

let isMobile = $state(false);
let showPhone = $state(false);
let phoneWrap: HTMLElement | undefined = $state();

onMount(() => {
	isMobile =
		window.matchMedia?.('(pointer: coarse), (max-width: 1023px)').matches ??
		false;
	if (!phoneWrap) {
		showPhone = true;
		return;
	}
	const io = new IntersectionObserver(
		([entry]) => {
			if (entry.isIntersecting) {
				showPhone = true;
				io.disconnect();
			}
		},
		{ rootMargin: '200px' },
	);
	io.observe(phoneWrap);
	return () => io.disconnect();
});
</script>

<div class="relative flex w-full flex-grow flex-col bg-ink-900 lg:overflow-hidden">
	<div class="absolute inset-0" aria-hidden="true">
		<Dither
			pixelSize={3}
			colorNum={5}
			waveSpeed={0.04}
			waveFrequency={2.2}
			waveAmplitude={0.35}
			ditherMode="bayer"
			scale={2}
			contrast={1.5}
			brightness={0.12}
			waveColor={[0.26, 0.85, 0.68]}
			backgroundColor={[0.043, 0.051, 0.078]}
			palette={['#0b0d14', '#16211f', '#1f3b35', '#2f6a58', '#43d9ad']}
			mouseEffect="reveal"
			mouseStrength={0.5}
			mouseRadius={0.2}
			trail={0.6}
			clickRipple={false}
		/>
	</div>
	<div
		aria-hidden="true"
		class="absolute inset-0 bg-gradient-to-r from-ink-900 via-ink-900/50 to-transparent"
	></div>
	<div
		class="relative z-10 mx-auto flex w-full max-w-[1440px] flex-grow flex-col items-center justify-start gap-10 px-4 py-8 sm:gap-12 sm:px-6 sm:py-14 lg:flex-row lg:justify-between lg:gap-10 lg:py-0"
	>
		<div
			class="w-full py-4 text-center sm:py-6 lg:w-[42%] lg:py-0 lg:text-left"
		>
			<h1
				id="name"
				class="font-display leading-[1.02]"
				aria-label="Denilson De La Rosa"
			>
				<FoldText
					text="Denilson De La Rosa"
					foldStyle="paper"
					splitBy="char"
					hinge="top"
					trigger="mount"
					foldAngle={92}
					duration={0.65}
					stagger={0.045}
					staggerFrom="start"
					ease="power3.out"
					loopDelay={1.4}
					hoverRefold
					refoldRadius={140}
					refoldAngle={45}
					perspective={700}
					creaseShading={0.55}
					fontSize="clamp(2.75rem, 6vw, 4.5rem)"
					fontWeight={500}
					color="#EEF0F5"
				/>
			</h1>
			<p class="mx-auto mt-7 flex max-w-xl flex-col gap-1.5 font-mono lg:mx-0">
				<span class="text-sm text-paper">{$_('fullStackDeveloper')}</span>
				<span class="text-xs text-fog">{$_('degree')}</span>
			</p>

			{#snippet techIcon(item: LogoItem)}
				{@const tech = techs.find((t) => t.label === item.title)}
				{#if tech}
					<span class="flex items-center gap-2 text-sm text-fog">
						<tech.Icon size={16} />{tech.label}
					</span>
				{/if}
			{/snippet}
			<!-- Custom preset: quiet line, slow drift, fade at the edges, pause on hover -->
			<div class="mt-10 w-full sm:mt-12" aria-hidden="true">
				<LogoLoop
					logos={techItems}
					renderItem={techIcon}
					speed={45}
					gap={40}
					logoHeight={20}
					pauseOnHover
					fadeOut
					fadeOutWidth={0.1}
					draggable
					ariaLabel="Technologies"
				/>
			</div>

			<div
				class="mt-10 w-full rounded-lg border border-white/10 bg-ink-850 p-5 font-mono text-xs sm:mt-12 sm:text-sm"
			>
				<p class="text-mist">// {$_('phrase')}</p>
				<div class="mt-2 overflow-x-auto whitespace-nowrap">
					<span class="text-[#4D5BCE]">const</span>
					<span class="text-accent"> githubLink</span>
					<span class="text-paper"> = </span>
					<a
						href={githubLink}
						target="_blank"
						rel="noopener noreferrer"
						class="text-accent hover:underline"
						>"https://github.com/Denyl911/portfolio"</a
					><span class="text-paper">;</span>
				</div>
			</div>

			<div
				class="mt-10 grid w-full grid-cols-2 items-stretch gap-4 sm:mt-12 sm:flex sm:w-full sm:max-w-[440px]"
			>
				<a
					href="/about-me"
					class="flex min-h-[48px] min-w-0 items-center justify-center rounded-md border border-white/10 bg-ink-800 px-4 py-3.5 text-center text-sm font-medium whitespace-nowrap text-paper transition-colors duration-300 hover:border-accent/60 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:flex-none sm:px-8"
				>
					{$_('readAboutMe')}
				</a>
				<ElectricBorder
					class="min-w-0 sm:flex-1"
					color="#43D9AD"
					borderRadius={8}
					speed={0.6}
				>
					<a
						href="/projects"
						class="flex min-h-[48px] w-full items-center justify-center rounded-md border border-transparent bg-accent px-4 py-3.5 text-center text-sm font-medium whitespace-nowrap text-accent-ink sm:px-8 transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
					>
						{$_('viewProjects')}
					</a>
				</ElectricBorder>
			</div>
		</div>

		<div
			id="os-anchor"
			bind:this={phoneWrap}
			class="relative z-10 flex w-full justify-center lg:mr-6 lg:w-auto"
		>
			{#if showPhone}
				{#await import('$lib/os/components/Phone.svelte') then { default: Phone }}
					<Phone compact={isMobile} />
				{/await}
			{/if}
		</div>
	</div>
</div>
