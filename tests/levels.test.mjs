// Seviye çözülebilirlik testi: derlenmiş oyunu (dist/) başsız Chromium'da açar,
// her seviyeyi sayfa içi kancalarla (window.__capsule) çözer ve 3 yıldız bekler.
// Çalıştırma:  npm run build && npm test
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

// Her seviye için çözüm planı: ["cut", ipIndeksi | [indeksler], koşul] | ["tap", x, y, koşul]
// Koşul: kapsül noktası c (x,y,px,py) ve items dizisi üzerinden JS ifadesi.
const PLANS = [
  [['cut', 0, 'c.y < 8.7']],
  [['cut', 1, 'true'], ['cut', 0, 'c.x < 2.0 && c.x > c.px']],
  [['cut', 0, 'true'], ['tap', 6.6, 13.9, 'c.y > 12.8']],
  [['cut', 0, 'true'], ['tap', 1.3, 6.4, 'c.y < 7.6']],
  [['cut', [0, 1], '(items[2].timer % 2.6) > 0.6 && (items[2].timer % 2.6) < 0.9']],
  [['cut', 0, 'true'], ['tap', 4.5, 7.6, 'Math.abs(c.y - 7.6) < 0.15 && (items[1].timer % 2.6) > 1.25 && (items[1].timer % 2.6) < 1.7']],
  [['cut', 0, 'true']],
  [['cut', 0, 'true']],
  [['cut', 0, 'items[0].x > 6.6 && items[0].dir > 0']],
  [['cut', 0, 'true'], ['tap', 4.5, 8.2, 'Math.abs(c.y - 8.2) < 0.2 && items[2].x > 3.6']],
  // --- Bölüm 11-20 ---
  [['cut', 0, 'true'], ['tap', 0.8, 11.6, 'c.y > 11.2'], ['tap', 5.5, 15.0, 'c.x > 5.3 && c.y > 13.9']],
  [['cut', 0, 'true'], ['tap', 0.7, 7.8, 'c.y < 8.4'], ['tap', 5.4, 6.8, 'Math.abs(c.y - 6.8) < 0.2 && (items[2].timer % 2.6) > 0.9 && (items[2].timer % 2.6) < 1.2']],
  [['cut', 0, 'true']],
  [['cut', 0, '(items[1].timer % 2.6) > 1.1 && (items[1].timer % 2.6) < 1.4']],
  [['cut', 0, 'items[2].x > 6.6 && items[2].dir > 0']],
  // 16-18 tutunma alani: 'live' = ilk saglam ip (halkanin urettigi ipler sonradan eklenir)
  [['cut', 0, 'true']],
  [['cut', 0, 'true'], ['cut', 'live', 'items[0].used && c.x > 3.4 && c.x > c.px']],
  [['cut', 0, 'true'], ['cut', 'live', 'items[0].used && !items[1].used && c.x > 2.8 && c.x > c.px'],
   ['cut', 'live', 'items[1].used && !items[2].used && c.x < 6.3 && c.x < c.px']],
  // 19 Impatient pad: ped kendisi birakir (hold 4), dusen kapsule jeti ates et
  [['cut', 0, 'true'], ['tap', 0.9, 6.6, 'c.y < 7.8 && c.y < c.py && items[0].on === false']],
  [['cut', 0, 'true'], ['tap', 2.2, 8.8, 'Math.abs(c.y - 8.8) < 0.25 && items[2].x < 1.8 && (items[3].timer % 2.5) > 0.95 && (items[3].timer % 2.5) < 1.1']],
  // iki lazerin birlikte karardigi dar aralik
  // 21 FINAL: ped -> lazer -> ped -> balon (yukari, lazeri ikinci kez gec) -> portal -> yandaki ped -> son dusus
  [['cut', 0, 'true'],
   ['tap', 6.3, 10.7, 'Math.abs(c.y - 10.7) < 0.25 && (items[2].timer % 2.2) > 0.75 && (items[2].timer % 2.2) < 0.9'],
   ['tap', 6.3, 7.3, 'Math.abs(c.y - 7.3) < 0.25 && (items[2].timer % 2.2) > 1.65 && (items[2].timer % 2.2) < 1.75'],
   ['tap', 3.0, 9.9, 'c.x < 4 && c.y > 8.85 && c.y < 9.15'],
   ['tap', 3.0, 8.8, 'Math.abs(c.y - 8.8) < 0.2 && c.x < 4 && (items[5].timer % 2.3) > 1.15 && (items[5].timer % 2.3) < 1.25']],
  // --- Evren 2 · Bolum 22-28 ---
  [['cut', 0, 'true'], ['tap', 4.5, 10.4, 'Math.abs(c.y - 10.4) < 0.05 && Math.abs(c.y - c.py) < 0.004 && (items[1].timer % 2.8) > 0.8 && (items[1].timer % 2.8) < 1.1']],
  [['cut', 0, 'true'], ['tap', 6.8, 13.0, 'c.x > 6.4 && c.y > 12.6']],
  // 24: pedde tam dur, isin YANARKEN birak (ucus 0,68 sn) -> iki gecit sag koridorda karanlik faza denk getirir
  [['cut', 0, 'true'], ['tap', 2.0, 9.8, 'Math.abs(c.y - 9.8) < 0.05 && Math.abs(c.y - c.py) < 0.0008 && (items[2].timer % 2.6) > 1.25 && (items[2].timer % 2.6) < 1.4']],
  [['cut', 0, 'true'], ['tap', 6.4, 9.8, 'Math.abs(c.y - 9.8) < 0.3 && items[1].x < 2.0 && items[1].dir < 0']],
  [['cut', 0, '(items[1].timer % 4.0) > 0.95 && (items[1].timer % 4.0) < 1.15'], ['tap', 3.0, 14.0, 'c.y > 12.9']],
  [['cut', 0, 'true']],
  [['cut', 0, 'true'], ['tap', 2.2, 8.8, 'Math.abs(c.y - 8.8) < 0.3 && (items[2].timer % 2.6) > 0.3 && (items[2].timer % 2.6) < 0.6']],
  // --- Evren 2 · Bolum 29-35 ---
  [['cut', 0, 'items[3].x > 6.2 && items[3].dir > 0']],
  // 30: pedde tam dur (oturunca |y-py| sabit 0,0017) -> ustteki pedden birak, ARADAKI isin karanlikken gec; sonra alt pedden son isina
  [['cut', 0, 'true'],
   ['tap', 2.4, 11.8, 'Math.abs(c.y - 11.8) < 0.05 && Math.abs(c.y - c.py) < 0.0025 && (items[1].timer % 2.6) > 1.45 && (items[1].timer % 2.6) < 1.6'],
   ['tap', 2.4, 7.2, 'Math.abs(c.y - 7.2) < 0.05 && Math.abs(c.y - c.py) < 0.0025 && (items[3].timer % 2.8) > 1.35 && (items[3].timer % 2.8) < 1.5']],
  // 31-33 meteor: kesimi meteorun yerine bagla (phase 'fly' + x). Parcalama yolu tools/design.mjs ile ayrica olculdu.
  [['cut', 0, "items[0].phase === 'fly' && items[0].x > 5.8"]],
  [['cut', 1, "items[0].phase === 'fly' && items[0].x < 3.5"], ['cut', 0, 'c.x > 7.0 && c.x < c.px']],
  [['cut', 0, "items[1].phase === 'fly' && items[1].x > 5.5"]],
  [['cut', 0, 'true'], ['tap', 8.2, 11.6, 'c.y > 11.2'], ['tap', 3.5, 15.0, 'c.x < 3.7 && c.y > 13.9']],
  [['cut', 0, '(items[1].timer % 3.4) > 1.0 && (items[1].timer % 3.4) < 1.3']],
  // --- Evren 2 · Bolum 36-42 ---
  // 36: tek birakis iki kismi isini de gecmeli (orta koridor #2 cycle 3.0, Bex seridi #4 cycle 2.6)
  [['cut', 0, 'true'],
   ['tap', 2.0, 10.0, 'Math.abs(c.y - 10.0) < 0.05 && Math.abs(c.y - c.py) < 0.0025 && (items[2].timer % 3.0) > 0.8 && (items[2].timer % 3.0) < 2.2 && (items[4].timer % 2.6) > 0.45 && (items[4].timer % 2.6) < 1.5']],
  // 37: dron devriyesi artik Bex'in tam ustune kadar geliyor -> pedden ancak dron sol uctayken birakilabilir
  [['cut', 0, 'true'], ['tap', 0.7, 7.8, 'c.y < 8.4'],
   ['tap', 5.4, 7.4, 'Math.abs(c.y - 7.4) < 0.05 && Math.abs(c.y - c.py) < 0.0025 && items[2].x < 2.8 && items[2].dir < 0']],
  [['cut', 0, '(items[0].timer % 3.0) > 0.5 && (items[0].timer % 3.0) < 0.8']],
  [['cut', 0, 'items[1].x < 1.0 && items[1].dir < 0']],
  [['cut', 0, '(items[2].timer % 4.0) > 0.95 && (items[2].timer % 4.0) < 1.15'], ['tap', 0.8, 11.6, 'c.y > 11.2'], ['tap', 5.5, 15.0, 'c.x > 5.3 && c.y > 13.9']],
  [['cut', 0, 'true'], ['tap', 7.2, 10.0, 'Math.abs(c.y - 10.0) < 0.08 && (items[2].timer % 3.0) > 0.3 && (items[2].timer % 3.0) < 0.6']],
  [['cut', 0, 'items[5].x > 6.4 && items[5].dir > 0']],
  // --- Evren 2 · Bolum 43-50 ---
  // 43: isin karanlikken VE hirsiz sol uca dogru giderken kes (dron artik Bex'in ustunden geciyor)
  [['cut', 0, '(items[0].timer % 3.0) > 0.7 && (items[0].timer % 3.0) < 2.2 && items[5].x < 3.0 && items[5].dir < 0']],
  // 44: isin dongusu (2.0) dronun devriye periyoduna esitlendi -> ikisi sabit ritimde.
  // Eskiden 3.2/2.0 kayiyordu: hirsiz bazen hic kovalamiyor, sersemletme adimi zaman asimina dusuyordu (test 8'de 2 geciyordu).
  [['cut', 0, '(items[2].timer % 2.0) > 0.6 && (items[2].timer % 2.0) < 0.8'],
   ['tap', 5.2, 11.95, 'items[1].x > 4.9 && items[1].x < 5.5'],
   ['tap', 6.6, 13.2, 'c.y > 12.9']],
  [['cut', 0, '(items[3].timer % 3.2) > 0.6 && (items[3].timer % 3.2) < 0.9']],
  // 46-48 ruzgar kusagi (olculdu: 46 her kesim, 47 patlatma y 9,2-10,7, 48 halkadan birakis x 7,0-5,5)
  [['cut', 0, 'c.x > 3.1 && Math.abs(c.x - c.px) < 0.0008 && Math.abs(c.y - c.py) < 0.0008']],
  [['cut', 0, 'true'], ['tap', 'items[0].x', 'items[0].y', 'c.y > 9.8 && items[0].attached']],
  [['cut', 0, 'c.x > 3.1 && Math.abs(c.x - c.px) < 0.0008 && Math.abs(c.y - c.py) < 0.0008'], ['cut', 'live', 'items[1].used && c.x < 6.4 && c.x < c.px']],
  // 49 Countdown (sayac 12 sn): pedde tam durunca hemen birak
  [['cut', 0, 'true'], ['tap', 5.6, 10.6, 'Math.abs(c.y - 10.6) < 0.05 && Math.abs(c.y - c.py) < 0.004'], ['tap', 5.6, 7.0, 'Math.abs(c.y - 7.0) < 0.05 && Math.abs(c.y - c.py) < 0.004']],
  // 50 FINAL: iki isini gececek anda kes, sonra gecidi tutan hirsiza dokunup sersemlet (kapsul sol seritte inerken)
  [['cut', 0, '(items[0].timer % 3.0) > 0.85 && (items[0].timer % 3.0) < 2.0'],
   ['tap', 7.4, 6.7, 'c.x < 4 && c.y < 7.5']],
  // --- Evren 3 · Bolum 51+ ---
  // 51: dus -> balona takil -> YUKSELIRKEN jeti atesle (dusarken atesleme: balonu isakalar)
  //     -> saga suzul, Bex'in ustune gelince balonu patlat -> dumduz Bex'e dus
  [['cut', 0, 'true'], ['tap', 2.2, 6.9, 'c.y > 6.8 && c.y - c.py > 0.01'],
   ['tap', 7.45, 12.4, 'c.x > 7.3 && c.y > 10.6']],
  // 52: dus -> balona takil (fitil yanmaya basladi) -> YUKSELIRKEN jeti atesle ->
  //     sola suzul -> balonu patlatma, fitil 5. sn'de kendi patlatir -> Bex'e dus
  // 52: fitil 3,6 sn -> jet EN ERKEN ateslenmeli (gec atesleme yildizi da kacirir); kesim zemindeki isina gore
  [['cut', 0, '(items[2].timer % 2.4) > 0.5 && (items[2].timer % 2.4) < 0.7'],
   ['tap', 8.1, 6.2, 'c.y > 6.1 && c.y - c.py > 0.01']],
  // 53: iki suruklenen tas da dusus hattindan (x=4.5) uzakken kes
  [['cut', 0, 'Math.abs(items[0].x - 4.5) > 2.2 && Math.abs(items[1].x - 4.5) > 2.2']],
  // 54: tas yoldan cekilince kes -> yukselirken jeti atesle -> sola suzul ->
  //     Bex'in ustune gelir gelmez balonu KENDIN patlat (oyalanirsan hirsiz kapar)
  [['cut', 0, 'items[2].x < 5.0'], ['tap', 8.1, 6.0, 'c.y > 5.9 && c.y - c.py > 0.01'],
   ['tap', 2.8, 10.7, 'c.x < 3.1']],
  // 55 (evren kapanisi): tas sagdayken kes -> balona takil -> hemen jeti atesle ->
  //     saga suzul -> tepe noktasinda balonu patlat -> gezegen son dususu Bex'e buker
  [['cut', 0, 'items[2].x > 4.6'], ['tap', 1.6, 3.4, 'c.y > 3.3 && c.y - c.py > 0.01'],
   ['tap', 6.2, 7.6, 'c.x > 6.1']],
  // ---------- JUPITER GOREVI · 56-60 ----------
  // 56 Lighthouse: isin acisi 100-140 derece (yolu gecmis) iken kes. Olculen guvenli aralik 90-240.
  [['cut', 0, '(((items[0].ang * 180 / Math.PI) % 360) + 360) % 360 > 100 && (((items[0].ang * 180 / Math.PI) % 360) + 360) % 360 < 140']],
  // 57 Clockwork: pedde tam dur, silecek sagdayken birak (olculen guvenli faz 0,4-0,8; burada 0,5-0,7)
  [['cut', 0, 'true'],
   ['tap', 2.6, 10.6, 'Math.abs(c.y - 10.6) < 0.05 && Math.abs(c.y - c.py) < 0.004 && (items[1].timer % 3.2) / 3.2 > 0.5 && (items[1].timer % 3.2) / 3.2 < 0.7']],
  // 58: gezegen dususu saga buker; isina varis (kesimden 0,61 sn sonra) karanlik fazin ortasina denk gelmeli
  [['cut', 0, '(items[1].timer % 3.0) > 1.3 && (items[1].timer % 3.0) < 1.5']],
  // 59: jeti EN ERKEN atesle (gec atesleme tirmanisi sola kaydirir ve soldaki kayaya carpar)
  [['cut', 0, 'true'], ['tap', 0.6, 7.0, 'c.y > 6.9 && c.y - c.py > 0.01']],
  // 60 FINAL: pedden isin karanlikken birak -> gecit -> gecidi tutan hirsizi PORTALDAN SONRA sersemlet
  //     (sol seritte sersemletirsen 1,1 sn'lik sersemleme kapsul gelmeden biter)
  [['cut', 0, 'true'],
   ['tap', 2.4, 11.8, 'Math.abs(c.y - 11.8) < 0.05 && Math.abs(c.y - c.py) < 0.0025 && (items[1].timer % 3.0) > 1.8 && (items[1].timer % 3.0) < 2.0'],
   ['tap', 7.2, 6.5, 'c.x > 6.8 && c.y < 11.0']],
  // ---------- SATURN · 61-63 rayli kanca (kesimi kancanin acisina / yerine bagla) ----------
  [['tap', 'items[1].x', 'items[1].y', "items[1].phase === 'fly' && items[1].x < 8"], ['cut', 0, '((Math.atan2(items[0].y - 11.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 360 > 115 && ((Math.atan2(items[0].y - 11.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 360 < 140']],   // 61: meteoru patlat, sonra kes
  [['cut', 0, 'items[0].x > 4.8 && items[0].timer * 0.9 / 6.2 % 2 < 1']],
  [['cut', 0, 'items[0].timer > 0.9 && ((Math.atan2(items[0].y - 11.4, items[0].x - 2.6) * 180 / Math.PI) + 360) % 360 > 330 && ((Math.atan2(items[0].y - 11.4, items[0].x - 2.6) * 180 / Math.PI) + 360) % 360 < 355']],
  // 64-66 kemirgen: hareketli kemirgene dokunmak icin koordinat ifadesi ('items[k].x')
  [['tap', 'items[1].x', 'items[1].y', 'items[1].u > 0.5'], ['cut', 0, '(items[0].timer % 4.0) > 2.1 && (items[0].timer % 4.0) < 2.6 && items[0].timer > 4']],
  [['tap', 'items[3].x', 'items[3].y', 'items[3].u > 0.4'], ['cut', 0, 'items[0].x < 4.2 && items[0].timer * 0.9 / 6.2 % 2 < 1']],
  [['tap', 'items[1].x', 'items[1].y', 'items[1].u > 0.4'], ['tap', 'items[2].x', 'items[2].y', 'items[2].u > 0.4'],
   ['cut', 0, '((Math.atan2(items[0].y - 11.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 360 > 25 && ((Math.atan2(items[0].y - 11.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 360 < 45 && items[0].timer > 1']],
  // 67-69 yorunge: kesimi donen engelin / kancanin acisina bagla (olculen guvenli araliklarin ortasi)
  [['tap', 'items[2].x', 'items[2].y', "items[2].phase === 'fly' && items[2].x > 1.5"], ['cut', 0, 'items[2].timer > 2.7 && items[2].timer < 3.1']],   // 67: soldaki meteoru patlat, pencerenin ortasında kes
  [['tap', 'items[1].x', 'items[1].y', "items[1].phase === 'fly' && items[1].x < 7.5"], ['cut', 0, 'items[1].timer > 2.9 && items[1].timer < 3.5']],   // 68: meteoru patlat, dron uzakken kes
  [['cut', 0, 'items[0].timer < 7 && ((Math.atan2(items[0].y - 11.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 360 > 145 && ((Math.atan2(items[0].y - 11.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 360 < 170']],
  // 70-75 Saturn karisimlari + final (olculen guvenli araliklarin ortasi)
  [['tap', 'items[3].x', 'items[3].y', "items[3].phase === 'fly' && items[3].x < 7.5"], ['tap', 'items[4].x', 'items[4].y', "items[4].phase === 'fly' && items[4].x < 7.5"],
   ['cut', 0, 'items[0].x > 4.8 && items[0].timer * 0.9 / 6.2 % 2 < 1']],   // 70: iki meteoru da patlat, geçitte kes
  [['tap', 'items[3].x', 'items[3].y', 'items[3].u > 0.4'], ['cut', 0, 'items[0].timer > 1 && ((Math.atan2(items[0].y - 11.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 360 > 268 && ((Math.atan2(items[0].y - 11.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 360 < 284']],   // 71: kemirgeni at, 260-290 arasında bırak
  [['tap', 'items[1].x', 'items[1].y', 'items[1].u > 0.4'], ['tap', 'items[2].x', 'items[2].y', 'items[2].u > 0.4'], ['tap', 'items[3].x', 'items[3].y', 'items[3].u > 0.4'],
   ['cut', 0, 'items[0].timer > 1 && (((items[0].ang * 180 / Math.PI) % 360) + 360) % 360 > 100 && (((items[0].ang * 180 / Math.PI) % 360) + 360) % 360 < 130']],   // 72: üç kemirgeni at, ışın geçince kes
  [['tap', 'items[4].x', 'items[4].y', "items[4].phase === 'fly' && items[4].x > 1.2"], ['cut', 0, '((Math.atan2(items[0].y - 9.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 180 > 125 && ((Math.atan2(items[0].y - 9.0, items[0].x - 4.5) * 180 / Math.PI) + 360) % 180 < 155']],   // 73: meteoru patlat, sonra kes
  [['cut', 0, '((Math.atan2(items[1].y - 5.3, items[1].x - 3.7) * 180 / Math.PI) + 360) % 180 > 130 && ((Math.atan2(items[1].y - 5.3, items[1].x - 3.7) * 180 / Math.PI) + 360) % 180 < 155']],
  [['tap', 'items[2].x', 'items[2].y', 'items[2].u > 0.3'], ['cut', 0, 'items[0].timer > 0.9 && ((Math.atan2(items[0].y - 11.4, items[0].x - 2.6) * 180 / Math.PI) + 360) % 360 > 335 && ((Math.atan2(items[0].y - 11.4, items[0].x - 2.6) * 180 / Math.PI) + 360) % 360 < 355']],
];
const exe = process.env.CHROMIUM_PATH;   // isteğe bağlı: sistemdeki Chromium
const browser = await chromium.launch(exe ? { executablePath: exe, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] } : {});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = []; page.on('pageerror', e => errors.push(e.message));
await page.goto(`http://localhost:${port}/`); await page.waitForTimeout(500);
let failed = 0;
for (let i = 0; i < PLANS.length; i++) {
  await page.evaluate(i => window.__capsule.load(i), i); await page.waitForTimeout(250);
  for (const st of PLANS[i]) {
    if (st[0] === 'cut') await page.evaluate(([a, c]) => window.__capsule.waitCut(a, c), [st[1], st[2]]);
    else await page.evaluate(([x, y, c]) => window.__capsule.waitTap(x, y, c), [st[1], st[2], st[3]]);
  }
  let r; for (let k = 0; k < 120; k++) { await page.waitForTimeout(50); r = await page.evaluate(() => window.__capsule.dbg()); if (r.state !== 'play') break; }
  const ok = r.state === 'win' && r.stars === 3;
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  Level ${i + 1}: ${r.state}, ${r.stars} stars`);
}
if (errors.length) { failed++; console.log('Page errors:', [...new Set(errors)]); }
await browser.close(); srv.close();
process.exit(failed ? 1 : 0);
