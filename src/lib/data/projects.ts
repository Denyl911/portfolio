import { locale } from 'svelte-i18n';
import cloudstorage from '$lib/assets/cloudstorage.webp';
import drose from '$lib/assets/d-rose.webp';
import drose2 from '$lib/assets/d-rose-2.webp';
import droseCover from '$lib/assets/d-rose-cover.webp';
import droseFavicon from '$lib/assets/d-rose-favicon.webp';
import eventCheckin from '$lib/assets/event-checkin.webp';
import hyprglaze from '$lib/assets/hyprglaze-plugin.webp';
import newsAutopilot from '$lib/assets/news-autopilot.webp';
import policyholderCrm from '$lib/assets/policyholder-crm.webp';
import port1 from '$lib/assets/port1.webp';
import port2 from '$lib/assets/port2.webp';
import port3 from '$lib/assets/port3.webp';
import portfolio from '$lib/assets/portfolio.webp';
import retailPos from '$lib/assets/retail-pos.webp';
import scan1 from '$lib/assets/scan1.webp';
import scan2 from '$lib/assets/scan2.webp';
import scan3 from '$lib/assets/scan3.webp';
import scan4 from '$lib/assets/scan4.webp';
import scan5 from '$lib/assets/scan5.webp';
import scan6 from '$lib/assets/scan6.webp';
import scanteate from '$lib/assets/scanteate.webp';
import sportsPlatform from '$lib/assets/sports-platform.webp';

export type ProjectBadge = 'live' | 'open-source' | 'private' | 'product';

export type Project = {
	id: number;
	title?: string;
	description?: string;
	longDescription?: string;
	imageUrl: string;
	icon:
		| 'html'
		| 'react native'
		| 'nodejs'
		| 'react'
		| 'vue'
		| 'bunjs'
		| 'svelte'
		| 'solid'
		| 'ionic'
		| 'go'
		| 'lua'
		| 'javascript';
	badge: ProjectBadge;
	categories: string[];
	galleryImages?: string[];
	technologies: string[];
	projectLink?: string;
	githubLink?: string;
};

/**
 * Orden descendente por complejidad + completitud.
 * Proyectos de cliente: sin nombres, dominios ni links (case study).
 */
export const projectsData: Project[] = [
	{
		id: 1,
		imageUrl: sportsPlatform,
		icon: 'bunjs',
		badge: 'open-source',
		categories: ['BunJs', 'React'],
		technologies: [
			'Bun',
			'Elysia',
			'Drizzle',
			'PostgreSQL',
			'TanStack Start',
			'WebSockets',
			'Turborepo',
		],
		galleryImages: [sportsPlatform],
		githubLink: 'https://github.com/Denyl911/sports-platform',
	},
	{
		id: 2,
		imageUrl: retailPos,
		icon: 'go',
		badge: 'private',
		categories: ['Go', 'Svelte'],
		technologies: [
			'Go',
			'Fiber',
			'Huma',
			'GORM',
			'MariaDB',
			'SvelteKit 5',
			'Tauri 2',
			'TanStack Query',
		],
		galleryImages: [retailPos],
	},
	{
		id: 3,
		imageUrl: eventCheckin,
		icon: 'bunjs',
		badge: 'private',
		categories: ['BunJs'],
		technologies: [
			'Bun',
			'Elysia',
			'Drizzle',
			'PostgreSQL',
			'HMAC QR',
			'Google IAP',
		],
		galleryImages: [eventCheckin],
	},
	{
		id: 4,
		imageUrl: policyholderCrm,
		icon: 'vue',
		badge: 'private',
		categories: ['Vue', 'NodeJs'],
		technologies: ['Vue', 'Nuxt', 'Node.js', 'Express', 'JWT', 'OpenAPI'],
		galleryImages: [policyholderCrm],
	},
	{
		id: 5,
		imageUrl: newsAutopilot,
		icon: 'bunjs',
		badge: 'private',
		categories: ['BunJs', 'AI'],
		technologies: [
			'Bun',
			'Elysia',
			'Crawl4AI',
			'SearXNG',
			'Qwen',
			'S3',
			'WordPress',
			'Telegram',
		],
		galleryImages: [newsAutopilot],
	},
	{
		id: 6,
		imageUrl: scanteate,
		icon: 'react native',
		badge: 'product',
		categories: ['React Native', 'BunJs', 'AI'],
		technologies: [
			'React Native',
			'Expo',
			'NativeWind',
			'Bun',
			'Elysia',
			'Anthropic AI',
		],
		galleryImages: [scanteate, scan1, scan2, scan3, scan4, scan5, scan6],
		githubLink: 'https://github.com/Denyl911/scanteateAPIv2',
	},
	{
		id: 7,
		imageUrl: cloudstorage,
		icon: 'bunjs',
		badge: 'open-source',
		categories: ['BunJs'],
		technologies: [
			'Bun',
			'Elysia',
			'Drizzle',
			'PostgreSQL',
			'TypeBox',
			'JSZip',
			'ExcelJS',
		],
		galleryImages: [cloudstorage],
		githubLink: 'https://github.com/Denyl911/cloudStorage',
	},
	{
		id: 8,
		imageUrl: hyprglaze,
		icon: 'lua',
		badge: 'open-source',
		categories: ['Lua'],
		technologies: ['Luau', 'Noctalia', 'Hyprland', 'Shadertoy', 'Lua'],
		galleryImages: [hyprglaze],
		githubLink: 'https://github.com/Denyl911/noctalia-hyprglaze',
	},
	{
		id: 9,
		imageUrl: droseCover,
		icon: 'javascript',
		badge: 'open-source',
		categories: ['Creative'],
		technologies: ['p5.js', 'Vite', 'Bun', 'Canvas'],
		galleryImages: [droseFavicon, drose, drose2],
		githubLink: 'https://github.com/Denyl911/drose-p5',
	},
	{
		id: 10,
		imageUrl: portfolio,
		icon: 'svelte',
		badge: 'live',
		categories: ['Svelte', 'HTML'],
		technologies: [
			'SvelteKit',
			'Svelte 5',
			'TailwindCSS 4',
			'TypeScript',
			'GSAP',
		],
		galleryImages: [portfolio, port1, port2, port3],
		githubLink: 'https://github.com/Denyl911/portfolio',
		projectLink: 'https://denyl.qzz.io/',
	},
];

export const BADGE_STYLES: Record<ProjectBadge, string> = {
	live: 'border-amber-400/30 bg-amber-950/70 text-amber-300',
	'open-source': 'border-emerald-400/30 bg-emerald-950/70 text-emerald-300',
	private: 'border-violet-400/30 bg-violet-950/70 text-violet-300',
	product: 'border-sky-400/30 bg-sky-950/70 text-sky-300',
};

/** i18n key for a badge label (see src/lib/i18n/*.json). */
export function badgeLabelKey(badge: ProjectBadge): string {
	return badge === 'live'
		? 'badgeLive'
		: badge === 'open-source'
			? 'badgeOpenSource'
			: badge === 'product'
				? 'badgeProduct'
				: 'badgePrivate';
}

let loadSeq = 0;

/** Returns null when a newer call superseded this one (stale response). */
export async function loadProjectsTranslations(): Promise<Project[] | null> {
	const seq = ++loadSeq;
	let lang = 'en';
	const unsubscribe = locale.subscribe((value) => {
		if (value && ['en', 'es', 'fr'].includes(value)) {
			lang = value;
		}
	});
	unsubscribe();

	try {
		const response = await fetch(`/i18n/projects/${lang}.json`);
		if (!response.ok) throw new Error(`projects i18n: ${response.status}`);
		const data = await response.json();
		if (seq !== loadSeq) return null;

		return projectsData.map((project) => {
			const translatedProject = data.projects.find(
				(p: Project) => p.id === project.id,
			);
			return {
				...project,
				...translatedProject,
			};
		});
	} catch (error) {
		if (seq !== loadSeq) return null;
		console.error('Error loading projects translations:', error);
		return projectsData;
	}
}
