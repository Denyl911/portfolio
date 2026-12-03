#!/usr/bin/env node
/**
 * Render offline de los patrones Strudel a audio estático.
 *
 * - Sirve el bundle UMD de @strudel/web y una página mínima.
 * - Abre Brave/Chromium headless (playwright-core) y llama a
 *   `renderPatternAudio` (OfflineAudioContext) por cada patrón.
 * - Guarda WAV temporal y lo codifica a MP3 con ffmpeg (universal).
 *
 * Uso:
 *   node scripts/render-strudel-audio.mjs [--only=id1,id2] [--keep-wav]
 *                                         [--format=mp3|wav] [--out=static/audio]
 *   CHROME_PATH=/usr/bin/chromium node scripts/render-strudel-audio.mjs
 */
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rm, stat } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { PATTERNS } from './strudel-patterns.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const STRUDEL_BUNDLE = join(ROOT, 'node_modules/@strudel/web/dist/index.js');
const SAMPLE_RATE = 44100;

const args = process.argv.slice(2);
const flag = (name, fallback = '') => {
	const hit = args.find((a) => a.startsWith(`--${name}=`));
	return hit ? hit.slice(name.length + 3) : fallback;
};
const has = (name) => args.includes(`--${name}`);

const outDir = resolve(ROOT, flag('out', 'static/audio'));
const format = flag('format', 'mp3');
const keepWav = has('keep-wav');
const only = flag('only')
	.split(',')
	.map((s) => s.trim())
	.filter(Boolean);

const BROWSER_CANDIDATES = [
	process.env.CHROME_PATH,
	'/usr/bin/brave',
	'/usr/bin/brave-browser',
	'/usr/bin/chromium',
	'/usr/bin/chromium-browser',
	'/usr/bin/google-chrome',
	'/usr/bin/google-chrome-stable',
	'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];

function findBrowser() {
	for (const candidate of BROWSER_CANDIDATES) {
		if (candidate && existsSync(candidate)) return candidate;
	}
	throw new Error(
		'No Chromium encontrado. Define CHROME_PATH apuntando a brave/chromium/chrome.',
	);
}

const HARNESS = `<!doctype html>
<meta charset="utf-8">
<title>strudel render</title>
<script src="/strudel.js"></script>
<script>
	window.__ready = false;
	window.__error = null;
	window.__strudel = window.strudel;
	(async () => {
		try {
			await window.strudel.initStrudel({ miniAllStrings: true });
			window.__ready = true;
		} catch (err) {
			window.__error = String(err && err.stack ? err.stack : err);
		}
	})();
	window.__render = async (code, cps, cycles, filename) => {
		const S = window.strudel;
		const pattern = await S.evaluate(code, false);
		if (!pattern) throw new Error('evaluate() no devolvió un Pattern');
		await S.renderPatternAudio(pattern, cps, 0, cycles, ${SAMPLE_RATE}, 128, false, filename);
		return true;
	};
</script>`;

function startServer() {
	return new Promise((resolveServer, reject) => {
		const server = createServer(async (req, res) => {
			try {
				const url = req.url ?? '/';
				if (url === '/' || url.startsWith('/?')) {
					res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
					res.end(HARNESS);
					return;
				}
				if (url === '/strudel.js') {
					const body = await readFile(STRUDEL_BUNDLE);
					res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
					res.end(body);
					return;
				}
				res.writeHead(404).end('not found');
			} catch (err) {
				res.writeHead(500).end(String(err));
			}
		});
		server.on('error', reject);
		server.listen(0, '127.0.0.1', () => resolveServer(server));
	});
}

function run(cmd, argv) {
	return new Promise((resolveRun, reject) => {
		const child = spawn(cmd, argv, { stdio: ['ignore', 'ignore', 'pipe'] });
		let stderr = '';
		child.stderr.on('data', (chunk) => (stderr += chunk));
		child.on('error', reject);
		child.on('close', (code) => {
			if (code === 0) resolveRun();
			else reject(new Error(`${cmd} exit ${code}: ${stderr.trim()}`));
		});
	});
}

async function encode(wav, out) {
	if (format === 'wav') {
		if (wav !== out) await run('mv', [wav, out]);
		return;
	}
	await run('ffmpeg', [
		'-y',
		'-loglevel',
		'error',
		'-i',
		wav,
		'-codec:a',
		'libmp3lame',
		'-b:a',
		'128k',
		out,
	]);
	if (!keepWav) await rm(wav, { force: true });
}

const server = await startServer();
const port = server.address().port;
const browserPath = findBrowser();
console.log(`browser: ${browserPath}`);
console.log(`out:     ${outDir} (${format})`);

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
	executablePath: browserPath,
	headless: true,
	args: [
		'--no-sandbox',
		'--disable-dev-shm-usage',
		'--disable-gpu',
		'--mute-audio',
		'--autoplay-policy=no-user-gesture-required',
	],
});

const selected = PATTERNS.filter((p) => !only.length || only.includes(p.id));
let failed = 0;

try {
	for (const pattern of selected) {
		const wav = join(outDir, `${pattern.id}.render.wav`);
		const out = join(outDir, `${pattern.id}.${format}`);
		const seconds = pattern.cycles / pattern.cps;
		process.stdout.write(
			`→ ${pattern.id} (${seconds.toFixed(1)} s @ ${pattern.cps.toFixed(2)} cps) ... `,
		);
		const context = await browser.newContext({ acceptDownloads: true });
		const page = await context.newPage();
		const pageErrors = [];
		page.on('pageerror', (err) => pageErrors.push(String(err)));
		try {
			await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'load' });
			await page.waitForFunction('window.__ready === true || window.__error', {
				timeout: 90_000,
			});
			const initError = await page.evaluate('window.__error');
			if (initError) throw new Error(`initStrudel: ${initError}`);
			const downloadPromise = page.waitForEvent('download', { timeout: 180_000 });
			await page.evaluate(
				([code, cps, cycles, filename]) =>
					window.__render(code, cps, cycles, filename),
				[pattern.code, pattern.cps, pattern.cycles, pattern.id],
			);
			const download = await downloadPromise;
			await download.saveAs(wav);
			await encode(wav, out);
			const size = (await stat(out)).size;
			console.log(`${(size / 1024).toFixed(0)} KB`);
		} catch (err) {
			failed += 1;
			console.log(`FALLÓ: ${err.message}`);
			if (pageErrors.length) console.log(`   page: ${pageErrors.join(' | ')}`);
		} finally {
			await context.close();
		}
	}
} finally {
	await browser.close();
	server.close();
}

if (failed) {
	console.error(`\n${failed} patrón(es) fallaron.`);
	process.exit(1);
}
console.log('\nListo.');