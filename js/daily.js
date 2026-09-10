// ---------- GÜNLÜK SEVİYE ----------
// Tarihten türeyen sabit bir sayı dizisiyle seviye üretir: aynı günde herkes aynı bölümü oynar.
// Üretim üç kalıptan birini kullanır; üçü de "kes → düş" mantığıyla çözülebilir olacak şekilde
// sınırlandırılmıştır. Her seviye kendi çözüm planını da taşır (tests/daily.test.mjs bunu kullanır).
import { GRAVITY } from './config.js';

// Küçük, hızlı, deterministik rastgele sayı üreteci (mulberry32)
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function dailyKey(d = new Date()) {
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}
export function dailyLabel(key) { return `${key.slice(6, 8)}.${key.slice(4, 6)}.${key.slice(0, 4)}`; }

const fallTime = (h) => Math.sqrt(2 * Math.max(0.1, h) / -GRAVITY);   // durgun halden h birim düşüş süresi
// Lazer kapısı: kapsül kapı hizasına t sn sonra varacaksa, hangi fazda kesmeli?
function laserCut(on, off, t, itemIndex) {
  const cyc = +(on + off).toFixed(3);
  const lo = +(on + 0.2).toFixed(3), hi = +(cyc - 0.25).toFixed(3);   // "kapalı" aralığın güvenli ortası
  return `((items[${itemIndex}].timer + ${t.toFixed(3)}) % ${cyc}) > ${lo} && ((items[${itemIndex}].timer + ${t.toFixed(3)}) % ${cyc}) < ${hi}`;
}

export function makeDaily(key = dailyKey()) {
  const r = rng(Number(key));
  const pick = Math.floor(r() * 3);
  const x = +(2.6 + r() * 3.8).toFixed(2);          // düşüş hattı (2.6 – 6.4)
  const hookY = 13.4, len = +(2.4 + r() * 1.1).toFixed(2), capY = +(hookY - len).toFixed(2);
  const on = +(1.0 + r() * 0.4).toFixed(2), off = +(1.3 + r() * 0.4).toFixed(2);
  const base = { hooks: [[x, hookY]], capsule: [x, capY], ropes: [{ hook: 0, len }], daily: true };

  if (pick === 0) {   // A: düz düşüş + yanıp sönen lazer kapısı + kenarlarda dikenler
    const laserY = +(5.0 + r() * 1.8).toFixed(2);
    const sx = +(1.9 + r() * 1.0).toFixed(2);
    const spikeY = +(laserY + 1.8 + r() * 0.8).toFixed(2);
    const items = [
      { type: 'laser', a: [0.9, laserY], b: [8.1, laserY], on, off },
      { type: 'spike', pos: [Math.max(0.7, x - sx), spikeY] },
      { type: 'spike', pos: [Math.min(8.3, x + sx), spikeY] },
    ];
    return { ...base, name: 'Daily challenge', hint: 'Cut when the gate is dark', par: 1,
      stars: [[x, +(capY - 1.5).toFixed(2)], [x, +(laserY + 1.0).toFixed(2)], [x, +(laserY - 1.3).toFixed(2)]],
      goal: [x, 2.6], items,
      plan: [['cut', 0, laserCut(on, off, fallTime(capY - laserY), 0)]] };
  }
  if (pick === 1) {   // B: mıknatıs tutar, lazer kapalıyken bırakırsın
    const magY = +(capY - 2.8).toFixed(2);
    const laserY = +(magY - 3.2).toFixed(2);
    const items = [
      { type: 'magnet', pos: [x, magY] },
      { type: 'laser', a: [0.9, laserY], b: [8.1, laserY], on, off },
    ];
    return { ...base, name: 'Daily challenge', hint: 'The pad holds — drop when the gate is dark', par: 2,
      stars: [[x, +(capY - 1.2).toFixed(2)], [x, +((magY + laserY) / 2).toFixed(2)], [x, +((laserY + 2.6) / 2).toFixed(2)]],
      goal: [x, 2.6], items,
      // Dokunuş koşulu: kapsül pede yerleşip DURMUŞ olmalı (düşerken dokunulursa lazere yakalanır)
      plan: [['cut', 0, 'true'],
             ['tap', x, magY, `Math.abs(c.y - ${magY}) < 0.2 && Math.abs(c.y - c.py) < 0.004 && `
               + laserCut(on, off, fallTime(magY - laserY), 1)]] };
  }
  // C: portaldan geç, öbür taraftan Roko'ya in
  const ay = +(6.0 + r() * 1.6).toFixed(2);
  const x2 = x < 4.5 ? +(x + 2.6 + r() * 1.4).toFixed(2) : +(x - 2.6 - r() * 1.4).toFixed(2);
  const by = +(8.4 + r() * 1.4).toFixed(2);
  return { ...base, name: 'Daily challenge', hint: 'Portals keep the speed — ride it down', par: 1,
    stars: [[x, +(capY - 1.4).toFixed(2)], [x2, +(by - 1.6).toFixed(2)], [x2, 4.2]],
    goal: [x2, 2.6], items: [{ type: 'portal', a: [x, ay], b: [x2, by] }],
    plan: [['cut', 0, 'true']] };
}
