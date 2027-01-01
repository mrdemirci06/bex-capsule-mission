import * as THREE from 'three';
import { INPUT } from './config.js';
import { S } from './state.js';
import { renderer, camera, swipe, fx, isOnBex, bexWave } from './scene.js';
import { segIntersect, segDist } from './physics.js';
import { sfx, buzz } from './audio.js';
import { tapItem } from './items.js';

// ---------- GİRDİ: kaydırarak kesme ----------
const ray = new THREE.Raycaster(), planeZ = new THREE.Plane(new THREE.Vector3(0,0,1), 0), _v3 = new THREE.Vector3(), _ndc = new THREE.Vector2();
export function screenToWorld(cx, cy) {
  _ndc.set((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1);
  ray.setFromCamera(_ndc, camera); ray.ray.intersectPlane(planeZ, _v3);
  return { x: _v3.x, y: _v3.y };
}
// Dunya noktasi -> ekran pikseli (ogretici el, ipin uzerinde dursun diye)
export function worldToScreen(wx, wy) {
  _v3.set(wx, wy, 0).project(camera);
  return { x: (_v3.x * 0.5 + 0.5) * window.innerWidth, y: (-_v3.y * 0.5 + 0.5) * window.innerHeight };
}
export function worldUnitsPerPixel() {   // tolerans: piksel → dünya birimi
  const a = screenToWorld(0, 0), b = screenToWorld(100, 0);
  return Math.abs(b.x - a.x) / 100;
}
// Duzenleme modunda (S.game.state === 'edit') dokunuslar kesme yerine editore gider
let editorHook = null;
export function setEditorHook(h) { editorHook = h; }
const editMode = () => S.game.state === 'edit' && editorHook;
export let pointerActive = false;
let lastPx = null, lastWorld = null, activePointerId = null, downPx = null, downWorld = null, movedFar = false;
const canvasEl = renderer.domElement;
canvasEl.addEventListener('pointerdown', e => {
  if (activePointerId !== null) return;           // ikinci parmak yok sayılır
  activePointerId = e.pointerId; pointerActive = true;
  lastPx = { x: e.clientX, y: e.clientY }; lastWorld = screenToWorld(e.clientX, e.clientY);
  downPx = { x: e.clientX, y: e.clientY }; downWorld = lastWorld; movedFar = false;
  canvasEl.setPointerCapture(e.pointerId);
  if (editMode()) { editorHook.down(lastWorld); return; }
  swipe.begin(lastWorld);
});
canvasEl.addEventListener('pointermove', e => {
  if (!pointerActive || e.pointerId !== activePointerId) return;
  const dx = e.clientX - lastPx.x, dy = e.clientY - lastPx.y;
  if (dx*dx + dy*dy < INPUT.minMovePx * INPUT.minMovePx) return;   // titreme filtresi
  const w = screenToWorld(e.clientX, e.clientY);
  if (Math.hypot(e.clientX - downPx.x, e.clientY - downPx.y) > INPUT.tapMaxPx) movedFar = true;
  if (editMode()) { editorHook.move(w); lastPx = { x: e.clientX, y: e.clientY }; lastWorld = w; return; }
  tryCut(lastWorld, w);
  swipe.push(w);
  lastPx = { x: e.clientX, y: e.clientY }; lastWorld = w;
});
const endPointer = e => { if (e.pointerId !== activePointerId) return; pointerActive = false; activePointerId = null;
  if (editMode()) { editorHook.up(lastWorld); return; }
  swipe.end();
  if (e.type === 'pointerup' && !movedFar && S.game.state === 'play') {   // kısa dokunuş = tap
    // Nesneye degmediyse ve Bex'in ustundeyse: Bex el sallar (hamle sayilmaz, oyuna etkisi yok)
    if (!tapItem(downWorld) && isOnBex(downWorld)) { bexWave(); sfx.wave(); buzz(10); }
  }
};
canvasEl.addEventListener('pointerup', endPointer);
canvasEl.addEventListener('pointercancel', endPointer);

export function isPointerActive() { return pointerActive; }
let lastCutAt = 0, cutStep = 0;   // art arda kesimde ses perdesi yukselsin
// Kesilen ipin KANCADA kalan parcasi lastik gibi kancaya dogru geri seker (yalniz gorsel:
// bu parca artik kapsule bagli degil, kapsulun yolunu etkilemez). Kancaya yakin noktalar az, uc cok sicrar.
function snapBack(r, i) {
  const a = r.anchor;
  for (let k = 1; k <= i; k++) {
    const p = r.points[k], dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy) || 1;
    const s = 0.035 * (k / i);   // Verlet: hiz = x - px, px'i geri cekmek hiz eklemek demek
    p.px -= dx / d * s; p.py -= dy / d * s;
  }
}
// Bir parmak hareketi (onceki -> simdiki nokta) HER IPI en fazla bir kez keser. Eskiden ilk kesimden sonra
// donuyordu: hizli bir kaydirma tek hareket olayinda iki ipin ustunden gecince yalnizca biri kesiliyordu
// (1 Oca 2027, Bolum 2'de olculdu). Vurus hissi (hit-stop, ses, titresim) yine tek sefer.
export function tryCut(a, b) {
  const tol = INPUT.cutTolerancePx * worldUnitsPerPixel();
  let cuts = 0;
  for (const r of S.ropes) {
    if (!r.alive) continue;
    for (let i = 0; i < r.points.length - 1; i++) {
      const p = r.points[i], q = r.points[i+1];
      const hit = segIntersect(a, b, p, q) || segDist(b, p, q) < tol || segDist(a, p, q) < tol;
      if (hit) {
        const cx = (p.x+q.x)/2, cy = (p.y+q.y)/2;
        r.cut(i); S.game.acts++;   // hamle sayaci (Kusursuz rozeti): her kesilen ip bir hamle
        fx.cutBurst(cx, cy); snapBack(r, i); cuts++;
        break;   // bu ip kesildi: sonraki ipe gec
      }
    }
  }
  if (!cuts) return;
  swipe.flash();
  S.game.hitstop = 0.035;   // vurus ani: dunya 35 ms durur (fizik yalnizca bekler, yol degismez)
  const now = performance.now(); cutStep = now - lastCutAt < 700 ? cutStep + 1 : 0; lastCutAt = now;
  buzz(30); sfx.cut(cutStep + cuts - 1);   // iki ip birden: perde bir basamak yuksek
}

