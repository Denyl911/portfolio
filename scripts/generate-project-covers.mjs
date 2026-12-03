#!/usr/bin/env node
/**
 * Genera covers 1280×800 para proyectos sin captura pública segura.
 * Renderiza HTML con Brave/Chromium (playwright-core) y exporta PNG + WebP
 * a src/lib/assets/. Uso: node scripts/generate-project-covers.mjs
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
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

const COVERS = [
	{
		slug: 'sports-platform',
		code: 'SP',
		accent: '#43d9ad',
		stack: ['Bun', 'Elysia', 'Drizzle', 'PostgreSQL', 'TanStack Start', 'WebSockets'],
		status: 'open source',
	},
	{
		slug: 'retail-pos',
		code: 'RP',
		accent: '#ffb86a',
		stack: ['Go', 'Fiber', 'Huma', 'GORM', 'MariaDB', 'SvelteKit 5', 'Tauri 2'],
		status: 'case study · private client',
	},
	{
		slug: 'event-checkin',
		code: 'EQ',
		accent: '#615fff',
		stack: ['Bun', 'Elysia', 'Drizzle', 'PostgreSQL', 'HMAC QR', 'Google IAP'],
		status: 'case study · private client',
	},
	{
		slug: 'policyholder-crm',
		code: 'PH',
		accent: '#fe53bb',
		stack: ['Vue', 'Nuxt', 'Node.js', 'Express', 'JWT', 'OpenAPI'],
		status: 'case study · private client',
	},
	{
		slug: 'news-autopilot',
		code: 'NA',
		accent: '#43d9ad',
		stack: ['Bun', 'Elysia', 'Crawl4AI', 'SearXNG', 'Qwen', 'S3', 'WordPress'],
		status: 'case study · private client',
	},
	{
		slug: 'drose-generative',
		out: 'd-rose-cover',
		code: 'DR',
		accent: '#fe53bb',
		stack: ['p5.js', 'Vite', 'Bun', 'Canvas', 'Perlin noise'],
		status: 'open source',
		image: 'd-rose-favicon.png',
	},
	{
		slug: 'hyprglaze-plugin',
		code: 'HG',
		accent: '#a78bfa',
		stack: ['Luau', 'Noctalia', 'Hyprland', 'Shadertoy', 'Lua tests'],
		status: 'open source',
	},
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function html({ slug, code, accent, stack, status, art }) {
	return `<!doctype html>
<meta charset="utf-8">
<style>
  *{box-sizing:border-box}
  html,body{margin:0;width:1280px;height:800px;overflow:hidden}
  body{
    background:#011627;
    color:#e5e9f0;
    font-family:ui-monospace,'DejaVu Sans Mono','Fira Code',monospace;
    padding:44px;
  }
  .frame{
    position:relative;height:100%;border:1px solid #1e2d3d;border-radius:18px;
    background:linear-gradient(135deg,#012133 0%,#011627 55%,#001526 100%);
    overflow:hidden;display:flex;flex-direction:column;
  }
  .grid{
    position:absolute;inset:0;opacity:.5;
    background-image:linear-gradient(rgba(255,255,255,.045) 1px,transparent 1px),
                     linear-gradient(90deg,rgba(255,255,255,.045) 1px,transparent 1px);
    background-size:48px 48px;
  }
  .glow{
    position:absolute;width:620px;height:620px;right:-180px;top:-220px;border-radius:50%;
    background:radial-gradient(circle,${accent}33,transparent 65%);
  }
  header{
    position:relative;z-index:1;display:flex;align-items:center;gap:10px;
    padding:18px 22px;border-bottom:1px solid #1e2d3d;color:#607b96;font-size:15px;
  }
  .dot{width:11px;height:11px;border-radius:50%;background:#1e2d3d}
  .path{margin-left:10px}
  main{position:relative;z-index:1;flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 64px}
  .code{
    width:92px;height:92px;border-radius:20px;display:flex;align-items:center;justify-content:center;
    font-size:34px;font-weight:800;color:${accent};border:1px solid ${accent}66;background:${accent}14;
    letter-spacing:-1px;margin-bottom:26px;
  }
  .art{
    width:300px;height:300px;object-fit:contain;margin-bottom:22px;
    filter:drop-shadow(0 18px 40px ${accent}33);
  }
  .kicker{color:#607b96;font-size:20px;margin-bottom:10px}
  h1{font-size:58px;line-height:1.05;margin:0 0 18px;color:#e5e9f0;letter-spacing:-2px}
  .stack{display:flex;flex-wrap:wrap;gap:10px;list-style:none;padding:0;margin:0 0 26px}
  .stack li{
    font-size:17px;color:${accent};background:${accent}14;border:1px solid ${accent}3d;
    padding:7px 13px;border-radius:999px;
  }
  footer{position:relative;z-index:1;padding:18px 64px;border-top:1px solid #1e2d3d;color:#607b96;font-size:16px}
  .status{color:${accent}}
</style>
<div class="frame">
  <div class="grid"></div><div class="glow"></div>
  <header><span class="dot"></span><span class="dot"></span><span class="dot"></span><span class="path">~/projects/${esc(slug)}</span></header>
  <main>
    ${art ? `<img class="art" src="${art}" alt="">` : `<div class="code">${esc(code)}</div>`}
    <div class="kicker">// project</div>
    <h1>${esc(slug)}</h1>
    <ul class="stack">${stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
  </main>
  <footer><span class="status">●</span> ${esc(status)}</footer>
</div>`;
}

function ffmpeg(input, output, extra = []) {
	return new Promise((resolveRun, reject) => {
		const child = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', input, ...extra, output]);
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

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
	executablePath: browserPath,
	headless: true,
	args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
});

try {
	const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
	for (const cover of COVERS) {
		const art = cover.image
			? `data:image/png;base64,${(await readFile(join(OUT, cover.image))).toString('base64')}`
			: undefined;
		await page.setContent(html({ ...cover, art }), { waitUntil: 'load' });
		const base = cover.out ?? cover.slug;
		const png = join(OUT, `${base}.png`);
		const webp = join(OUT, `${base}.webp`);
		await page.screenshot({ path: png, type: 'png' });
		await ffmpeg(png, webp, ['-c:v', 'libwebp', '-quality', '82']);
		console.log(`✓ ${base}.png + .webp`);
	}
} finally {
	await browser.close();
}