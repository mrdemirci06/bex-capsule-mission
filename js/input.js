import * as THREE from 'three';
import { INPUT } from './config.js';
import { S } from './state.js';
import { renderer, camera, swipe, fx } from './scene.js';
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
  if (e.type === 'pointerup' && !movedFar && S.game.state === 'play') tapItem(downWorld);   // kısa dokunuş = tap
};
canvasEl.addEventListener('pointerup', endPointer);
canvasEl.addEventListener('pointercancel', endPointer);

export function isPointerActive() { return pointerActive; }
export function tryCut(a, b) {
  const tol = INPUT.cutTolerancePx * worldUnitsPerPixel();
  for (const r of S.ropes) {
    if (!r.alive) continue;
    for (let i = 0; i < r.points.length - 1; i++) {
      const p = r.points[i], q = r.points[i+1];
      const hit = segIntersect(a, b, p, q) || segDist(b, p, q) < tol || segDist(a, p, q) < tol;
      if (hit) {
        const cx = (p.x+q.x)/2, cy = (p.y+q.y)/2;
        r.cut(i); S.game.acts++;   // hamle sayaci (Kusursuz rozeti)
        fx.cutBurst(cx, cy);
        buzz(30); sfx.cut();
        return;   // bir kaydırmada kare başına tek kesim
      }
    }
  }
}

