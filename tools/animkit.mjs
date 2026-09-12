// Ara film malzemesi: oyundan temiz, saydam zeminli nesne kesitleri uretir.
// Emre bunlari video programinda kullanacak. Calistirma: node tools/animkit.mjs
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';

const DIST = path.resolve('dist');
const OUT = path.resolve('docs/anim-kit');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json' };
const srv = http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(DIST,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end();}r.setHeader('Content-Type',MIME[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f));}).listen(0);
const port = srv.address().port;

// Hangi bolumden hangi nesne kesilecek (bolum no 1 tabanli, kesit dunya koordinatinda)
// Nesnelerin bolum verisindeki gercek konumlari; kutu = merkez +/- yariCap
const SHOTS = [
  { file: 'bex',     level: 1,  at: [4.5, 2.15], r: 1.45 },   // govde hedef noktasinin altina uzaniyor
  { file: 'capsule', level: 1,  at: [4.5, 8.6], r: 0.9 },
  { file: 'star',    level: 1,  at: [4.5, 7.3], r: 0.75 },
  { file: 'portal',  level: 8,  at: [6.8, 9.4], r: 0.9 },
  { file: 'planet',  level: 13, at: [6.0, 7.4], r: 1.6 },
  { file: 'balloon', level: 3,  at: [6.6, 7.2], r: 0.8 },
  { file: 'spike',   level: 5,  at: [2.6, 6.0], r: 0.85 },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 3 });
await page.goto(`http://localhost:${port}/`);
await page.waitForFunction(() => !!window.__capsule, null, { timeout: 15000 });
await page.waitForTimeout(2600);
await page.addStyleTag({ content: '#hud,#stars,#dock,#hint,#menu,#toast,#tutor,#panel{display:none!important}' });

for (const s of SHOTS) {
  await page.evaluate(i => window.__capsule.load(i), s.level - 1);
  await page.waitForTimeout(900);
  // dunya kutusu -> ekran kutusu
  const clip = await page.evaluate(([ax, ay, r, track]) => {
    let cx = ax, cy = ay;
    if (track) { const it = window.__capsule.dbg().items.find(i => i.type === track); if (it) { cx = it.x; cy = it.y; } }
    const w2s = (wx, wy) => window.__capsule.w2s(wx, wy);
    const a = w2s(cx - r, cy + r), b = w2s(cx + r, cy - r);   // y dunyada yukari, ekranda asagi
    return { x: Math.round(a.x), y: Math.round(a.y), width: Math.round(b.x - a.x), height: Math.round(b.y - a.y) };
  }, [s.at?.[0] ?? 0, s.at?.[1] ?? 0, s.r, s.track ?? null]);
  await page.screenshot({ path: path.join(OUT, s.file + '.png'), clip });
  console.log('  ✓', s.file + '.png', `${clip.width}x${clip.height}`);
}
await browser.close(); srv.close();
console.log('BITTI ->', OUT);
