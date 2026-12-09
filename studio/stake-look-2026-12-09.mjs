// Look at the visitor's stake lines (2026-12-09) on a debug build served from disk (Playwright route, no server).
// Usage: node studio/stake-look-2026-12-09.mjs <debug build dir>  (BAIT_DEBUG=1 node scripts/build.mjs <dir>)
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
const require = createRequire('/Users/tasnimkhaled/Projects/tas-games-studio/tools/package.json');
const { webkit } = require('playwright-core');
const dist = process.argv[2]; const out = new URL('./play/evidence/', import.meta.url).pathname;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml', '.webmanifest': 'application/json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const b = await webkit.launch();
const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'ar' });
await ctx.route('http://bait.local/**', (r) => {
  let f = join(dist, decodeURIComponent(new URL(r.request().url()).pathname)); if (f.endsWith('/')) f += 'index.html';
  return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: MIME[extname(f)] || 'application/octet-stream' }) : r.fulfill({ status: 404, body: '' });
});
const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto('http://bait.local/index.html?debug=1'); await p.waitForTimeout(5000);
await p.touchscreen.tap(196, 741); await p.waitForTimeout(4000);
const lines = [];
const watch = async (name, ms) => { const end = Date.now() + ms; let shot = false;
  while (Date.now() < end) { const l = await p.evaluate(() => { const n = document.querySelector('.mischief-line'); return n && !n.hidden ? n.textContent : ''; });
    if (l && !lines.includes(l)) { lines.push(l); console.log(name, '|', l); await p.screenshot({ path: `${out}2026-12-09-stake-${name}-${lines.length}.png` }); shot = true; }
    await p.waitForTimeout(400); } return shot; };
await p.evaluate(() => window.dollhouse.advance(130)); await watch('night1', 25000);
await p.evaluate(() => { const c = window.dollhouse.state().clock; return window.dollhouse.advance(Math.ceil(240 - c + 102)); }); await watch('dusk2', 15000);
console.log('missing', JSON.stringify(await p.evaluate(() => window.dollhouse.mischief().missing)));
console.log('errors:', errs.join(' ; ') || 'none'); await b.close();
