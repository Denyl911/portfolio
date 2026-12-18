#!/usr/bin/env node
/**
 * Genera covers 1280×800 abstractas para las cards de proyectos.
 * Sin texto, sin glow, sin gradientes de color: tinta plana + un acento mint.
 * El título, stack y estado se renderizan en DOM (ProjectCard/ProjectModal).
 * Renderiza HTML con Brave/Chromium (playwright-core) y exporta PNG + WebP
 * a src/lib/assets/. Uso: node scripts/generate-project-covers.mjs
 */
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src/lib/assets');

const BROWSER_CANDIDATES = [
	process.env.CHROME_PATH,
	'/usr/bin/brave',
	'/usr/bin/brave-browser',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
	'/usr/bin/google-chrome',
	'/usr/bin/google-chrome-stable',
];

const INK = '#0b0d14';
const LINE = 'rgba(238,240,245,0.16)';
const MUTED = 'rgba(238,240,245,0.07)';
const ACCENT = '#43d9ad';

/** One abstract motif per project: geometry from what the project does. */
const MOTIFS = {
	// tournament brackets + court lane lines
	'sports-platform': `
		<g stroke="${LINE}" fill="none" stroke-width="3">
			<rect x="120" y="150" width="1040" height="500" rx="24"/>
			<path d="M120 400h1040M440 150v500M840 150v500"/>
			<path d="M280 260h-80v140M280 540h-80v-140" />
		</g>
		<g stroke="${LINE}" fill="none" stroke-width="6">
			<path d="M160 250h120v300H160M1120 250H1000v300h120"/>
		</g>
		<circle cx="440" cy="400" r="90" stroke="${LINE}" fill="none" stroke-width="3"/>
		<path d="M840 320h160v160H840z" stroke="${ACCENT}" fill="none" stroke-width="4"/>`,
	// receipt edge + barcode stripes
	'retail-pos': `
		<g fill="${MUTED}">
			<rect x="200" y="140" width="420" height="520" rx="8"/>
		</g>
		<g stroke="${LINE}" stroke-width="3">
			<path d="M240 210h340M240 270h340M240 330h220M240 390h340M240 450h280"/>
			<path d="M240 560h340" stroke-dasharray="10 10"/>
		</g>
		<path d="M200 660l20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20 20-20 20 20" stroke="${LINE}" fill="none" stroke-width="3"/>
		<g stroke="${ACCENT}" stroke-width="10">
			<path d="M760 240v300M800 240v300M830 240v300M880 240v300M930 240v300M960 240v300M1010 240v300"/>
		</g>`,
	// QR-like modules
	'event-checkin': `
		<g fill="${LINE}">
			<rect x="240" y="160" width="200" height="200"/><rect x="840" y="160" width="200" height="200"/>
			<rect x="240" y="440" width="200" height="200"/>
			<rect x="480" y="200" width="48" height="48"/><rect x="576" y="200" width="48" height="48"/>
			<rect x="672" y="296" width="48" height="48"/><rect x="480" y="392" width="48" height="48"/>
			<rect x="576" y="488" width="48" height="48"/><rect x="672" y="584" width="48" height="48"/>
			<rect x="840" y="440" width="48" height="48"/><rect x="936" y="536" width="48" height="48"/>
			<rect x="840" y="584" width="48" height="48"/><rect x="1032" y="584" width="48" height="48"/>
		</g>
		<g fill="${INK}"><rect x="280" y="200" width="120" height="120"/><rect x="880" y="200" width="120" height="120"/><rect x="280" y="480" width="120" height="120"/></g>
		<g stroke="${LINE}" fill="none" stroke-width="16"><rect x="280" y="200" width="120" height="120"/><rect x="880" y="200" width="120" height="120"/><rect x="280" y="480" width="120" height="120"/></g>
		<rect x="880" y="480" width="120" height="120" fill="${ACCENT}"/>`,
	// table of records + folder tab
	'policyholder-crm': `
		<g stroke="${LINE}" fill="none" stroke-width="3">
			<path d="M180 220h920M180 320h920M180 420h920M180 520h920M180 620h920"/>
			<path d="M180 180v480M400 180v480M620 180v480M840 180v480M1100 180v480"/>
			<path d="M180 180h920"/>
		</g>
		<g fill="${MUTED}"><rect x="220" y="240" width="140" height="60"/><rect x="440" y="340" width="140" height="60"/><rect x="660" y="440" width="140" height="60"/></g>
		<rect x="860" y="240" width="200" height="60" fill="${ACCENT}"/>`,
	// feed nodes converging into one
	'news-autopilot': `
		<g stroke="${LINE}" fill="none" stroke-width="3">
			<path d="M240 200c300 0 300 200 560 200M240 400h560M240 600c300 0 300-200 560-200"/>
		</g>
		<g fill="${LINE}">
			<circle cx="240" cy="200" r="14"/><circle cx="240" cy="400" r="14"/><circle cx="240" cy="600" r="14"/>
		</g>
		<circle cx="880" cy="400" r="120" stroke="${LINE}" fill="none" stroke-width="3"/>
		<circle cx="880" cy="400" r="16" fill="${ACCENT}"/>
		<path d="M1000 400h160M860 520v100M900 520v100" stroke="${LINE}" stroke-width="3"/>`,
	// generative rings
	'drose-generative': `
		<g stroke="${LINE}" fill="none">
			<circle cx="640" cy="400" r="80" stroke-width="2"/>
			<circle cx="640" cy="400" r="140" stroke-width="2"/>
			<circle cx="640" cy="400" r="200" stroke-width="2"/>
			<circle cx="640" cy="400" r="260" stroke-width="2"/>
			<circle cx="640" cy="400" r="320" stroke-width="2"/>
		</g>
		<g stroke="${LINE}" stroke-width="2">
			<path d="M320 400h640M640 80v640"/>
		</g>
		<circle cx="760" cy="330" r="8" fill="${ACCENT}"/>`,
	// shader wave lines
	'hyprglaze-plugin': `
		<g stroke="${LINE}" fill="none" stroke-width="3">
			<path d="M120 300c120-120 240 120 360 0s240 120 360 0 200 96 320 0"/>
			<path d="M120 380c120-120 240 120 360 0s240 120 360 0 200 96 320 0"/>
			<path d="M120 460c120-120 240 120 360 0s240 120 360 0 200 96 320 0"/>
			<path d="M120 540c120-120 240 120 360 0s240 120 360 0 200 96 320 0"/>
		</g>
		<circle cx="880" cy="380" r="10" fill="${ACCENT}"/>`,
};

const COVERS = [
	{ slug: 'sports-platform' },
	{ slug: 'retail-pos' },
	{ slug: 'event-checkin' },
	{ slug: 'policyholder-crm' },
	{ slug: 'news-autopilot' },
	{ slug: 'drose-generative', out: 'd-rose-cover', motif: 'drose-generative' },
	{ slug: 'hyprglaze-plugin' },
];

function html({ slug, motif }) {
	return `<!doctype html>
<meta charset="utf-8">
<style>
  *{box-sizing:border-box}
  html,body{margin:0;width:1280px;height:800px;overflow:hidden;background:${INK}}
</style>
<svg width="1280" height="800" viewBox="0 0 1280 800" xmlns="http://www.w3.org/2000/svg">
  <rect width="1280" height="800" fill="${INK}"/>
  <rect x="1" y="1" width="1278" height="798" stroke="${MUTED}" fill="none"/>
  ${MOTIFS[motif ?? slug] ?? ''}
</svg>`;
}

function ffmpeg(input, output, extra = []) {
	return new Promise((resolveRun, reject) => {
		const child = spawn('ffmpeg', [
			'-y',
			'-loglevel',
			'error',
			'-i',
			input,
			...extra,
			output,
		]);
		let err = '';
		child.stderr.on('data', (c) => (err += c));
		child.on('error', reject);
		child.on('close', (code) =>
			code === 0 ? resolveRun() : reject(new Error(err)),
		);
	});
}

const browserPath = BROWSER_CANDIDATES.find((p) => p && existsSync(p));
if (!browserPath) {
	console.error('No Chromium found. Set CHROME_PATH.');
	process.exit(1);
}

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
	executablePath: browserPath,
	headless: true,
	args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});

try {
	const page = await browser.newPage({
		viewport: { width: 1280, height: 800 },
	});
	for (const cover of COVERS) {
		await page.setContent(html(cover), { waitUntil: 'load' });
		const base = cover.out ?? cover.slug;
		const png = join(OUT, `${base}.png`);
		const webp = join(OUT, `${base}.webp`);
		await page.screenshot({ path: png, type: 'png' });
		await ffmpeg(png, webp, ['-c:v', 'libwebp', '-quality', '82']);
		console.log(`✓ ${base}.webp`);
	}
} finally {
	await browser.close();
}
