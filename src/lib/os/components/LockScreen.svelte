<script lang="ts">
// biome-ignore lint/correctness/noUnusedImports: i18n translation
import { _ } from 'svelte-i18n';
import wallpaper from '$lib/assets/ada-lock.webp';
import Spectrum from '../apps/music/Spectrum.svelte';
import { audio } from '../audio/engine.svelte';
import { themeAccent } from '../audio/tracks';
import { os } from '../state/os.svelte';

let now = $state(new Date());
let unlocking = $state(false);
let touchY: number | null = $state(null);

$effect(() => {
	const id = setInterval(() => (now = new Date()), 15000);
	return () => clearInterval(id);
});

const time = $derived(
	now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
);
const date = $derived(
	now.toLocaleDateString([], {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
	}),
);

async function unlock() {
	if (unlocking) return;
	unlocking = true;
	try {
		await os.unlock();
	} finally {
		unlocking = false;
	}
}

function onTouchStart(e: TouchEvent) {
	touchY = e.touches[0].clientY;
}
function onTouchEnd(e: TouchEvent) {
	if (touchY == null) return;
	const dy = touchY - e.changedTouches[0].clientY;
	touchY = null;
	if (dy > 40) void unlock();
}
function onKey(e: KeyboardEvent) {
	if (e.key === 'Enter' || e.key === ' ') {
		e.preventDefault();
		void unlock();
	}
}
</script>

<div
	class="relative flex min-h-0 flex-1 flex-col items-center overflow-hidden bg-ink-900 px-4 pt-3 pb-5 text-center text-white"
	ontouchstart={onTouchStart}
	ontouchend={onTouchEnd}
>
	<!-- Fondo: retrato de Ada Lovelace en monocromo dithered con scanlines -->
	<img
		src={wallpaper}
		alt=""
		aria-hidden="true"
		width={420}
		height={840}
		loading="lazy"
		decoding="async"
		class="absolute inset-0 h-full w-full object-cover opacity-90"
	>
	<div
		aria-hidden="true"
		class="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-900/70 via-transparent to-ink-900/85"
	></div>

	<p class="font-display relative text-5xl font-medium text-white tabular-nums">
		{time}
	</p>
	<p class="relative mt-1 text-xs text-slate-200 capitalize">{date}</p>

	<div class="relative mt-auto w-full">
		<div class="mb-3 px-2 opacity-80">
			<Spectrum bars={32} accent={themeAccent(audio.theme)} height={40} />
		</div>
		<div class="flex w-full flex-col items-center gap-2">
			<button
				type="button"
				onclick={unlock}
				onkeydown={onKey}
				disabled={unlocking}
				aria-label={$_('os.unlock')}
				class="min-h-[48px] w-full cursor-pointer rounded-control border border-white/15 bg-ink-900/70 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-ink-800 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
			>
				<span class="inline-block">
					{unlocking ? '…' : $_('os.unlockHint')}
				</span>
			</button>
			<p class="text-[11px] text-slate-300">{$_('os.unlockSub')}</p>
		</div>
	</div>
</div>
