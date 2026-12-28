import { chromium } from '/usr/local/lib/pnpm/5/.pnpm/playwright@1.63.0-alpha-2026-08-31/node_modules/playwright/index.mjs';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const OUT = path.resolve('previews');
fs.mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.xml': 'application/xml; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST, urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Not found: ' + urlPath);
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const BASE = `http://127.0.0.1:${port}`;

const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function visit(routePath, { width, height, theme, mobile = false }) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: mobile,
  });
  await ctx.addInitScript((t) => {
    try {
      if (!sessionStorage.getItem('theme-seeded')) {
        localStorage.setItem('rts-theme', t);
        sessionStorage.setItem('theme-seeded', '1');
      }
    } catch {}
  }, theme);

  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));

  const resp = await page.goto(BASE + routePath, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((img) => img.decode().catch(() => {}))); });

  const info = await page.evaluate(() => {
    const svgTexts = [];
    for (const svg of document.querySelectorAll('.system-diagram svg, .diagram svg')) {
      const style = getComputedStyle(svg);
      if (style.display === 'none') continue;
      const rect = svg.getBoundingClientRect();
      const vb = svg.viewBox && svg.viewBox.baseVal;
      const scale = (vb && vb.width > 0) ? (rect.width / vb.width) : 1;
      for (const t of svg.querySelectorAll('text')) {
        const fs = parseFloat(getComputedStyle(t).fontSize);
        svgTexts.push({
          text: (t.textContent || '').trim().slice(0, 32),
          renderedPx: +(fs * scale).toFixed(2),
        });
      }
    }
    const minSvgTextPx = svgTexts.length ? Math.min(...svgTexts.map((x) => x.renderedPx)) : null;
    const brokenImages = [...document.images]
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute('src'));
    return {
      theme: document.documentElement.getAttribute('data-theme'),
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth,
      h1Count: document.querySelectorAll('h1').length,
      brokenImages,
      svgTextCount: svgTexts.length,
      minSvgTextPx,
    };
  });

  return { ctx, page, errors, status: resp.status(), info };
}

const shots = [
  { name: 'home-desktop-day.png', path: '/', width: 1440, height: 900, theme: 'day', fullPage: true },
  { name: 'home-mobile-night.png', path: '/', width: 390, height: 844, theme: 'night', mobile: true, fullPage: true },
  { name: 'system-and-or-desktop-day.png', path: '/systems/and-or/', width: 1440, height: 900, theme: 'day', fullPage: true },
  { name: 'system-mercury-desktop-day.png', path: '/systems/mercury/', width: 1440, height: 900, theme: 'day', fullPage: true },
  { name: 'system-athena-desktop-day.png', path: '/systems/athena/', width: 1440, height: 900, theme: 'day', fullPage: true },
  { name: 'system-and-or-mobile-night.png', path: '/systems/and-or/', width: 390, height: 844, theme: 'night', mobile: true, fullPage: true },
  { name: 'system-mercury-mobile-night.png', path: '/systems/mercury/', width: 390, height: 844, theme: 'night', mobile: true, fullPage: true },
  { name: 'system-athena-mobile-night.png', path: '/systems/athena/', width: 390, height: 844, theme: 'night', mobile: true, fullPage: true },
];

const results = [];
let failed = false;

for (const s of shots) {
  const { ctx, page, errors, status, info } = await visit(s.path, s);
  const outPath = path.join(OUT, s.name);
  await page.screenshot({ path: outPath, fullPage: s.fullPage });
  await ctx.close();

  const ok =
    status === 200 &&
    errors.length === 0 &&
    !info.overflow &&
    info.brokenImages.length === 0 &&
    (info.minSvgTextPx === null || info.minSvgTextPx >= 12);

  if (!ok) failed = true;
  results.push({ name: s.name, path: s.path, status, errors, ...info, ok });
}

await browser.close();
server.close();

console.log(JSON.stringify(results, null, 2));
if (failed) {
  process.exitCode = 1;
}
