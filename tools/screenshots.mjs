// Play Store ekran goruntuleri: dist/ uzerinden 1080x1920 (tam 9:16) kareler uretir.
// Calistirma: npm run build && npm run shots
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs'; import path from 'path';

const DIST = path.resolve('dist');
const OUT  = path.resolve('docs/store');
fs.mkdirSync(OUT, { recursive: true });

const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.png':'image/png', '.webmanifest':'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
  const f = path.join(DIST, p); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream'); r.end(fs.readFileSync(f));
}).listen(0);
const port = srv.address().port;

const browser = await chromium.launch();
// 540x960 @2x = 1080x1920 cikti (Play: uzun kenar kisa kenarin 2 katini gecmemeli)
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
const errors = []; page.on('pageerror', e => errors.push(e.message));

const shot = async (name) => {
  await page.screenshot({ path: path.join(OUT, name + '.png') });
  console.log('  ✓', name + '.png');
};
const wait = (ms) => page.waitForTimeout(ms);
let hideToast = null;   // 04 karesinde "star collected" balonunu gizleyen gecici stil

// Menude ilerleme dolu gorunsun diye kayit tohumlanir: dort gorev bitmis (60 bolum),
// Satürn devam ediyor -> rozet ekraninda dort rozet parlar, Saturn kilitli durur.
await page.addInitScript(() => {
  const p = {}; for (let i = 0; i < 66; i++) { p[i] = 3; p['flaw' + i] = 1; }
  localStorage.setItem('capsule.progress.v1', JSON.stringify(p));
});   // sessize alma YOK: magaza karesinde ses dugmesi ustu cizili gorunmesin

await page.goto(`http://localhost:${port}/`);
await wait(4000);   // menu yazisi harf harf insin + HUD dugmeleri tam sonsun

console.log('Ekran goruntuleri:');

// Tarayici sesi kullanici dokunmadan baslatmiyor ve menude
// "tap anywhere to turn the sound on" ipucu cikiyor. Android uygulamasinda
// bu ipucu cikmaz (orada muzik kendiliginden basliyor), o yuzden magaza
// karesi gercege uysun diye bos bir noktaya bir kez tikliyoruz.
await page.mouse.click(270, 60);
await wait(800);

// 1) Ana menu
await shot('01-menu');

// 2) Bolum secme ekrani
await page.evaluate(() => window.__capsule.load(4));   // menuyu kapat
await wait(400);
await page.click('#levelsBtn');
await wait(900);
await shot('02-levels');
await page.click('#selectClose').catch(() => {});
await wait(400);

// 3) Bolum 5 "Danger zone" — lazer + dikenler; lazer YANIKKEN yakala
await page.evaluate(() => window.__capsule.load(4));
await wait(4400);   // ipucu balonu sonsun, alttaki kumanda cubugu acikta kalsin
// Lazer dongusu: 1.2 sn acik + 1.4 sn kapali = 2.6 sn. dbg() `active` vermiyor
// (`on` alani ACIK KALMA SURESI, durum degil) - bu yuzden timer'dan hesapliyoruz.
// Acik fazin hemen basini yakala ki ekran goruntusu alinana kadar sonmesin.
for (let k = 0; k < 300; k++) {
  const r = await page.evaluate(() => window.__capsule.dbg());
  if (r.items.some(it => it.type === 'laser' && (it.timer % 2.6) < 0.35)) break;
  await wait(25);
}
await shot('03-danger-zone');

// 4) Bolum 13 "Slingshot" — mini gezegen; ip kesilip kapsul yayda savrulurken.
// Bolum kesimden ~1 sn sonra bitiyor ve her yildizda "STAR COLLECTED!" balonu
// yeniden tetikleniyor; harfleri 45ms arayla indigi icin (~1.25 sn) bu karede
// yazi hep yarim kaliyordu. Balonu bu kare boyunca tamamen gizliyoruz —
// gecici bir bildirim; HUD'daki yildiz sayaci gercegi zaten gosteriyor.
await page.evaluate(() => window.__capsule.load(12));
await wait(4400);   // ipucu balonu sonsun
await page.addStyleTag({ content: '#toast{display:none!important}' }).then(t => (hideToast = t));
await page.evaluate(() => window.__capsule.waitCut(0, 'true'));
// Kapsul gezegenin cekimiyle yayin ortasina gelsin diye kosulu tarayicinin
// icinde bekliyoruz (disaridan yoklamak bu kadar kisa ani kaciriyor).
await page.waitForFunction(() => {
  const r = window.__capsule.dbg();
  return r.state !== 'play' || r.c.y < 8.4;
}, null, { polling: 'raf', timeout: 5000 });
await shot('04-slingshot');
await page.evaluate(el => el.remove(), hideToast);

// 5) Bolum 45 "Storm chain" — Mars gorevinin gogu + uc portal, duran kare.
// Magazada farkli gezegenler gorunsun diye bu kare bilerek Mars'tan seciliyor.
await page.evaluate(() => window.__capsule.load(44));
await wait(4400);   // ipucu balonu sonsun
await shot('05-storm-chain');

// 6) Bolum 67 "Rock wheel" (Saturn) — donen kaya carki + meteor UCARKEN.
// DIKKAT: burada beklemek kaybettirir - soldaki meteor asili kapsule ~2,3 sn'de carpiyor
// (ilk denemede kare "TRY AGAIN" kartiyla cikti). Once onu patlatiyoruz, kareyi de
// sagdan gelen ikinci meteor kapsule dogru ucarken aliyoruz (~3,9 sn).
await page.evaluate(() => window.__capsule.load(66));
await page.evaluate(() => window.__capsule.waitTap('items[2].x', 'items[2].y', "items[2].phase === 'fly' && items[2].x > 1.2"));
for (let k = 0; k < 400; k++) {
  const r = await page.evaluate(() => window.__capsule.dbg());
  if (r.state !== 'play') break;
  if (r.items.some(it => it.type === 'meteor' && it.phase === 'fly' && it.x > 5.6 && it.x < 7.2)) break;
  await wait(20);
}
await shot('06-saturn-wheel');

// 7) "PERFECT! / FLAWLESS RUN" karti — Bolum 1
await page.evaluate(() => window.__capsule.load(0));
await wait(500);
await page.evaluate(() => window.__capsule.waitCut(0, 'c.y < 8.7'));
for (let k = 0; k < 120; k++) { await wait(50); const r = await page.evaluate(() => window.__capsule.dbg()); if (r.state !== 'play') break; }
await wait(2300);   // "BEX IS HAPPY!" 650ms gecikmeli basliyor + ~1.2 sn harf inisi
await shot('07-perfect');

// 8) Rozet ekrani — dort gezegen rozeti kazanilmis, Saturn kilitli.
// Menu acilir (rozet ekrani #badges menunun ALTINDA, bu yuzden menu kapanir - ui.js ayni deseni kullanir).
await page.evaluate(() => window.__capsule.load(66));
await wait(400);
await page.click('#levelsBtn');          // dock -> Levels ekrani
await wait(900);
await page.click('#selectMenu');         // Levels ekranindan ana menuye
await wait(1200);
await page.click('#menuBadges');
await wait(1400);   // rozetlerin belirme animasyonu bitsin
await shot('08-badges');

if (errors.length) console.log('SAYFA HATALARI:', errors);
await browser.close(); srv.close();
console.log('BITTI ->', OUT);
