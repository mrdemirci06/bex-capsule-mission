// Bolum ayiklama araci: bir bolumu verilen planla oynar, kapsulun yolunu yazar.
// Kullanim: node tools/probe.mjs <bolumNo> '[["cut",0,"true"]]'
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';
const DIST = path.resolve('dist');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const srv = http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(DIST,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end();}r.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}).listen(0);
const port = srv.address().port;

const lvl = Number(process.argv[2]);            // 1 tabanli bolum numarasi
const plan = JSON.parse(process.argv[3] || '[]');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('pageerror', e => console.log('SAYFA HATASI:', e.message));
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => !!window.__capsule, null, { timeout: 15000 });
await page.evaluate(i => window.__capsule.load(i), lvl - 1);
await page.waitForTimeout(400);

const info = await page.evaluate(() => { const r = window.__capsule.dbg();
  return { items: r.items.map((it,i) => `${i}:${it.type}@${it.x?.toFixed(1)},${it.y?.toFixed(1)}`), c: r.c }; });
console.log('Bolum', lvl, '| nesneler:', info.items.join('  '));

// Yolu sayfa icinde kaydet (disaridan yoklamak cok yavas)
await page.evaluate(() => { window.__trail = [];
  const t0 = performance.now();
  (function tick(){ const r = window.__capsule.dbg();
    const dr = r.items.filter(i => i.type === 'drone').map(i => `${i.x.toFixed(1)},${i.y.toFixed(1)}${i.mode ? '/' + i.mode : ''}`).join(' ');
    // Isinlarin faz bilgisi: "faz/dongu" (faz < on ise ISIN YANIK)
    const ls = r.items.map((i, k) => [i, k]).filter(([i]) => i.type === 'laser')
      .map(([i, k]) => `#${k}:${i.timer.toFixed(2)}`).join(' ');
    window.__trail.push([+( (performance.now()-t0)/1000 ).toFixed(2), +r.c.x.toFixed(2), +r.c.y.toFixed(2), r.stars, r.state, dr, ls]);
    if (r.state === 'play' && performance.now()-t0 < 14000) requestAnimationFrame(tick); })(); });

for (const st of plan) {
  if (st[0] === 'cut') await page.evaluate(([a,c]) => window.__capsule.waitCut(a,c), [st[1], st[2]]);
  else await page.evaluate(([x,y,c]) => window.__capsule.waitTap(x,y,c), [st[1], st[2], st[3]]);
}
await page.waitForFunction(() => window.__capsule.dbg().state !== 'play', null, { timeout: 14000 }).catch(() => console.log('(zaman asimi: bolum bitmedi)'));
await page.waitForTimeout(200);

const trail = await page.evaluate(() => window.__trail);
const fin = await page.evaluate(() => ({ ...window.__capsule.dbg(), reason: window.__capsule.dbg().state }));
// Yolu seyrelterek yaz (her ~0.1 sn)
let last = -1;
for (const [t,x,y,st,state,dr,ls] of trail) { if (t - last < 0.1 && state === 'play') continue; last = t;
  console.log(`  t=${t.toFixed(2)}  x=${x.toFixed(2)}  y=${y.toFixed(2)}  yildiz=${st}  ${state}${dr ? '   dron: ' + dr : ''}${ls ? '   isin: ' + ls : ''}`); }
console.log('SONUC:', fin.state, '| yildiz:', fin.stars);
await browser.close(); srv.close();
