// Bolum tasarim araci: bir bolum TASLAGINI (henuz levels.js'te olmayan) planla oynar,
// kapsulun yolunu + ip/tutunma olaylarini + sonucu yazar. Derleme bir kez yeter (npm run build),
// sonra taslak dosyasi degistirilip tekrar tekrar denenir.
// Kullanim: node tools/design.mjs taslak.json      (dosya: { "level": {...}, "plan": [...] })
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const DIST = path.resolve('dist');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const srv = http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(DIST,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end();}r.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}).listen(0);
const port = srv.address().port;

const { level, plan, shot } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('SAYFA HATASI:', e.message));
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => !!window.__capsule, null, { timeout: 15000 });
await page.evaluate(lv => window.__capsule.custom(lv), level);
await page.waitForTimeout(300);
if (shot) await page.screenshot({ path: shot.replace(/\.png$/, '-start.png') });

await page.evaluate(() => { window.__trail = []; const t0 = performance.now(); let lastRopes = '';
  (function tick(){ const r = window.__capsule.dbg(), ropes = r.ropes.map(a => a ? 'I' : '-').join('') + ' halka:' + r.items.filter(i => i.type === 'grab').map(i => i.used ? 'X' : 'o').join('');
    const t = +((performance.now() - t0) / 1000).toFixed(2);
    const ev = ropes !== lastRopes ? ` ipler:${ropes}` : ''; lastRopes = ropes;
    window.__trail.push(`${t.toFixed(2)}s  x=${r.c.x.toFixed(2)} y=${r.c.y.toFixed(2)}  yildiz=${r.stars}${ev}`);
    if (r.state === 'play' && performance.now() - t0 < 14000) requestAnimationFrame(tick); else window.__trail.push('SON: ' + r.state + ' yildiz=' + r.stars); })(); });

for (const st of plan) {
  const res = st[0] === 'cut'
    ? await page.evaluate(([a, c]) => window.__capsule.waitCut(a, c), [st[1], st[2]])
    : await page.evaluate(([x, y, c]) => window.__capsule.waitTap(x, y, c), [st[1], st[2], st[3]]);
  console.log('adim', JSON.stringify(st), '->', JSON.stringify(res));
}
await page.waitForFunction(() => window.__capsule.dbg().state !== 'play', null, { timeout: 14000 }).catch(() => console.log('(zaman asimi)'));
await page.waitForTimeout(250);
const trail = await page.evaluate(() => window.__trail);
const every = Number(process.argv[3] || 6);   // her kacinci kareyi yaz (ip olaylari hep yazilir)
trail.forEach((l, i) => { if (i % every === 0 || l.includes('ipler') || l.startsWith('SON')) console.log(l); });
if (shot) await page.screenshot({ path: shot });
await browser.close(); srv.close();
