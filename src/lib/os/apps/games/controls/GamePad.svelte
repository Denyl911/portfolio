<script lang="ts">
import {
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
} from 'lucide-svelte';
import type { GbButton } from '../emulator';

let { press }: { press: (btn: GbButton, down: boolean) => void } = $props();

const held = $state<Record<GbButton, boolean>>({
	up: false,
	down: false,
	left: false,
	right: false,
	a: false,
	b: false,
	start: false,
	select: false,
});

function down(btn: GbButton) {
	return (e: PointerEvent) => {
		e.preventDefault();
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		if (!held[btn]) {
			held[btn] = true;
			press(btn, true);
		}
	};
}

function up(btn: GbButton) {
	return (e: PointerEvent) => {
		e.preventDefault();
		held[btn] = false;
		press(btn, false);
	};
}

function btn(btn: GbButton, label: string, cls: string, aria: string) {
	return { btn, label, cls, aria };
}

const dpad = [
	{ btn: 'up', Icon: ChevronUp, cls: 'col-start-2 row-start-1', aria: 'Up' },
	{
		btn: 'left',
		Icon: ChevronLeft,
		cls: 'col-start-1 row-start-2',
		aria: 'Left',
	},
	{
		btn: 'right',
		Icon: ChevronRight,
		cls: 'col-start-3 row-start-2',
		aria: 'Right',
	},
	{
		btn: 'down',
		Icon: ChevronDown,
		cls: 'col-start-2 row-start-3',
		aria: 'Down',
	},
] as const;
const actions = [btn('b', 'B', '', 'Button B'), btn('a', 'A', '', 'Button A')];
const pills = [
	btn('select', 'SELECT', '', 'Select'),
	btn('start', 'START', '', 'Start'),
];
</script>

<div class="shrink-0 select-none" style="touch-action: none;">
	<div class="flex items-center justify-between gap-2 px-1">
		<fieldset class="grid grid-cols-3 grid-rows-3 gap-1">
			<legend class="sr-only">D-pad</legend>
			{#each dpad as d (d.btn)}
				<button
					type="button"
					aria-label={d.aria}
					class="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-sm text-slate-100 active:border-white/40 active:bg-white/25 {d.cls}"
					style="touch-action: none;"
					onpointerdown={down(d.btn)}
					onpointerup={up(d.btn)}
					onpointercancel={up(d.btn)}
					onlostpointercapture={up(d.btn)}
					oncontextmenu={(e) => e.preventDefault()}
				>
					<d.Icon size={18} strokeWidth={1.5} />
				</button>
			{/each}
		</fieldset>
		<fieldset class="flex items-center gap-2">
			<legend class="sr-only">Action buttons</legend>
			{#each actions as a (a.btn)}
				<button
					type="button"
					aria-label={a.aria}
					class="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-medium text-slate-100 active:border-white/40 active:bg-white/25"
					style="touch-action: none;"
					onpointerdown={down(a.btn)}
					onpointerup={up(a.btn)}
					onpointercancel={up(a.btn)}
					onlostpointercapture={up(a.btn)}
					oncontextmenu={(e) => e.preventDefault()}
				>
					{a.label}
				</button>
			{/each}
		</fieldset>
	</div>
	<fieldset class="mt-1.5 flex items-center justify-center gap-3">
		<legend class="sr-only">System buttons</legend>
		{#each pills as p (p.btn)}
			<button
				type="button"
				aria-label={p.aria}
				class="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-slate-300 active:bg-white/20"
				style="touch-action: none;"
				onpointerdown={down(p.btn)}
				onpointerup={up(p.btn)}
				onpointercancel={up(p.btn)}
				onlostpointercapture={up(p.btn)}
				oncontextmenu={(e) => e.preventDefault()}
			>
				{p.label}
			</button>
		{/each}
	</fieldset>
</div>
