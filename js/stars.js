import * as THREE from 'three';
import { S } from './state.js';
import { scene, fx, makeHaloTexture } from './scene.js';
import { sfx, buzz } from './audio.js';
import { uiToast } from './ui.js';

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
export function buildStars() {
  for (const s of S.stars) scene.remove(s.group);
  S.stars.length = 0;
  S.STAR_POS.forEach(([x, y], i) => {
    const group = new THREE.Group();
    const mesh = new THREE.Mesh(starGeo, starMat); group.add(mesh);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xffd54a, transparent:true, opacity:0.35, blending:THREE.AdditiveBlending, depthWrite:false }));
    halo.scale.set(1.5, 1.5, 1); group.add(halo);
    group.position.set(x, y, 0); scene.add(group);
    S.stars.push({ group, mesh, halo, x, y, taken: false, anim: 0, phase: i * 1.3 });
  });
  document.querySelectorAll('#stars span').forEach(el => el.classList.remove('on'));
}
export function collectStar(s, idx) {
  s.taken = true; s.anim = 1;
  fx.starBurst(s.x, s.y);
  buzz(20); sfx.star(S.stars.filter(s => s.taken).length - 1);
  document.querySelectorAll('#stars span')[idx].classList.add('on');
  uiToast('STAR COLLECTED!');
}
export function updateStars(t, dt) {
  S.stars.forEach(s => {
    if (s.taken) {   // toplanınca büyüyüp solar
      if (s.anim > 0) { s.anim -= dt * 4; const k = Math.max(0, s.anim);
        s.group.scale.setScalar(1 + (1-k) * 1.2); s.halo.material.opacity = k * 0.6;
        s.mesh.visible = k > 0.5; if (k <= 0) s.group.visible = false; }
      return;
    }
    s.group.rotation.y = t * 1.5 + s.phase;
    s.group.position.y = s.y + Math.sin(t * 2 + s.phase) * 0.08;
    s.halo.material.opacity = 0.3 + Math.sin(t * 3 + s.phase) * 0.12;
  });
}


