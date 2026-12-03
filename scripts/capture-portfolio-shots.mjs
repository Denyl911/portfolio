#!/usr/bin/env node
/**
 * Captura screenshots actuales del portafolio para las cards de proyecto.
 * Requiere el dev server corriendo (BASE_URL, por defecto http://localhost:5173).
 * Uso: BASE_URL=http://localhost:5173 node scripts/capture-portfolio-shots.mjs
 */
import { existsSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'src/lib/assets');
const BASE = process.env.BASE_URL ?? 'http://localhost:5173';

const SHOTS = [
	{ path: '/', name: 'portfolio' },
	{ path: '/projects', name: 'port1' },
	{ path: '/about-me', name: 'port2' },
	{ path: '/contact-me', name: 'port3' },
];

const BROWSER_CANDIDATES = [
	process.env.CHROME_PATH,
	'/usr/bin/brave',
	'/usr/bin/brave-browser',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
	'/usr/bin/google-chrome',
	'/usr/bin/google-chrome-stable',
];

function ffmpeg(input, output) {
	return new Promise((resolveRun, reject) => {
		const child = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, '-c:v', 'libwebp', '-quality', '85', output]);
		let err = '';
		child.stderr.on('data', (c) => (err += c));
		child.on('error', reject);
		child.on('close', (code) => (code === 0 ? resolveRun() : reject(new Error(err))));
	});
}

const browserPath = BROWSER_CANDIDATES.find((p) => p && existsSync(p));
if (!browserPath) {
	console.error('No Chromium found. Set CHROME_PATH.');
	process.exit(1);
}

const browser = await chromium.launch({
	executablePath: browserPath,
	headless: true,
	args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});

try {
	const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
	await page.emulateMedia({ reducedMotion: 'reduce' });
	for (const shot of SHOTS) {
		await page.goto(`${BASE}${shot.path}`, { waitUntil: 'load' });
		await page.waitForTimeout(2500);
		if (shot.path === '/') {
			await page
				.waitForFunction(
					() => (document.querySelector('#ghlink')?.textContent ?? '').includes('github.com/Denyl911/portfolio'),
					{ timeout: 15000 },
				)
				.catch(() => {});
		}
		await page.waitForTimeout(1500);
		const png = join(OUT, `${shot.name}.png`);
		const webp = join(OUT, `${shot.name}.webp`);
		await page.screenshot({ path: png, type: 'png' });
		await ffmpeg(png, webp);
		console.log(`✓ ${shot.name} ← ${shot.path}`);
	}
} finally {
	await browser.close();
}