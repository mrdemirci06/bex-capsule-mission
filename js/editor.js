// ---------- SEVİYE EDİTÖRÜ ----------
// Kendi bölümünü kur: araç seç → ekrana dokun (yerleştir), var olanı sürükle (taşı), çöp aracıyla sil.
// "Test" oyunu başlatır, "Edit" düzenlemeye döner, "Save" tarayıcıya kaydeder (localStorage).
// Fizik düzenleme sırasında durur: S.game.state === 'edit' iken main.js adım atmaz.
import { WORLD_W, WORLD_H } from './config.js';
import { S } from './state.js';
import { setEditorHook } from './input.js';
import { sfx, buzz } from './audio.js';

const KEY = 'capsule.mylevel.v1';
export function savedLevel() {
  try { const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}
function starter() {
  return { name: 'My level', hint: 'My own puzzle', par: 1,
    hooks: [[4.5, 13.0]], capsule: [4.5, 10.2], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[4.5, 8.4], [4.5, 6.4], [4.5, 4.4]], goal: [4.5, 2.6], items: [], custom: true };
}
// Araç listesi: etiket, tek dokunuşla ne eklenir. Ikon css/ui.css'te .ic-t-<id> (icon alani artik kullanilmiyor)
const TOOLS = [
  { id: 'move',    icon: '✥',  label: 'Move' },
  { id: 'hook',    icon: '⊙',  label: 'Hook' },
  { id: 'capsule', icon: '⬮',  label: 'Capsule' },
  { id: 'goal',    icon: '🤖', label: 'Bex' },
  { id: 'star',    icon: '★',  label: 'Star' },
  { id: 'balloon', icon: '◯',  label: 'Balloon' },
  { id: 'jet',     icon: '➤',  label: 'Jet' },
  { id: 'magnet',  icon: '◎',  label: 'Magnet' },
  { id: 'grab',    icon: '◌',  label: 'Grab' },
  { id: 'hold',    icon: '⏲',  label: 'Timed pad' },
  { id: 'planet',  icon: '🪐', label: 'Planet' },
  { id: 'portal',  icon: '⊚',  label: 'Portal' },
  { id: 'spike',   icon: '✸',  label: 'Spike' },
  { id: 'laser',   icon: '▤',  label: 'Laser' },
  { id: 'sweep',   icon: '⟳',  label: 'Sweep' },
  { id: 'drone',   icon: '⏣',  label: 'Thief' },
  { id: 'meteor',  icon: '☄',  label: 'Meteor' },
  { id: 'wind',    icon: '≋',  label: 'Wind' },
  { id: 'erase',   icon: '⌫',  label: 'Erase' },
];
const clampX = x => Math.max(0.5, Math.min(WORLD_W - 0.5, x));
const clampY = y => Math.max(0.9, Math.min(WORLD_H - 0.6, y));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

let api = null;          // main.js'in verdiği kancalar: { rebuild, test, stop }
let lv = null, tool = 'move', drag = null, portalA = null, testing = false, lastBuild = 0;
const el = {};

export function initEditor(hooks) {
  api = hooks;
  el.root = document.getElementById('editor');
  el.tools = document.getElementById('edTools');
  el.hint = document.getElementById('edHint');
  el.play = document.getElementById('edPlay');
  TOOLS.forEach(t => {
    const b = document.createElement('button');
    b.className = 'edTool' + (t.id === tool ? ' on' : ''); b.dataset.id = t.id;
    b.innerHTML = `<b><i class="ic ic-t-${t.id}" aria-hidden="true"></i></b><small>${t.label}</small>`;   // SVG ikon: css/ui.css · .ic-t-*
    b.addEventListener('click', () => { setTool(t.id); });   // tik sesi main.js'teki ortak dugme dinleyicisinden gelir
    el.tools.appendChild(b);
  });
  el.play.addEventListener('click', () => (testing ? backToEdit() : playTest()));
  document.getElementById('edSave').addEventListener('click', save);
  document.getElementById('edClear').addEventListener('click', () => { lv = starter(); portalA = null; rebuild(); say('Cleared'); });
  document.getElementById('edClose').addEventListener('click', close);
  setEditorHook({ down: onDown, move: onMove, up: onUp });
}
function setTool(id) {
  tool = id; portalA = null;
  el.tools.querySelectorAll('.edTool').forEach(b => b.classList.toggle('on', b.dataset.id === id));
  say(id === 'move' ? 'Drag anything to move it' : id === 'erase' ? 'Tap an object to remove it'
    : id === 'portal' ? 'Tap twice: entry, then exit' : `Tap to place a ${TOOLS.find(t => t.id === id).label.toLowerCase()}`);
}
let sayTimer = 0;
function say(text) { el.hint.textContent = text; clearTimeout(sayTimer); sayTimer = setTimeout(() => { el.hint.textContent = 'Tap to place · drag to move'; }, 2600); }

export function openEditor() {
  lv = savedLevel() || starter();
  testing = false; portalA = null; setTool('move');
  S.editing = true; document.body.classList.add('editing');   // css: editorde oyunun dock'u gizlenir
  el.root.classList.add('show'); el.play.innerHTML = PLAY_LBL;
  rebuild();
}
function close() { S.editing = false; document.body.classList.remove('editing'); el.root.classList.remove('show'); api.stop(); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(lv)); say('Saved to this device'); buzz(20); sfx.attach(); }
  catch (e) { say('Could not save'); }
}
function playTest() {
  const why = validate();
  if (why) { say(why); buzz(60); return; }
  testing = true; el.play.innerHTML = EDIT_LBL; el.root.classList.add('testing');
  api.test(lv);
}
// SVG ikonlu dugme yazilari (css/ui.css · .ic)
const PLAY_LBL = '<i class="ic ic-play" aria-hidden="true"></i> Test', EDIT_LBL = '<i class="ic ic-pencil" aria-hidden="true"></i> Edit';
function backToEdit() { testing = false; el.play.innerHTML = PLAY_LBL; el.root.classList.remove('testing'); rebuild(); }
function validate() {
  if (!lv.hooks.length) return 'Add at least one hook';
  if (!lv.ropes.length) return 'The capsule needs a rope';
  if (dist(lv.capsule[0], lv.capsule[1], lv.goal[0], lv.goal[1]) < 1.5) return 'Bex is too close to the capsule';
  return null;
}
function rebuild(now = true) {
  if (!now && performance.now() - lastBuild < 60) return;   // sürüklerken saniyede ~16 kez yeter
  lastBuild = performance.now();
  api.rebuild(lv);
}
// İpin boyu kanca ile kapsül arasındaki mesafeye göre yenilenir
function refreshRopes() {
  lv.ropes = lv.hooks.map((h, i) => ({ hook: i, len: +Math.max(1.0, dist(h[0], h[1], lv.capsule[0], lv.capsule[1]) * 1.02).toFixed(2) }));
}
// Dokunulan yerdeki nesneyi bul (sürükleme ve silme için)
function pick(w) {
  const R = 0.75;
  let best = null, bd = R;
  const test = (x, y, ref) => { const d = dist(w.x, w.y, x, y); if (d < bd) { bd = d; best = ref; } };
  test(lv.capsule[0], lv.capsule[1], { kind: 'capsule' });
  test(lv.goal[0], lv.goal[1], { kind: 'goal' });
  lv.hooks.forEach((h, i) => test(h[0], h[1], { kind: 'hook', i }));
  lv.stars.forEach((s, i) => test(s[0], s[1], { kind: 'star', i }));
  lv.items.forEach((it, i) => {
    if (it.pos) test(it.pos[0], it.pos[1], { kind: 'item', i });
    else if (it.pivot) test(it.pivot[0], it.pivot[1], { kind: 'item', i, end: 'pivot' });
    else if (it.type === 'portal') { test(it.a[0], it.a[1], { kind: 'item', i, end: 'a' }); test(it.b[0], it.b[1], { kind: 'item', i, end: 'b' }); }
    else if (it.type === 'laser') test((it.a[0] + it.b[0]) / 2, it.a[1], { kind: 'item', i, end: 'laser' });
    else if (it.type === 'drone') test((it.a[0] + it.b[0]) / 2, it.a[1], { kind: 'item', i, end: 'drone' });
    else if (it.type === 'wind') test(WORLD_W / 2, it.y, { kind: 'item', i, end: 'wind' });
    else if (it.type === 'meteor') test(WORLD_W / 2, (it.a[1] + it.b[1]) / 2, { kind: 'item', i, end: 'meteor' });
  });
  return best;
}
function moveTo(ref, w) {
  const x = clampX(w.x), y = clampY(w.y);
  if (ref.kind === 'capsule') { lv.capsule = [+x.toFixed(2), +y.toFixed(2)]; refreshRopes(); }
  else if (ref.kind === 'goal') lv.goal = [+x.toFixed(2), +y.toFixed(2)];
  else if (ref.kind === 'hook') { lv.hooks[ref.i] = [+x.toFixed(2), +y.toFixed(2)]; refreshRopes(); }
  else if (ref.kind === 'star') lv.stars[ref.i] = [+x.toFixed(2), +y.toFixed(2)];
  else {
    const it = lv.items[ref.i];
    if (it.pos) it.pos = [+x.toFixed(2), +y.toFixed(2)];
    else if (ref.end === 'pivot') it.pivot = [+x.toFixed(2), +y.toFixed(2)];
    else if (ref.end === 'a' || ref.end === 'b') it[ref.end] = [+x.toFixed(2), +y.toFixed(2)];
    else if (ref.end === 'laser') { it.a = [0.9, +y.toFixed(2)]; it.b = [WORLD_W - 0.9, +y.toFixed(2)]; }
    else if (ref.end === 'wind') it.y = +y.toFixed(2);
    else if (ref.end === 'meteor') { const dy = y - (it.a[1] + it.b[1]) / 2; it.a = [it.a[0], +(it.a[1] + dy).toFixed(2)]; it.b = [it.b[0], +(it.b[1] + dy).toFixed(2)]; }
    else if (ref.end === 'drone') { const half = (it.b[0] - it.a[0]) / 2; it.a = [+(x - half).toFixed(2), +y.toFixed(2)]; it.b = [+(x + half).toFixed(2), +y.toFixed(2)]; }
  }
}
function erase(ref) {
  if (ref.kind === 'hook') { lv.hooks.splice(ref.i, 1); refreshRopes(); }
  else if (ref.kind === 'star') lv.stars.splice(ref.i, 1);
  else if (ref.kind === 'item') lv.items.splice(ref.i, 1);
  else { say('The capsule and Bex stay'); return false; }
  return true;
}
function place(w) {
  const x = +clampX(w.x).toFixed(2), y = +clampY(w.y).toFixed(2);
  switch (tool) {
    case 'hook': if (lv.hooks.length >= 4) return say('Four hooks is the limit');
      lv.hooks.push([x, y]); refreshRopes(); break;
    case 'capsule': lv.capsule = [x, y]; refreshRopes(); break;
    case 'goal': lv.goal = [x, y]; break;
    case 'star': if (lv.stars.length >= 3) lv.stars.shift(); lv.stars.push([x, y]); break;
    case 'balloon': lv.items.push({ type: 'balloon', pos: [x, y] }); break;
    case 'jet': lv.items.push({ type: 'jet', pos: [x, y], dir: [x < WORLD_W / 2 ? 1 : -1, 0.3] }); break;
    case 'magnet': lv.items.push({ type: 'magnet', pos: [x, y] }); break;
    case 'grab': lv.items.push({ type: 'grab', pos: [x, y] }); break;
    case 'hold': lv.items.push({ type: 'magnet', pos: [x, y], hold: 4 }); break;
    case 'planet': lv.items.push({ type: 'planet', pos: [x, y] }); break;
    case 'spike': lv.items.push({ type: 'spike', pos: [x, y] }); break;
    case 'sweep': lv.items.push({ type: 'laser', pivot: [x, y], len: 3.5, spin: 60 }); break;
    case 'laser': lv.items.push({ type: 'laser', a: [0.9, y], b: [WORLD_W - 0.9, y], on: 1.2, off: 1.4 }); break;
    case 'wind': lv.items.push({ type: 'wind', y, speed: x < WORLD_W / 2 ? 2 : -2 }); break;
    case 'meteor': lv.items.push({ type: 'meteor', a: [-1, y], b: [WORLD_W + 1, y], every: 3 }); break;
    case 'drone': lv.items.push({ type: 'drone', a: [+Math.max(0.7, x - 2).toFixed(2), y], b: [+Math.min(WORLD_W - 0.7, x + 2).toFixed(2), y] }); break;
    case 'portal':
      if (!portalA) { portalA = [x, y]; say('Now tap the exit'); return; }
      lv.items.push({ type: 'portal', a: portalA, b: [x, y] }); portalA = null; break;
    default: return;
  }
  buzz(12); sfx.tap();
}
// ---- girdi (input.js düzenleme modunda bunları çağırır) ----
function onDown(w) { if (testing) return; drag = tool === 'move' ? pick(w) : null; }   // sürükleme yalnız Move aracında
function onMove(w) { if (testing || !drag) return; moveTo(drag, w); rebuild(false); }
function onUp(w) {
  if (testing) return;
  if (drag) { moveTo(drag, w); drag = null; rebuild(); return; }
  if (tool === 'erase') { const ref = pick(w); if (ref && erase(ref)) { buzz(20); sfx.pop(); rebuild(); } return; }
  if (tool === 'move') return;
  place(w); rebuild();
}
export function isTesting() { return testing; }
