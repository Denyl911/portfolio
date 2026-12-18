<script>
import { SiGithub, SiX } from '@icons-pack/svelte-simple-icons';
// biome-ignore lint/correctness/noUnusedImports: translations
import { _ } from 'svelte-i18n';
</script>

<footer
	class="sticky bottom-0 z-50 h-12 shrink-0 border-white/10 border-t bg-ink-900"
>
	<div
		class="mx-auto flex h-full w-full max-w-full items-center justify-between gap-2 px-2 md:flex-row"
	>
		<div
			class="flex min-w-0 items-center gap-1 sm:gap-2 sm:space-x-4 sm:pl-1 md:pl-6 lg:pl-8"
		>
			<span class="text-fog hidden truncate min-[400px]:inline"
				>{$_('findMeIn')}</span
			>
			<a
				href="https://www.linkedin.com/in/denilson-de-la-rosa-s-7171281b9"
				target="_blank"
				rel="noopener noreferrer"
				aria-label="LinkedIn"
				class="flex h-11 min-w-[44px] items-center justify-center border-white/10 border-x px-2 text-fog transition-colors hover:text-paper sm:px-4"
			>
				<svg viewBox="0 0 24 24" fill="currentColor" class="h-4 w-4">
					<title>Linkedin Icon</title>
					<path
						d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7-2.476v6.759z"
					></path>
				</svg>
			</a>
			<a
				rel="noopener noreferrer"
				href="https://x.com/imnotdenyl"
				target="_blank"
				aria-label="Twitter"
				class="flex h-11 min-w-[44px] items-center justify-center border-white/10 border-r px-2 text-fog transition-colors hover:text-paper sm:px-4"
			>
				<SiX size={16} />
			</a>
			<a
				rel="noopener noreferrer"
				href="https://github.com/Denyl911"
				target="_blank"
				aria-label="GitHub"
				class="flex h-11 min-w-[44px] items-center justify-center border-white/10 border-r px-2 text-fog transition-colors hover:text-paper sm:px-4 md:hidden"
			>
				<SiGithub size={16} />
			</a>
		</div>
		<div
			class="text-fog hidden h-full items-center border-white/10 border-l px-3 text-sm md:flex md:space-x-4"
		>
			<a
				href="https://github.com/Denyl911"
				target="_blank"
				rel="noopener noreferrer"
				aria-label="GitHub"
				class="flex items-center gap-2 text-fog transition-colors hover:text-paper"
			>
				<span>@Denyl911</span>
				<SiGithub size={16} />
			</a>
		</div>
	</div>
</footer>
