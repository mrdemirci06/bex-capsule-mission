import * as THREE from 'three';
import { WORLD_W, WORLD_H, GRAVITY, FIXED_DT, COLORS, ROPE } from './config.js';
import { S } from './state.js';

// ---------- RENDERER ----------
export const renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

// ---------- SAHNE & KAMERA ----------
export const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(COLORS.bgBot, 0.012);
export const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);

// Ekran boyutuna göre dünyanın tamamı görünsün (dikey öncelik, yatayda letterbox)
export function fitCamera() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const distH = (WORLD_H/2) / Math.tan(vFov/2);
  const distW = (WORLD_W/2) / (Math.tan(vFov/2) * camera.aspect);
  camera.position.set(WORLD_W/2, WORLD_H/2, Math.max(distH, distW) * 1.02);
  camera.lookAt(WORLD_W/2, WORLD_H/2, 0);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', fitCamera);
window.addEventListener('orientationchange', () => setTimeout(fitCamera, 250));
if (window.visualViewport) window.visualViewport.addEventListener('resize', fitCamera);
// iOS/Android: yakınlaştırma jesti, uzun basma menüsü ve çift dokunma zoom'unu engelle
document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
document.addEventListener('contextmenu', e => e.preventDefault());
let lastTouchEnd = 0;
document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTouchEnd < 300) e.preventDefault(); lastTouchEnd = n; }, { passive: false });
fitCamera();

// ---------- ARKA PLAN: gradyan + yıldız tozu ----------
{
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'), grd = g.createLinearGradient(0,0,0,256);
  grd.addColorStop(0, '#1a0f3d'); grd.addColorStop(0.6, '#0d1440'); grd.addColorStop(1, '#0b1030');
  g.fillStyle = grd; g.fillRect(0,0,4,256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  scene.background = tex;
}
export const starLayers = [];
for (let layer = 0; layer < 3; layer++) {
  const n = 220, pos = new Float32Array(n*3);
  for (let i = 0; i < n; i++) {
    pos[i*3]   = (Math.random()-0.5) * WORLD_W * 4 + WORLD_W/2;
    pos[i*3+1] = (Math.random()-0.5) * WORLD_H * 3 + WORLD_H/2;
    pos[i*3+2] = -8 - layer*10 - Math.random()*4;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  const mat = new THREE.PointsMaterial({ color:[0xffffff,0x9fd8ff,0xffc6f2][layer], size:0.06+layer*0.05,
    transparent:true, opacity:0.85-layer*0.2, sizeAttenuation:true });
  const pts = new THREE.Points(geo, mat); scene.add(pts); starLayers.push(pts);
}

// ---------- IŞIKLAR ----------
scene.add(new THREE.AmbientLight(0x6a7dff, 0.35));
const key = new THREE.DirectionalLight(COLORS.key, 1.6); key.position.set(-4, 12, 10); scene.add(key);
const fill = new THREE.DirectionalLight(COLORS.fill, 0.7); fill.position.set(8, 2, 6); scene.add(fill);
const rim = new THREE.DirectionalLight(0xff4fa3, 0.6); rim.position.set(0, -6, -4); scene.add(rim);

// ---------- KAPSÜL: cam kabuk + nabız gibi atan enerji çekirdeği + yörünge kıvılcımları ----------
export const capsule = new THREE.Group();
export const capFx = {};
{
  // Dış cam kabuk (yarı saydam, turkuaz kenar parlaması)
  const shell = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.38, 0.5, 8, 32),
    new THREE.MeshPhysicalMaterial({ color:0xd6f4ff, transparent:true, opacity:0.22, metalness:0.05, roughness:0.05,
      clearcoat:1, clearcoatRoughness:0.03, emissive:0x4fb8ff, emissiveIntensity:0.35, depthWrite:false, side:THREE.DoubleSide }));
  capsule.add(shell);
  // İç enerji çekirdeği (magenta → beyaz, nabız gibi atar)
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 24),
    new THREE.MeshStandardMaterial({ color:0xff5fa8, emissive:0xff2e8a, emissiveIntensity:2.2, metalness:0, roughness:0.4 }));
  capsule.add(core); capFx.core = core;
  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xff9ad0, transparent:true, opacity:0.9, blending:THREE.AdditiveBlending, depthWrite:false }));
  coreGlow.scale.set(1.1, 1.1, 1); capsule.add(coreGlow); capFx.coreGlow = coreGlow;
  // Metal uç kapakları
  const capMat = new THREE.MeshStandardMaterial({ color:0xd8e6ff, metalness:0.9, roughness:0.25, emissive:0x223366, emissiveIntensity:0.3 });
  for (const sy of [1, -1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.14, 24), capMat); cap.position.y = sy * 0.52; if (sy < 0) cap.rotation.x = Math.PI; capsule.add(cap); }
  // Ekvator halkası
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.035, 12, 48),
    new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xff8ac8, emissiveIntensity:1.0, metalness:0.7, roughness:0.2 }));
  band.rotation.x = Math.PI/2; capsule.add(band);
  // Yörüngede dönen iki kıvılcım
  capFx.orbit = new THREE.Group(); capsule.add(capFx.orbit);
  for (let i = 0; i < 2; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color: i ? 0x9fd8ff : 0xffb3e0, transparent:true, opacity:0.95, blending:THREE.AdditiveBlending, depthWrite:false }));
    sp.scale.set(0.42, 0.42, 1); capFx.orbit.add(sp);
  }
  capFx.orbit.rotation.x = 0.9;
  // Kapsülün taşıdığı ışık (etrafını aydınlatır)
  const glow = new THREE.PointLight(0xff5fa8, 7, 6, 2); capsule.add(glow); capFx.light = glow;
  // Yumuşak hale
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xff7ec2,
    transparent:true, opacity:0.5, blending:THREE.AdditiveBlending, depthWrite:false }));
  halo.scale.set(2.4, 2.4, 1); capsule.add(halo); capFx.halo = halo;
}
// Işık izi: son konumlara yerleştirilen, küçülüp solan halelerden oluşan kuyruk
const TRAIL_N = 14; capFx.trail = []; capFx.trailPos = [];
for (let i = 0; i < TRAIL_N; i++) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xff7ec2, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
  sp.position.z = -0.2; scene.add(sp); capFx.trail.push(sp);
}
export function updateCapsuleFx(t, dt) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 5.5);
  capFx.core.material.emissiveIntensity = 1.6 + pulse * 2.2;
  capFx.core.material.color.setHSL(0.92, 1, 0.55 + pulse * 0.3);
  capFx.core.scale.setScalar(0.92 + pulse * 0.18); capFx.coreGlow.scale.setScalar(1.0 + pulse * 0.5); capFx.coreGlow.material.opacity = 0.6 + pulse * 0.4;
  capFx.light.intensity = 5 + pulse * 5;
  capFx.halo.material.opacity = 0.38 + pulse * 0.25; capFx.halo.scale.setScalar(2.2 + pulse * 0.5);
  capFx.orbit.rotation.y = t * 4.2; capFx.orbit.rotation.z = Math.sin(t * 0.9) * 0.6;
  capFx.orbit.children.forEach((sp, i) => { const a = i * Math.PI; sp.position.set(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62); });
  // İz: hız arttıkça uzar ve parlar
  const speed = Math.hypot(S.capsulePt.x - S.capsulePt.px, S.capsulePt.y - S.capsulePt.py) / FIXED_DT;
  capFx.trailPos.unshift({ x: capsule.position.x, y: capsule.position.y }); if (capFx.trailPos.length > TRAIL_N * 2) capFx.trailPos.pop();
  const vis = capsule.visible ? Math.min(1, speed / 9) : 0;
  capFx.trail.forEach((sp, i) => {
    const p = capFx.trailPos[i * 2]; if (!p) { sp.material.opacity = 0; return; }
    const k = 1 - i / TRAIL_N;
    sp.position.x = p.x; sp.position.y = p.y; sp.scale.setScalar(0.25 + k * 0.9);
    sp.material.opacity = vis * k * 0.55;
  });
}
scene.add(capsule);
export function makeHaloTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grd = g.createRadialGradient(64,64,0,64,64,64);
  grd.addColorStop(0,'rgba(255,255,255,1)'); grd.addColorStop(0.35,'rgba(255,220,120,0.5)'); grd.addColorStop(1,'rgba(255,200,80,0)');
  g.fillStyle = grd; g.fillRect(0,0,128,128);
  return new THREE.CanvasTexture(c);
}

// Zemin referansı: alt kenarda ince neon çizgi (sahne sınırı hissi)
{
  const line = new THREE.Mesh(new THREE.BoxGeometry(WORLD_W, 0.04, 0.04),
    new THREE.MeshBasicMaterial({ color:0x39e6ff }));
  line.position.set(WORLD_W/2, 0.3, 0); scene.add(line);
}

// ---------- KANCALAR ----------
export const hookMeshes = [];
export function buildHooks() {
  for (const h of hookMeshes) scene.remove(h);
  hookMeshes.length = 0;
  S.LEVEL.hooks.forEach(([x, y]) => {
    const hook = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 12, 32),
      new THREE.MeshStandardMaterial({ color:COLORS.hook, emissive:COLORS.hook, emissiveIntensity:0.5, metalness:0.7, roughness:0.3 }));
    hook.add(ring);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xffffff, emissiveIntensity:1.5 }));
    hook.add(core);
    hook.position.set(x, y, 0); scene.add(hook); hook.userData.ring = ring; hookMeshes.push(hook);
  });
}

// ---------- ROKO (hedef robot) ----------
export function applyLevelGoal() { S.GOAL.x = S.LEVEL.goal[0]; S.GOAL.y = S.LEVEL.goal[1]; roko.position.set(S.GOAL.x, S.GOAL.y - 0.9, 0); }
export const roko = new THREE.Group();
export const rokoParts = {};
{
  const bodyMat = new THREE.MeshStandardMaterial({ color:0x7c5cff, metalness:0.45, roughness:0.35, emissive:0x2a1a80, emissiveIntensity:0.35 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.66, 0.42, 8, 24), bodyMat); body.position.y = 0.25; roko.add(body);
  // Ağız / kargo bölmesi: parlayan turkuaz halka (hedef bölge — kapsül buraya girer)
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 12, 40),
    new THREE.MeshStandardMaterial({ color:0x39e6ff, emissive:0x39e6ff, emissiveIntensity:1.4, metalness:0.5, roughness:0.2 }));
  mouth.position.set(0, 0.9, 0.35); mouth.rotation.x = -0.35; roko.add(mouth); rokoParts.mouth = mouth;
  const mouthGlow = new THREE.Mesh(new THREE.CircleGeometry(0.46, 32),
    new THREE.MeshBasicMaterial({ color:0x0a2a40, transparent:true, opacity:0.9 }));
  mouthGlow.position.set(0, 0.9, 0.33); mouthGlow.rotation.x = -0.35; roko.add(mouthGlow);
  // ---- YÜZ ----
  // Gözler: büyük, parlak, kapsülü izler; üstlerinde ifade veren kaşlar
  const eyeW = new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xffffff, emissiveIntensity:0.9 });
  const pupilM = new THREE.MeshStandardMaterial({ color:0x101030 });
  const shineM = new THREE.MeshBasicMaterial({ color:0xffffff });
  rokoParts.eyes = []; rokoParts.brows = [];
  for (const sx of [-0.27, 0.27]) {
    const eye = new THREE.Group();
    eye.add(new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 20), eyeW));
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 16), pupilM); pupil.position.z = 0.13; eye.add(pupil);
    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 10), shineM);   // gözdeki ışık noktası (sevimlilik)
    shine.position.set(0.05, 0.06, 0.2); eye.add(shine);
    eye.position.set(sx, 0.08, 0.56); roko.add(eye); rokoParts.eyes.push({ eye, pupil });
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05),
      new THREE.MeshStandardMaterial({ color:0xb9a8ff, emissive:0x5a4ac0, emissiveIntensity:0.5 }));
    brow.position.set(sx, 0.36, 0.6); roko.add(brow);
    rokoParts.brows.push({ brow, sign: Math.sign(sx), baseY: 0.36 });
  }
  // Ağız çizgisi: "U" olarak kurulur; scale.y ile gülümseme ↔ düz ↔ üzgün arasında döner
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color:0xfff1d6, emissive:0xffd54a, emissiveIntensity:0.5, side:THREE.DoubleSide }));
  smile.position.set(0, -0.04, 0.6); smile.rotation.z = Math.PI; roko.add(smile); rokoParts.smile = smile;
  // Yanaklar: pembe hale (mutluyken parlar)
  rokoParts.cheeks = [];
  for (const sx of [-0.46, 0.46]) {
    const ch = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xff4fa3, transparent:true, opacity:0.25, blending:THREE.AdditiveBlending, depthWrite:false }));
    ch.scale.set(0.45, 0.45, 1); ch.position.set(sx, -0.02, 0.5); roko.add(ch); rokoParts.cheeks.push(ch);
  }
  // Anten (kendi grubunda: üzgünken öne düşer)
  const antenna = new THREE.Group(); antenna.position.set(0, 1.05, 0); roko.add(antenna); rokoParts.antenna = antenna;
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5), bodyMat); ant.position.y = 0.25; antenna.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16),
    new THREE.MeshStandardMaterial({ color:0xffd54a, emissive:0xffd54a, emissiveIntensity:1.5 })); bulb.position.y = 0.53; antenna.add(bulb); rokoParts.bulb = bulb;
  // Küçük platform
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.15, 0.18, 32),
    new THREE.MeshStandardMaterial({ color:0x1e2a6a, metalness:0.6, roughness:0.4, emissive:0x10184a, emissiveIntensity:0.4 }));
  pad.position.y = -0.55; roko.add(pad);
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.03, 8, 48), new THREE.MeshBasicMaterial({ color:0x39e6ff }));
  padRing.rotation.x = Math.PI/2; padRing.position.y = -0.46; roko.add(padRing);
  roko.position.set(S.GOAL.x, S.GOAL.y - 0.9, 0);
  roko.rotation.y = 0.15;
  scene.add(roko);
}



// ---------- İP GÖRSELİ ----------
export const ropeMat = new THREE.MeshStandardMaterial({ color:COLORS.rope, emissive:COLORS.rope, emissiveIntensity:0.45,
  metalness:0.2, roughness:0.5 });
const _c1 = new THREE.Color(COLORS.rope), _c2 = new THREE.Color(COLORS.ropeTense), _tmp = new THREE.Color();
export function buildTube(pts, radius) {
  if (pts.length < 2) return new THREE.BufferGeometry();
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x, p.y, 0)), false, 'catmullrom', 0.3);
  return new THREE.TubeGeometry(curve, pts.length * 3, radius, 8, false);
}
export function updateRopeMesh(rope, mesh) {
  const radius = ROPE.radius * (1 + rope.tension * 0.8);
  mesh.position.x = (rope.tension > 0.5 && !S.perf.low) ? (Math.random()-0.5) * 0.03 * rope.tension : 0;   // gerginken titrer
  mesh.geometry.dispose();
  if (rope.alive) mesh.geometry = buildTube(rope.points, radius);
  else {   // iki parça: kancada kalan + kapsülden sarkan → tek geometride birleştir
    const a = buildTube(rope.points.slice(0, rope.cutIndex+1), radius);
    const b = buildTube(rope.points.slice(rope.cutIndex+1), radius);
    mesh.geometry = mergeGeoms([a, b]);
  }
  _tmp.copy(_c1).lerp(_c2, rope.tension);
  mesh.material.color.copy(_tmp); mesh.material.emissive.copy(_tmp);
  mesh.material.emissiveIntensity = 0.45 + rope.tension * 0.9;
  mesh.material.opacity = rope.fade;
}
export function mergeGeoms(list) {
  list = list.filter(g => g.attributes.position);
  if (list.length === 1) return list[0];
  const pos = [], nor = [], idx = []; let off = 0;
  for (const g of list) {
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    for (const i of g.index.array) idx.push(i + off);
    off += g.attributes.position.count; g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx); return g;
}

// ---------- EFEKTLER: kaydırma izi + kesim kıvılcımı ----------
export const swipe = (() => {
  const max = 16; const pts = [];
  const mat = new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:0.85, blending:THREE.AdditiveBlending, depthWrite:false });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.position.z = 0.4; scene.add(mesh);
  let life = 0;
  return {
    begin(p) { pts.length = 0; pts.push({x:p.x,y:p.y}); life = 1; },
    push(p) { pts.push({x:p.x,y:p.y}); if (pts.length > max) pts.shift(); life = 1; },
    end() { life = 0.5; },
    update(dt, pointerActive) {
      if (!pointerActive) { life -= dt * 3; if (pts.length) pts.shift(); }
      mesh.geometry.dispose();
      mesh.geometry = pts.length > 1 ? buildTube(pts, 0.06) : new THREE.BufferGeometry();
      mat.opacity = Math.max(0, Math.min(0.85, life));
    }
  };
})();

export const fx = (() => {
  const N = 120; const pos = new Float32Array(N*3), col = new Float32Array(N*3), vel = [];
  for (let i = 0; i < N; i++) { vel.push({x:0,y:0,l:0}); col[i*3]=col[i*3+1]=col[i*3+2]=1; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos,3)); geo.setAttribute('color', new THREE.BufferAttribute(col,3));
  const mat = new THREE.PointsMaterial({ vertexColors:true, size:0.16, transparent:true, opacity:1, blending:THREE.AdditiveBlending, depthWrite:false, map: makeHaloTexture() });
  const PALETTE = [0xffd54a, 0x39e6ff, 0xff4fa3, 0x8a7cff, 0xffffff].map(c => new THREE.Color(c));
  const pts = new THREE.Points(geo, mat); pts.position.z = 0.3; scene.add(pts);
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xffffff, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
  flash.position.z = 0.35; scene.add(flash); let flashLife = 0;
  let cursor = 0;
  return {
    cutBurst(x, y) {
      for (let k = 0; k < 14; k++) {
        const i = cursor++ % N, a = Math.random()*Math.PI*2, s = 3 + Math.random()*6;
        pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = 0;
        col[i*3] = 1; col[i*3+1] = 0.95; col[i*3+2] = 0.7;
        vel[i] = { x: Math.cos(a)*s, y: Math.sin(a)*s, l: 0.35 + Math.random()*0.3 };
      }
      geo.attributes.color.needsUpdate = true;
      flash.position.x = x; flash.position.y = y; flash.scale.set(1.6,1.6,1); flashLife = 1; flash.material.color.set(0xffffff);
    },
    starBurst(x, y) {  // yıldız toplama: sarı halka gibi dağılan kıvılcımlar
      for (let k = 0; k < 18; k++) {
        const i = cursor++ % N, a = k / 18 * Math.PI * 2, s = 4 + Math.random()*2;
        pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = 0;
        col[i*3] = 1; col[i*3+1] = 0.84; col[i*3+2] = 0.3;
        vel[i] = { x: Math.cos(a)*s, y: Math.sin(a)*s, l: 0.4 + Math.random()*0.2 };
      }
      geo.attributes.color.needsUpdate = true;
      flash.position.x = x; flash.position.y = y; flash.scale.set(2.2,2.2,1); flashLife = 1; flash.material.color.set(0xffd54a);
    },
    popBurst(x, y) {   // balon patlaması: turkuaz damlacıklar
      for (let k = 0; k < 16; k++) {
        const i = cursor++ % N, a = k / 16 * Math.PI * 2, s = 3 + Math.random()*3;
        pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = 0; col[i*3] = 0.6; col[i*3+1] = 0.95; col[i*3+2] = 1;
        vel[i] = { x: Math.cos(a)*s, y: Math.sin(a)*s, l: 0.3 + Math.random()*0.2 };
      }
      geo.attributes.color.needsUpdate = true;
      flash.position.x = x; flash.position.y = y; flash.scale.set(2.4,2.4,1); flashLife = 1; flash.material.color.set(0x9fe8ff);
    },
    shatter(x, y) {    // kapsül parçalanması: pembe-beyaz kırıklar
      for (let k = 0; k < 40; k++) {
        const i = cursor++ % N, a = Math.random()*Math.PI*2, s = 4 + Math.random()*8;
        pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = 0; const w = Math.random(); col[i*3] = 1; col[i*3+1] = 0.4 + w*0.6; col[i*3+2] = 0.7 + w*0.3;
        vel[i] = { x: Math.cos(a)*s, y: Math.sin(a)*s, l: 0.5 + Math.random()*0.5 };
      }
      geo.attributes.color.needsUpdate = true;
      flash.position.x = x; flash.position.y = y; flash.scale.set(3.2,3.2,1); flashLife = 1; flash.material.color.set(0xff8ac8);
    },
    confetti(x, y) {   // teslim kutlaması: renkli, yukarı fışkıran, uzun ömürlü
      for (let k = 0; k < 70; k++) {
        const i = cursor++ % N, a = Math.PI/2 + (Math.random()-0.5)*1.6, s = 5 + Math.random()*9;
        pos[i*3] = x; pos[i*3+1] = y + 0.3; pos[i*3+2] = 0;
        const c = PALETTE[k % PALETTE.length]; col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
        vel[i] = { x: Math.cos(a)*s, y: Math.sin(a)*s, l: 0.9 + Math.random()*0.8 };
      }
      geo.attributes.color.needsUpdate = true;
      flash.position.x = x; flash.position.y = y; flash.scale.set(3,3,1); flashLife = 1; flash.material.color.set(0xffffff);
    },
    update(dt) {
      for (let i = 0; i < N; i++) {
        const v = vel[i]; if (v.l <= 0) { pos[i*3+2] = -50; continue; }
        v.l -= dt; v.y += GRAVITY * dt * 0.5; pos[i*3] += v.x*dt; pos[i*3+1] += v.y*dt;
      }
      geo.attributes.position.needsUpdate = true;
      if (flashLife > 0) { flashLife -= dt * 6; flash.material.opacity = Math.max(0, flashLife); flash.scale.multiplyScalar(1.06); }
    }
  };
})();

// ---------- ROKO ANİMASYONU ----------
let moodH = 0, moodS = 0;   // yüz ifadesi karışımı: mutluluk / üzüntü (0→1 yumuşak geçer)
export function updateRoko(t, dt) {
  const baseY = S.GOAL.y - 0.9;
  const k = Math.min(1, dt * 7);   // ifade yumuşak geçsin (anında zıplamasın)
  moodH += ((S.game.state === 'win' ? 1 : 0) - moodH) * k;
  moodS += ((S.game.state === 'lose' ? 1 : 0) - moodS) * k;
  // Boşta: hafif nefes + anten ışığı yanıp söner; teslimde: zıplama
  let y = baseY + Math.sin(t * 2.2) * 0.05, sc = 1;
  if (S.game.state === 'win') { const w = Math.min(S.game.timer, 0.9); y += Math.abs(Math.sin(w * Math.PI * 3.3)) * 0.6 * (1 - w/0.9); sc = 1 + Math.sin(w*Math.PI*3.3)*0.06; }
  y -= moodS * 0.12;                       // üzgünken hafifçe çöker
  roko.position.y = y; roko.scale.set(sc, 1/sc, sc);
  rokoParts.bulb.material.emissiveIntensity = (1 + Math.sin(t * 4) * 0.6) * (1 - moodS * 0.7) + moodH * 1.5;
  rokoParts.mouth.material.emissiveIntensity = 1.2 + Math.sin(t * 3) * 0.4;
  rokoParts.antenna.rotation.z = -moodS * 0.6 + Math.sin(t * 2.6) * 0.05 * (1 - moodS);   // üzgünken anten öne düşer
  // Gözler kapsülü izler
  const dx = S.capsulePt.x - S.GOAL.x, dy = S.capsulePt.y - S.GOAL.y, d = Math.hypot(dx, dy) || 1;
  for (const { pupil } of rokoParts.eyes) { pupil.position.x = (dx/d) * 0.07; pupil.position.y = (dy/d) * 0.07 - moodS * 0.06; }
  // Göz kırpma (her ~3 sn) + mutluyken kısılan gözler
  const blink = (t % 3.1) < 0.12 ? 0.15 : 1;
  for (const { eye } of rokoParts.eyes) eye.scale.y = Math.min(blink, 1 - moodH * 0.62) * (1 - moodS * 0.2);
  // Kaşlar: mutluyken kalkar, üzgünken içe doğru düşer
  for (const { brow, sign, baseY: by } of rokoParts.brows) {
    brow.position.y = by + moodH * 0.07 - moodS * 0.04;
    brow.rotation.z = sign * (moodH * 0.22 - moodS * 0.5);
  }
  // Ağız: gülümseme (+1) ↔ düz (0) ↔ üzgün (-1)
  rokoParts.smile.scale.set((1 + moodH * 0.4) * (1 - moodS * 0.25), (1 + moodH * 0.7) * (1 - moodS * 2), 1);
  rokoParts.smile.position.y = -0.04 - moodS * 0.24;   // üzgün ağız (ters "U") gözlerin altına insin
  for (const ch of rokoParts.cheeks) ch.material.opacity = 0.25 + moodH * 0.55 - moodS * 0.15;
}

