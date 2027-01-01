// Oyun sabitleri — ayar değiştirmek için ilk bakılacak yer
// ---------- SABİTLER (ayarlanabilir) ----------
export const WORLD_W = 9, WORLD_H = 16;         // dünya birimi (dikey 9x16 tasarım)
export const GRAVITY = -22;                     // birim/sn²
export const FIXED_DT = 1/120;                  // fizik adımı
// Renkler artik js/palette.js'te (tek kaynak). COLORS eski adlarla ona baglanir.
import { PAL } from './palette.js';
export const COLORS = {
  bgBot: PAL.navy, rope: PAL.cyan, ropeTense: PAL.ember, hook: PAL.violet,
};
export const ROPE = { segments: 14, iterations: 8, damping: 0.995, radius: 0.045, elastic: 8 };

export const ITEM = { balloonRise: 2.6, balloonAttachR: 0.75, tapR: 0.85, jetSpeed: 5.2, jetBlend: 40, jetTime: 0.8, jetRange: 2.6, spikeR: 0.62, laserR: 0.38,
  magnetRange: 2.8, magnetForce: 40, magnetDrag: 7,   // manyetik ped: menzil, merkeze çekme ivmesi, alan içi yavaşlatma
  planetR: 0.9, planetPull: 26, planetRange: 4.2,   // mini gezegen: yarıçap, çekim gücü, kuyu menzili (yüzeye çarpmak = kayıp)
  portalR: 0.62, portalCool: 0.35,                 // portal: agiz yaricapi, cikistan sonraki bekleme
  droneSpeed: 2.2, droneGrabR: 0.62, droneFlee: 2.4, droneStun: 1.1,
  droneDetect: 3.6, droneChase: 3.2,
  grabR: 1.6,
  meteorR: 0.5, meteorSpeed: 6, meteorWarn: 0.9,
  windH: 1.6, windBlend: 6 };   // ruzgar kusagi (Jupiter): varsayilan kalinlik, hiza yaklasma hizi (1/sn)   // meteor (Mars): carpma yaricapi, hiz, gecisten once uyari suresi   // tutunma alani (Dunya): kapsul bu yaricapa girince merkezden yeni ip cikar   // hirsiz dron: devriye hizi, kapma menzili, kacis hizi, dokununca sersemleme                // portal: ağız yarıçapı, çıkıştan sonraki bekleme (hemen geri girmesin)
export const INPUT = { minMovePx: 4, cutTolerancePx: 22, tapMaxPx: 10 };
// Zaman yavaslatma: basili tuttugun surece dunya yavaslar; enerji biter, birakinca dolar
export const SLOW = { factor: 0.35, drain: 1/2.6, refill: 1/5, resume: 0.18 };
export const STAR_RADIUS = 0.6;
