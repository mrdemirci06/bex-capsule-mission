// Bolum gecisi (Asama 4): ekran eski bolumdeki Bex'in ustune DAIRE olarak kapanir, yeni bolum karanlikta
// yuklenir, sonra yeni bolumdeki Bex'in ustunden acilir. Kenarda turkuaz parlayan halka.
// Yeniden baslatmada kullanilmaz (tekrar deneyen hiz ister); test kancasi bolumleri dogrudan yukler.
// "Hareketi azalt" acik telefonda ya da sekme gizliyken gecis atlanir, is hemen yapilir.
import { S } from './state.js';
import { worldToScreen } from './input.js';

const iris = document.getElementById('iris'), ring = document.getElementById('irisRing');
const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
let busy = false;

const easeIn = u => u * u * u;                        // kapanis: yavas baslar, hizla kapanir
const easeOut = u => 1 - Math.pow(1 - u, 3);          // acilis: hizla acilir, yumusak durur
const bexPx = () => worldToScreen(S.GOAL.x, S.GOAL.y - 0.4);   // Bex'in govdesinin ortasi
const cover = p => Math.hypot(Math.max(p.x, innerWidth - p.x), Math.max(p.y, innerHeight - p.y)) + 24;

function setR(p, r, full) {
  iris.style.setProperty('--x', p.x + 'px'); iris.style.setProperty('--y', p.y + 'px'); iris.style.setProperty('--r', r + 'px');
  // Halka: olcek (scale) degil boyut — olcekle kenar cizgisi de kalinlasirdi (buyuk dairede 15 px)
  ring.style.width = ring.style.height = 2 * r + 'px'; ring.style.transform = `translate(${p.x - r}px, ${p.y - r}px)`;
  ring.style.opacity = r > 6 && r < full * 0.95 ? 1 : 0;
}
function animate(p, from, to, ms, ease) {
  const full = Math.max(from, to);
  return new Promise(res => {
    const t0 = performance.now();
    (function f(now) {
      const u = Math.min(1, (now - t0) / ms);
      setR(p, from + (to - from) * ease(u), full);
      if (u < 1 && !document.hidden) requestAnimationFrame(f); else { setR(p, to, full); res(); }
    })(t0);
  });
}
export function irisBusy() { return busy; }
// fn: karanlikta yapilacak is (bolum yukle). Gecis surerken ikinci istek yok sayilir (cift dokunus).
export async function irisTo(fn) {
  if (busy) return;
  if (reduce || document.hidden) { fn(); return; }
  busy = true; iris.classList.add('on'); ring.classList.add('on');
  try {
    let p = bexPx();
    await animate(p, cover(p), 0, 300, easeIn);
    fn();
    await new Promise(r => setTimeout(r, 90));        // kisa karanlik: yeni sahne bir kare cizilsin
    p = bexPx();
    await animate(p, 0, cover(p), 420, easeOut);
  } finally { iris.classList.remove('on'); ring.classList.remove('on'); busy = false; }
}
