import * as THREE from 'three';
import { S } from './state.js';
import { scene, fx, makeHaloTexture, bexLookAt } from './scene.js';
import { sfx, buzz } from './audio.js';
import { uiToast } from './ui.js';
import { worldToScreen } from './input.js';

// ---------- YILDIZLAR ----------
function makeStarGeometry() {
  const s = new THREE.Shape(); const R = 0.32, r = 0.15;
  for (let i = 0; i < 10; i++) { const a = -Math.PI/2 + i * Math.PI/5, rad = i % 2 ? r : R;
    i ? s.lineTo(Math.cos(a)*rad, Math.sin(a)*rad) : s.moveTo(Math.cos(a)*rad, Math.sin(a)*rad); }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  g.center(); return g;
}
const starGeo = makeStarGeometry();
const starMat = new THREE.MeshStandardMaterial({ color:0xffd54a, emissive:0xffb300, emissiveIntensity:0.7, metalness:0.5, roughness:0.25 });

// Isildama (14 Ara 2026): dort koseli parilti dokusu - iki ince isin + yumusak merkez
function makeGlintTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const core = g.createRadialGradient(64, 64, 0, 64, 64, 22);
  core.addColorStop(0, 'rgba(255,255,255,1)'); core.addColorStop(0.4, 'rgba(255,240,190,.7)'); core.addColorStop(1, 'rgba(255,213,74,0)');
  g.fillStyle = core; g.fillRect(0, 0, 128, 128);
  for (const [w, h] of [[128, 5], [5, 128]]) {   // yatay ve dikey isin, uclara dogru incelir
    const lg = w > h ? g.createLinearGradient(0, 0, 128, 0) : g.createLinearGradient(0, 0, 0, 128);
    lg.addColorStop(0, 'rgba(255,230,150,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,1)'); lg.addColorStop(1, 'rgba(255,230,150,0)');
    g.fillStyle = lg; g.fillRect((128 - w) / 2, (128 - h) / 2, w, h);
  }
  return new THREE.CanvasTexture(c);
}
let haloTex = null, glintTex = null;
const ringGeo = new THREE.RingGeometry(0.42, 0.5, 40);   // toplayinca disa acilan altin halka
const GLINT_EVERY = 2.6, GLINT_LEN = 0.55;              // parilti araligi ve suresi (sn)

export function buildStars() {
  for (const s of S.stars) {   // eski bolumun malzemelerini birak (her yildizin kendi malzemesi var)
    scene.remove(s.group); scene.remove(s.ring); s.mesh.material.dispose(); s.halo.material.dispose(); s.glint.material.dispose(); s.ring.material.dispose(); }
  S.stars.length = 0;
  flyGen++; document.querySelectorAll('.starFly').forEach(el => el.remove());   // yarim kalan ucuslar iptal
  if (!haloTex) { haloTex = makeHaloTexture(); glintTex = makeGlintTexture(); }
  S.STAR_POS.forEach(([x, y], i) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(starGeo, starMat.clone()); group.add(mesh);   // kendi malzemesi: parlakligi tek tek nabiz atar
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color:0xffd54a, transparent:true, opacity:0.35, blending:THREE.AdditiveBlending, depthWrite:false }));
    halo.scale.set(1.5, 1.5, 1); group.add(halo);
    const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: glintTex, color:0xfff2c0, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
    glint.position.z = 0.15; group.add(glint);
    group.position.set(x, y, 0); scene.add(group);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color:0xffd54a, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false, side:THREE.DoubleSide }));
    ring.position.set(x, y, 0.1); ring.visible = false; scene.add(ring);   // grubun disinda: grup donerken halka yan donmesin
    S.stars.push({ group, mesh, halo, glint, ring, x, y, taken: false, anim: 0, phase: i * 1.3, glintAt: i * 0.85 });
  });
  document.querySelectorAll('#stars span').forEach(el => el.classList.remove('on'));
}
export function collectStar(s, idx) {
  s.taken = true; s.anim = 1; s.ring.visible = true;
  fx.starBurst(s.x, s.y); bexLookAt(s.x, s.y);   // Bex basini yildiza cevirir, gozleri parlar
  buzz(20); sfx.star(S.stars.filter(s => s.taken).length - 1); sfx.bip();
  flyToHud(s, idx);
  uiToast('STAR COLLECTED!');
}
// Toplanan yildizdan sag ustteki sayactaki yuvaya ucan kucuk isik; yuva isik varinca dolar (Asama 2).
// Dusuk kalitede (ya da ekran disinda) ucus yok, yuva hemen dolar. Bolum yeniden kurulursa ucan isik iptal.
let flyGen = 0;
function flyToHud(s, idx) {
  const slot = document.querySelectorAll('#stars span')[idx], fill = () => slot.classList.add('on');
  const p = worldToScreen(s.x, s.y), r = slot.getBoundingClientRect();
  if (S.perf.low || !r.width || !document.body.animate) return fill();
  const el = document.createElement('i'); el.className = 'starFly'; document.body.appendChild(el);
  const tx = r.left + r.width / 2, ty = r.top + r.height / 2, gen = flyGen;
  // Kavisli yol: once biraz yukari-yana savrulur, sonra yuvaya dalar
  const mx = (p.x + tx) / 2 + (p.x < tx ? -40 : 40), my = Math.min(p.y, ty) - 60;
  const a = el.animate([
    { transform: `translate(${p.x}px, ${p.y}px) scale(1.4)`, opacity: 1 },
    { transform: `translate(${mx}px, ${my}px) scale(1)`, opacity: 1, offset: 0.45 },
    { transform: `translate(${tx}px, ${ty}px) scale(.6)`, opacity: 0.9 },
  ], { duration: 520, easing: 'cubic-bezier(.45,0,.55,1)' });
  a.onfinish = () => { el.remove(); if (gen === flyGen) fill(); };
}
export function updateStars(t, dt) {
  S.stars.forEach(s => {
    if (s.taken) {   // toplanınca: beyaz-altin parlama, donerek buyuyen parilti, disa acilan halka (~0,5 sn)
      if (s.anim > 0) { s.anim -= dt * 2; const k = Math.max(0, s.anim), u = 1 - k;
        s.group.scale.setScalar(1 + u * 1.2);
        s.mesh.scale.setScalar(u < 0.2 ? 1 + u * 2 : Math.max(0, 1.4 - (u - 0.2) * 3));   // once siser, sonra kuculur
        s.mesh.material.emissiveIntensity = 2.2 * k;
        s.halo.material.color.setRGB(1, 0.84 + 0.16 * k, 0.29 + 0.71 * k);   // beyazdan altina doner
        s.halo.material.opacity = Math.min(1, k * 1.3);
        s.glint.material.opacity = Math.min(1, k * 1.6); s.glint.scale.setScalar(1.2 + u * 2.6); s.glint.material.rotation = u * 2.4;
        s.ring.scale.setScalar(1 + u * 4.5); s.ring.material.opacity = k * 0.85;
        if (k <= 0) { s.group.visible = false; s.ring.visible = false; } }
      return;
    }
    s.group.rotation.y = t * 1.5 + s.phase;
    s.group.position.y = s.y + Math.sin(t * 2 + s.phase) * 0.08;
    // Parilti: her yildiz kendi aninda (GLINT_EVERY'de bir, GLINT_LEN surer) caklar
    const ph = (t + s.glintAt) % GLINT_EVERY, g = ph < GLINT_LEN ? Math.sin(Math.PI * ph / GLINT_LEN) : 0;
    s.glint.material.opacity = g; s.glint.scale.setScalar(0.3 + g * 1.5); s.glint.material.rotation = t * 0.9 + s.phase;
    s.mesh.material.emissiveIntensity = 0.75 + Math.sin(t * 3 + s.phase) * 0.2 + g * 0.9;
    const pulse = Math.sin(t * 3 + s.phase);
    s.halo.material.opacity = 0.32 + pulse * 0.13 + g * 0.3;
    s.halo.scale.setScalar(1.5 + pulse * 0.12 + g * 0.35);
  });
}


