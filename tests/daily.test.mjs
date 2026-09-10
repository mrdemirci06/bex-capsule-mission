// Günlük seviye testi: art arda 21 günün üretilen bölümünü, seviyenin kendi çözüm planıyla
// oynar ve hepsinin 3 yıldızla bitmesini bekler. Üretici değişirse bu test yakalar.
// Çalıştırma:  npm run build && npm run test:daily   (npm test ikisini de çalıştırır)
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const DIST = path.resolve('dist');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(DIST, p); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f));
}).listen(0);
const port = srv.address().port;

const DAYS = Number(process.env.DAILY_DAYS || 21);
const keys = [];
for (let i = 0; i < DAYS; i++) {
  const d = new Date(2026, 8, 11); d.setDate(d.getDate() + i);
  keys.push(`${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`);
}
const exe = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(exe ? { executablePath: exe, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = []; page.on('pageerror', e => errors.push(e.message));
await page.goto(`http://localhost:${port}/`); await page.waitForTimeout(500);
let failed = 0;
for (const key of keys) {
  const plan = await page.evaluate(k => window.__capsule.daily(k), key);
  await page.waitForTimeout(250);
  for (const st of plan) {
    if (st[0] === 'cut') await page.evaluate(([a, c]) => window.__capsule.waitCut(a, c), [st[1], st[2]]);
    else await page.evaluate(([x, y, c]) => window.__capsule.waitTap(x, y, c), [st[1], st[2], st[3]]);
  }
  let r; for (let k = 0; k < 140; k++) { await page.waitForTimeout(50); r = await page.evaluate(() => window.__capsule.dbg()); if (r.state !== 'play') break; }
  const ok = r.state === 'win' && r.stars === 3;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  Daily ${key}: ${r.state}, ${r.stars} stars`);
}
if (errors.length) { failed++; console.log('Page errors:', [...new Set(errors)]); }
await browser.close(); srv.close();
process.exit(failed ? 1 : 0);
