import * as THREE from 'three';
import { WORLD_W, WORLD_H, GRAVITY, FIXED_DT, COLORS, ROPE } from './config.js';
import { CHAPTERS } from './levels.js';
import { S } from './state.js';
import { segDist } from './physics.js';
import { PAL, LIGHT, GLOW } from './palette.js';

// Bellek temizligi icin (bkz. disposeObject): dosyanin basinda, cunku makeHaloTexture yuklenirken cagriliyor
let haloTex = null;
const shared = new WeakSet();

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

// Alttaki kumanda cubugunun (#dock) kapladigi yukseklik (px). Dunya bunun USTUNE sigdirilir:
// Bex hep dunyanin dibinde durdugu icin cubuk onu kapatiyordu (14 Ara 2026).
function dockReserve(h) {
  const dock = document.getElementById('dock');
  const top = dock ? dock.getBoundingClientRect().top : 0;
  return top > 0 && top < h ? h - top + 4 : 92;   // olculemezse: cubuk 68 + bosluk 12 + pay
}

// Kameranin dinlenme yeri (sarsinti bunun etrafinda yapilir, main.js)
export const camBase = { x: WORLD_W/2, y: WORLD_H/2 };

// Ekran boyutuna göre dünyanın tamamı görünsün (dikey öncelik, yatayda letterbox)
export function fitCamera() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const vFov = THREE.MathUtils.degToRad(camera.fov), tan = Math.tan(vFov/2);
  const R = Math.min(dockReserve(h), h * 0.3), hv = h - R;   // dunyanin sigacagi yukseklik (px)
  const distH = (WORLD_H/2) / tan * (h / hv);
  const distW = (WORLD_W/2) / (tan * camera.aspect);
  const dist = Math.max(distH, distW) * 1.02;
  // Dunyanin ortasi, cubugun ustunde kalan alanin ortasina gelsin: kamerayi R/2 px kadar asagi kaydir
  const shift = (R / 2) * (2 * dist * tan / h);
  camBase.x = WORLD_W/2; camBase.y = WORLD_H/2 - shift;
  camera.position.set(camBase.x, camBase.y, dist);
  camera.lookAt(camBase.x, camBase.y, 0);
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

// ---------- ARKA PLAN: gradyan + yıldız tozu (evrene göre yeniden boyanır) ----------
const bgCanvas = document.createElement('canvas'); bgCanvas.width = 4; bgCanvas.height = 256;
const bgTex = new THREE.CanvasTexture(bgCanvas); bgTex.colorSpace = THREE.SRGBColorSpace;
scene.background = bgTex;
export const starLayers = [];
// Yildiz tozu (Sleek Sci-Fi, 1 Oca 2027): YUVARLAK yumusak noktalar (eskiden dokusuz = kare piksel) ve
// her yildizin kendi parlakligi (cogu sonuk, azi parlak) — duz serpistirilmis gurultu yerine derinlik.
for (let layer = 0; layer < 3; layer++) {
  const n = 220, pos = new Float32Array(n*3), col = new Float32Array(n*3);
  for (let i = 0; i < n; i++) {
    pos[i*3]   = (Math.random()-0.5) * WORLD_W * 4 + WORLD_W/2;
    pos[i*3+1] = (Math.random()-0.5) * WORLD_H * 3 + WORLD_H/2;
    pos[i*3+2] = -8 - layer*10 - Math.random()*4;
    const b = 0.35 + 0.65 * Math.pow(Math.random(), 2.2);   // parlaklik: cogunluk sonuk
    col[i*3] = col[i*3+1] = col[i*3+2] = b;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color', new THREE.BufferAttribute(col,3));
  const mat = new THREE.PointsMaterial({ color:0xffffff, size:(0.06+layer*0.05) * 2.4, map: makeHaloTexture(), vertexColors:true,
    transparent:true, opacity:0.95-layer*0.2, sizeAttenuation:true, depthWrite:false, blending:THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, mat); scene.add(pts); starLayers.push(pts);
}
// Bulutsu: gorevin renginde iki yumusak isik bulutu (uzak arka plan). Doku bir kez uretilir, rengi malzemeden gelir.
export const nebula = new THREE.Group(); scene.add(nebula);
{
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // sabit: her acilista ayni bulut
  for (let k = 0; k < 9; k++) {
    const x = 60 + rnd() * 136, y = 60 + rnd() * 136, r = 40 + rnd() * 70;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(255,255,255,${0.32 + rnd() * 0.22})`); grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  }
  // Kenarlari dairesel sondur: yoksa duzlemin duz kenari gokte cizgi gibi gorunuyordu
  const mask = g.createRadialGradient(128, 128, 30, 128, 128, 127); mask.addColorStop(0, 'rgba(0,0,0,1)'); mask.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalCompositeOperation = 'destination-in'; g.fillStyle = mask; g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  for (const [x, y, s, rot] of [[0.5, 15.5, 24, 0.4], [9.5, 3, 20, 2.1]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: tex, color: PAL.violet,
      transparent:true, opacity:0.2, blending:THREE.AdditiveBlending, depthWrite:false, fog:false }));
    m.position.set(x, y, -26); m.rotation.z = rot; nebula.add(m);
  }
}
// ---------- FIRTINA (yalnızca kaotik evren): sürüklenen moloz + uzak şimşek ----------
// Tamamen arka plan: z < 0'da durur, oynanışa karışmaz. Tehlike sanılmasın diye
// kırmızı ve parlama YOK — dikenler kırmızı uçlu, moloz sönük yeşil-gri taş.
const storm = new THREE.Group(); storm.visible = false; scene.add(storm);
const debris = [];
{
  const rockMat = new THREE.MeshStandardMaterial({ color:0x2f3b33, roughness:0.95, metalness:0.05,
    emissive:0x101a14, emissiveIntensity:0.5, transparent:true, opacity:0.55 });
  for (let i = 0; i < 11; i++) {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + Math.random() * 0.42, 0), rockMat);
    m.position.set(-4 + Math.random() * 17, -2 + Math.random() * 20, -5 - Math.random() * 5);
    m.userData = { vx: 0.32 + Math.random() * 0.5, vy: -0.12 - Math.random() * 0.16,
      sx: (Math.random() - 0.5) * 0.6, sy: (Math.random() - 0.5) * 0.6 };
    storm.add(m); debris.push(m);
  }
  // Uzak şimşek: arkada duran geniş perde, ara sıra kısa kısa parlar
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(44, 44),
    new THREE.MeshBasicMaterial({ color:0x9dff6a, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
  flash.position.set(WORLD_W/2, WORLD_H/2, -11); storm.add(flash); storm.userData.flash = flash;
}
// Şimşek dizisi: [süre, en yüksek opaklık] — parla/sön, kısa boşluk, daha güçlü parla/sön
const BOLT = [[0.06, 0.20], [0.07, 0], [0.07, 0.30], [0.20, 0]];
let boltWait = 3 + Math.random() * 5, boltStep = -1, boltT = 0;
export function updateStorm(t, dt) {
  if (!storm.visible) return;
  for (const m of debris) {   // yavaş sürüklenme + kendi ekseninde dönme, ekrandan çıkınca başa sarar
    const u = m.userData;
    m.position.x += u.vx * dt; m.position.y += u.vy * dt;
    m.rotation.x += u.sx * dt; m.rotation.y += u.sy * dt;
    if (m.position.x > 13) { m.position.x = -4; m.position.y = -2 + Math.random() * 20; }
    if (m.position.y < -3) { m.position.y = 19; m.position.x = -4 + Math.random() * 17; }
  }
  const fl = storm.userData.flash;
  if (boltStep < 0) {
    boltWait -= dt;
    if (boltWait <= 0) { boltWait = 5 + Math.random() * 7; boltStep = 0; boltT = BOLT[0][0]; }
  } else {
    boltT -= dt;
    const [dur, op] = BOLT[boltStep];
    fl.material.opacity = op * Math.max(0, boltT / dur);   // her adım kendi içinde söner
    if (boltT <= 0) { boltStep++; if (boltStep >= BOLT.length) { boltStep = -1; fl.material.opacity = 0; } else boltT = BOLT[boltStep][0]; }
  }
}

// Evren değişince gök, sis ve yıldız tozu yeniden boyanır (mesh kurulumu aynı kalır).
export function setBackdrop(ch) {
  if (setBackdrop.last === ch) return;   // aynı evrende bölüm değiştirmek bedava
  setBackdrop.last = ch;
  storm.visible = !!ch.storm;            // fırtına yalnızca kaotik evrende
  const g = bgCanvas.getContext('2d'), grd = g.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, ch.sky[0]); grd.addColorStop(0.6, ch.sky[1]); grd.addColorStop(1, ch.sky[2]);
  g.fillStyle = grd; g.fillRect(0, 0, 4, 256); bgTex.needsUpdate = true;
  scene.fog.color.setHex(ch.fog);
  starLayers.forEach((p, i) => p.material.color.setHex(ch.dust[i]));
  nebula.children.forEach(m => m.material.color.setHex(ch.neb ?? PAL.violet));
}
setBackdrop(CHAPTERS[0]);

// ---------- IŞIKLAR ----------
// Isik kurali js/palette.js · LIGHT: sol ustten ana isik, sagdan turkuaz dolgu, arkadan magenta kenar isigi
scene.add(new THREE.AmbientLight(LIGHT.ambient.color, LIGHT.ambient.intensity));
for (const L of [LIGHT.key, LIGHT.fill, LIGHT.rim]) { const d = new THREE.DirectionalLight(L.color, L.intensity); d.position.set(...L.pos); scene.add(d); }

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
// Parlama dokusu TEK kopya: eskiden her cagrida yeni doku uretiliyor ve hic silinmiyordu (14 Ara 2026).
// Paylasildigi icin disposeObject onu silmez (shared).
export function makeHaloTexture() {
  if (haloTex) return haloTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), grd = g.createRadialGradient(64,64,0,64,64,64);
  // NOTR beyaz: rengi her parlamanin kendi `color`u verir. Eskiden doku sariya boyaliydi, turkuaz/magenta
  // haleler bu yuzden bulanik-kirli gorunuyordu (Sleek Sci-Fi, 1 Oca 2027). Yumusak dusus: 0,18'de parlak govde.
  grd.addColorStop(0,'rgba(255,255,255,1)'); grd.addColorStop(0.18,'rgba(255,255,255,0.62)');
  grd.addColorStop(0.5,'rgba(255,255,255,0.16)'); grd.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0,0,128,128);
  haloTex = keepShared(new THREE.CanvasTexture(c));
  return haloTex;
}
// ---------- BELLEK TEMIZLIGI ----------
// Bolum yeniden kurulurken eski nesnelerin sekil/malzeme/dokulari ekran kartindan silinir.
// Bircok nesnenin ortak kullandigi seyler (paylasilan malzeme, parlama dokusu) keepShared ile isaretlenir, silinmez.
export function keepShared(x) { shared.add(x); return x; }
function disposeMaterial(m) {
  if (!m || shared.has(m)) return;
  for (const k in m) { const v = m[k]; if (v && v.isTexture && !shared.has(v)) v.dispose(); }   // map vb. (sayac rozeti gibi kendi dokulari)
  m.dispose();
}
export function disposeObject(obj) {
  if (!obj) return;
  if (obj.parent) obj.parent.remove(obj);
  obj.traverse(o => {
    if (o.geometry && !shared.has(o.geometry)) o.geometry.dispose();
    if (Array.isArray(o.material)) o.material.forEach(disposeMaterial); else disposeMaterial(o.material);
  });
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
  for (const h of hookMeshes) disposeObject(h);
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

// ---------- BEX (hedef robot) ----------
export function applyLevelGoal() { S.GOAL.x = S.LEVEL.goal[0]; S.GOAL.y = S.LEVEL.goal[1]; bex.position.set(S.GOAL.x, S.GOAL.y - 1.2, 0); }
export const bex = new THREE.Group();
export const bexParts = {};
{
  // ---- PALET: yipranmis altin-amber govde, koyu bronz paneller, kizil gozler (bkz. docs/bex-ref.png) ----
  const AMBER = 0xe8a930, BRONZE = 0x7d5228, DARKB = 0x2e1e10, TRACK = 0x5d3d22, LAMP = 0xffd54a, RED = 0xff2a12;
  const bodyMat  = new THREE.MeshStandardMaterial({ color:AMBER,  metalness:0.4,  roughness:0.45, emissive:0x8a5c10, emissiveIntensity:0.55 });
  const panelMat = new THREE.MeshStandardMaterial({ color:BRONZE, metalness:0.5,  roughness:0.55, emissive:0x4a3010, emissiveIntensity:0.45 });
  const darkMat  = new THREE.MeshStandardMaterial({ color:DARKB,  metalness:0.45, roughness:0.65, emissive:0x140c06, emissiveIntensity:0.4 });
  const trackMat = new THREE.MeshStandardMaterial({ color:TRACK,  metalness:0.35, roughness:0.8,  emissive:0x36210e, emissiveIntensity:0.45 });
  const boltMat  = new THREE.MeshStandardMaterial({ color:0xb8862f, metalness:0.8, roughness:0.35 });
  const lampMat  = new THREE.MeshStandardMaterial({ color:LAMP, emissive:LAMP, emissiveIntensity:1.9, metalness:0.2, roughness:0.3 });
  const rustMat  = new THREE.MeshStandardMaterial({ color:0x7a5320, roughness:0.95, metalness:0.1, emissive:0x241705, emissiveIntensity:0.3 });
  const eyeMat = () => new THREE.MeshStandardMaterial({ color:RED, emissive:RED, emissiveIntensity:2.6, transparent:true, opacity:1, depthWrite:false });
  // Kenar isigi: seklin biraz buyuk, icten gorunen kopyasi -> koyu fonda siluet ayrisir. Stil kurali: kenar isigi
  // turkuaz (palette.js); amber kenar govdeyle karisiyor, her gokte ayni ayrismiyordu (1 Oca 2027).
  const rim = (geo, sc, parent) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color:PAL.cyan, transparent:true, opacity:0.2,
      blending:THREE.AdditiveBlending, side:THREE.BackSide, depthWrite:false }));
    m.scale.setScalar(sc); parent.add(m); return m;
  };
  // Paslı leke / cizik: yuzeye yapisik ince kutucuk (isci robot dokusu, resim yok)
  let rs = 7;
  const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;   // tekrarlanabilir rastgele
  const speck = (parent, w, h, x, y, z) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), rustMat);
    s.position.set(x, y, z); s.rotation.z = (rnd() - 0.5) * 1.2; parent.add(s); return s;
  };

  // ---- PALETLER (iki tank paleti: robotun durusu bunlarin uzerinde) ----
  bexParts.wheels = [];
  for (const sx of [-1, 1]) {
    const tg = new THREE.Group(); tg.position.set(sx * 0.46, -0.48, 0); bex.add(tg);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.32, 0.56), trackMat); tg.add(belt);
    for (const sy of [-1, 1]) {   // ust ve alt makara: yandan bakinca palet ovali
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.34, 20), trackMat);
      r.rotation.x = Math.PI / 2; r.rotation.z = Math.PI / 2; r.position.set(0, sy * 0.16, 0); tg.add(r);
    }
    for (let k = 0; k < 10; k++) {   // palet dilleri (cevrede kucuk cikintilar)
      const a = k / 10 * Math.PI * 2;
      const cleat = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.06, 0.11), panelMat);
      cleat.position.set(0, Math.sin(a) * 0.18, Math.cos(a) * 0.31); cleat.rotation.x = -a; tg.add(cleat);
    }
    const hubG = new THREE.Group(); hubG.rotation.z = Math.PI / 2; tg.add(hubG);   // disli gobek (donuyor)
    hubG.add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 16), boltMat));
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.35, 0.05), boltMat);
      tooth.position.set(Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08); hubG.add(tooth);
    }
    bexParts.wheels.push(hubG);
    speck(tg, 0.07, 0.05, sx * 0.16, 0.05, 0.27); speck(tg, 0.05, 0.04, sx * 0.16, -0.1, 0.27);
  }
  // ---- GOVDE ----
  const torsoGeo = new THREE.BoxGeometry(0.56, 0.46, 0.4);
  const torso = new THREE.Mesh(torsoGeo, bodyMat); torso.position.y = -0.06; bex.add(torso);
  rim(torsoGeo, 1.1, torso);
  const belly = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.18, 0.42), panelMat); belly.position.set(0, -0.26, 0); bex.add(belly);
  const chestPanel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.04), panelMat); chestPanel.position.set(0, -0.06, 0.21); bex.add(chestPanel);
  bexParts.core = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.075, 0.03), lampMat);   // gogus isik cubugu
  bexParts.core.position.set(0, -0.06, 0.235); bex.add(bexParts.core);
  speck(torso, 0.06, 0.05, -0.2, 0.06, 0.212); speck(torso, 0.05, 0.04, 0.22, -0.08, 0.212);
  // ---- OMUZLAR + IKI EKLEMLI KOLLAR (uclarinda C kanca) ----
  bexParts.arms = [];
  for (const sx of [-1, 1]) {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 14), panelMat);
    sh.position.set(sx * 0.4, 0.06, 0.04); bex.add(sh);
    const arm = new THREE.Group(); arm.position.set(sx * 0.46, 0.04, 0.12); bex.add(arm);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.28, 0.145), bodyMat); upper.position.y = -0.15; arm.add(upper);
    const fore = new THREE.Group(); fore.position.y = -0.28; arm.add(fore);
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 12), panelMat); fore.add(elbow);
    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.22, 0.115), bodyMat); lower.position.y = -0.12; fore.add(lower);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.048, 8, 22, 4.3), panelMat);   // C biciminde kanca el
    hook.position.y = -0.3; hook.rotation.z = -sx * 1.2; fore.add(hook);
    arm.rotation.z = sx * 0.22;
    bexParts.arms.push({ arm, fore, hook, sign: sx });
  }
  // ---- KAFA (amber kutu + koyu cam ekran) ----
  const head = new THREE.Group(); head.position.y = 0.52; bex.add(head); bexParts.head = head;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.16, 14), darkMat); neck.position.y = -0.36; head.add(neck);
  const headGeo = new THREE.BoxGeometry(0.98, 0.68, 0.56);
  const skull = new THREE.Mesh(headGeo, bodyMat); head.add(skull); rim(headGeo, 1.07, skull);
  for (const sx of [-1, 1]) {   // yan kulak blogu
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.3, 0.32), panelMat); ear.position.set(sx * 0.53, 0.02, 0); head.add(ear);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 10), boltMat);
    bolt.rotation.z = Math.PI / 2; bolt.position.set(sx * 0.59, 0.02, 0); head.add(bolt);
  }
  speck(skull, 0.07, 0.05, -0.33, 0.2, 0.271); speck(skull, 0.05, 0.05, 0.36, -0.18, 0.271); speck(skull, 0.06, 0.04, 0.1, 0.26, 0.271);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.04), panelMat); frame.position.z = 0.28; head.add(frame);
  const screen = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.03),
    new THREE.MeshStandardMaterial({ color:0x1a0d0a, metalness:0.3, roughness:0.25, emissive:0x2a0603, emissiveIntensity:0.5 }));
  screen.position.z = 0.31; head.add(screen); bexParts.screen = screen;
  // ---- GOZLER: ucu de duruyor, ifadeye gore biri gorunuyor ----
  bexParts.eyes = [];
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * 0.17, 0.02, 0.335); head.add(g);
    const idle = new THREE.Group(); g.add(idle);                       // BEKLIYOR: ic ice halkalar
    const mats = [];
    const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.016, 8, 26), eyeMat()); idle.add(r1); mats.push(r1.material);
    const r2 = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.013, 8, 22), eyeMat()); idle.add(r2); mats.push(r2.material);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.022, 14), eyeMat()); dot.position.z = 0.004; idle.add(dot); mats.push(dot.material);
    const joy = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.019, 8, 20, Math.PI), eyeMat());   // MUTLU: yukari kavis
    joy.position.y = -0.01; g.add(joy);
    const sadG = new THREE.Group(); g.add(sadG);                       // UZGUN: asagi kavis + kas
    const sadArc = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.018, 8, 20, Math.PI), eyeMat());
    sadArc.rotation.z = Math.PI; sadArc.position.y = 0.015; sadG.add(sadArc);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.022, 0.012), eyeMat());
    brow.position.set(sx * 0.012, 0.085, 0); brow.rotation.z = -sx * 0.42; sadG.add(brow);
    bexParts.eyes.push({ g, idle, joy, sadG, idleMats: mats, joyMat: joy.material, sadMats: [sadArc.material, brow.material] });
  }
  bexParts.eyeLight = new THREE.PointLight(0xff3a1a, 0.9, 1.4, 2);
  bexParts.eyeLight.position.set(0, 0.02, 0.5); head.add(bexParts.eyeLight);
  // ---- TASMA: sari-siyah tehlike seritleri ----
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.14, 24), darkMat);
  collar.position.y = 0.39; head.add(collar);
  for (let k = 0; k < 10; k++) {   // egik sari seritler
    const a = k / 10 * Math.PI * 2;
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.13, 0.03), lampMat.clone());
    st.material.emissiveIntensity = 0.35; st.material.color.set(0xf0b429); st.material.emissive.set(0x8a5c00);
    st.position.set(Math.sin(a) * 0.365, 0.39, Math.cos(a) * 0.365); st.rotation.y = a; st.rotation.z = 0.3; head.add(st);
  }
  // ---- FENER YUVASI + CAM KUBBE (teslim edilen kapsulun oturdugu yer) ----
  const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.35, 0.12, 22), panelMat);
  socket.position.y = 0.50; head.add(socket);
  bexParts.beacon = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.2, 8, 18),   // kubbe icindeki amber fener
    new THREE.MeshStandardMaterial({ color:LAMP, emissive:LAMP, emissiveIntensity:0.25, transparent:true, opacity:0.55 }));
  bexParts.beacon.position.y = 0.70; head.add(bexParts.beacon);
  const glassMat = new THREE.MeshPhysicalMaterial({ color:0xd6f0ff, transparent:true, opacity:0.16, metalness:0, roughness:0.05,
    clearcoat:1, emissive:0x6fa8d0, emissiveIntensity:0.25, depthWrite:false, side:THREE.DoubleSide });
  const domeTop = new THREE.Mesh(new THREE.SphereGeometry(0.29, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), glassMat);
  domeTop.position.y = 0.74; head.add(domeTop);
  const domeWall = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.24, 24, 1, true), glassMat);
  domeWall.position.y = 0.62; head.add(domeWall);
  bexParts.domeRing = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.022, 8, 30), boltMat);
  bexParts.domeRing.rotation.x = Math.PI / 2; bexParts.domeRing.position.y = 0.55; head.add(bexParts.domeRing);
  bexParts.rays = [];   // MUTLU halinde kubbenin cevresinde kisa isinlar
  for (let k = 0; k < 8; k++) {
    const a = -Math.PI * 0.12 + (k / 7) * Math.PI * 1.24;
    const ray = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.02),
      new THREE.MeshBasicMaterial({ color:LAMP, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
    ray.position.set(Math.cos(a) * 0.44, 0.72 + Math.sin(a) * 0.44, 0.1); ray.rotation.z = a; head.add(ray);
    bexParts.rays.push({ ray, a });
  }
  bexParts.domeLight = new THREE.PointLight(0xffb020, 0, 2.6, 2);
  bexParts.domeLight.position.y = 0.7; head.add(bexParts.domeLight);
  // ---- INIS PLATFORMU (uzayda dursun diye; paletler bunun uzerinde) ----
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.92, 0.14, 28),
    new THREE.MeshStandardMaterial({ color:PAL.surface, metalness:0.6, roughness:0.5, emissive:0x171238, emissiveIntensity:GLOW.dim }));
  pad.position.y = -0.86; bex.add(pad);
  const padRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.028, 8, 48), new THREE.MeshBasicMaterial({ color:PAL.cyan }));   // hedef = etkilesim rengi (altin yalniz odul)
  padRing.rotation.x = Math.PI / 2; padRing.position.y = -0.79; bex.add(padRing); bexParts.padRing = padRing;
  bex.position.set(S.GOAL.x, S.GOAL.y - 1.2, 0);
  bex.rotation.y = 0.12;
  scene.add(bex);
}



// ---------- İP GÖRSELİ ----------
export const ropeMat = new THREE.MeshStandardMaterial({ color:COLORS.rope, emissive:COLORS.rope, emissiveIntensity:0.45,
  metalness:0.2, roughness:0.5 });
const _c1 = new THREE.Color(COLORS.rope), _c2 = new THREE.Color(COLORS.ropeTense), _tmp = new THREE.Color();
// ---------- YENİDEN KULLANILAN TÜP (1 Oca 2027) ----------
// Eskiden ip, kaydırma izi ve balon ipi HER KAREDE yeni bir TubeGeometry olarak üretilip eskisi siliniyordu:
// Bölüm 2'de kare başına ~7,8 yeni GPU tamponu + ~34 KB yükleme (ölçüldü). Şimdi her mesh'in sabit boyutlu
// tek bir geometrisi var; her karede yalnızca konum/normal değerleri yerinde güncellenir (yeni tampon yok).
// Eğri aynı: Catmull-Rom (tension 0.3). Dünya düz (z = 0) olduğu için çerçeve basit: N = T'nin 90° döndürülmüşü,
// B = (0,0,1) — TubeGeometry ile aynı el yönü (B = T × N), yüzler aynı tarafa bakar.
const TUBE_RADIAL = 8;
export function makeTubeGeo(slots, segs) {
  const ring = TUBE_RADIAL + 1, per = (segs + 1) * ring, n = slots * per;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const idx = [];
  for (let s = 0; s < slots; s++) for (let i = 1; i <= segs; i++) for (let j = 1; j <= TUBE_RADIAL; j++) {
    const o = s * per, a = o + ring * (i - 1) + (j - 1), b = o + ring * i + (j - 1), c = o + ring * i + j, d = o + ring * (i - 1) + j;
    idx.push(a, b, d, b, c, d);
  }
  g.setIndex(idx);
  g.userData.tube = { slots, segs, per, curve: new THREE.CatmullRomCurve3([], false, 'catmullrom', 0.3), pool: [], samp: [] };
  return g;
}
const _tp = new THREE.Vector3();
// Bir yuvaya (slot) arr[from..to) noktalarından tüp yaz. 2 noktadan azsa yuva görünmez (sıfır alanlı) kalır.
export function writeTube(g, slot, arr, from, to, radius) {
  const T = g.userData.tube, pos = g.attributes.position.array, nor = g.attributes.normal.array;
  const ring = TUBE_RADIAL + 1, base = slot * T.per * 3, n = to - from;
  if (n < 2) { pos.fill(0, base, base + T.per * 3); nor.fill(0, base, base + T.per * 3); }
  else {
    const pts = T.curve.points; pts.length = n;
    for (let k = 0; k < n; k++) { const v = T.pool[k] || (T.pool[k] = new THREE.Vector3()); v.set(arr[from + k].x, arr[from + k].y, 0); pts[k] = v; }
    const S2 = T.segs, sp = T.samp;
    for (let i = 0; i <= S2; i++) { T.curve.getPoint(i / S2, _tp); sp[i * 2] = _tp.x; sp[i * 2 + 1] = _tp.y; }
    for (let i = 0; i <= S2; i++) {
      const i0 = Math.max(0, i - 1), i1 = Math.min(S2, i + 1);
      let tx = sp[i1 * 2] - sp[i0 * 2], ty = sp[i1 * 2 + 1] - sp[i0 * 2 + 1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      const nx = -ty, ny = tx, cx = sp[i * 2], cy = sp[i * 2 + 1];
      for (let j = 0; j <= TUBE_RADIAL; j++) {
        const v = j / TUBE_RADIAL * Math.PI * 2, sn = Math.sin(v), cs = -Math.cos(v);
        const ox = cs * nx, oy = cs * ny, oz = sn, q = base + (i * ring + j) * 3;   // normal = cs·N + sn·B
        nor[q] = ox; nor[q + 1] = oy; nor[q + 2] = oz;
        pos[q] = cx + radius * ox; pos[q + 1] = cy + radius * oy; pos[q + 2] = radius * oz;
      }
    }
  }
  g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
}
export const ROPE_SEGS = ROPE.segments * 3 + 3;   // eski yogunluk: nokta sayisi x 3 (15 nokta -> 45)
export function makeRopeGeo() { return makeTubeGeo(2, ROPE_SEGS); }   // 2 yuva: sağlam ip tek yuva, kesik ip iki parça
export function updateRopeMesh(rope, mesh) {
  const radius = ROPE.radius * (1 + rope.tension * 0.8);
  mesh.position.x = (rope.tension > 0.5 && !S.perf.low) ? (Math.random()-0.5) * 0.03 * rope.tension : 0;   // gerginken titrer
  const g = mesh.geometry, P = rope.points;
  if (rope.alive) { writeTube(g, 0, P, 0, P.length, radius); writeTube(g, 1, P, 0, 0, radius); }
  else {   // iki parça: kancada kalan + kapsülden sarkan (aynı geometride iki yuva)
    writeTube(g, 0, P, 0, rope.cutIndex + 1, radius);
    writeTube(g, 1, P, rope.cutIndex + 1, P.length, radius);
  }
  _tmp.copy(_c1).lerp(_c2, rope.tension);
  mesh.material.color.copy(_tmp); mesh.material.emissive.copy(_tmp);
  mesh.material.emissiveIntensity = 0.45 + rope.tension * 0.9;
  mesh.material.opacity = rope.fade;
}

// ---------- EFEKTLER: kaydırma izi + kesim kıvılcımı ----------
export const swipe = (() => {
  const max = 16; const pts = [];
  const mat = new THREE.MeshBasicMaterial({ color:PAL.ink, transparent:true, opacity:0.85, blending:THREE.AdditiveBlending, depthWrite:false });
  const mesh = new THREE.Mesh(makeTubeGeo(1, max * 3), mat); mesh.position.z = 0.4; mesh.frustumCulled = false; scene.add(mesh);   // tek geometri, yerinde guncellenir
  let life = 0, boost = 0;
  return {
    begin(p) { pts.length = 0; pts.push({x:p.x,y:p.y}); life = 1; },
    push(p) { pts.push({x:p.x,y:p.y}); if (pts.length > max) pts.shift(); life = 1; },
    end() { life = 0.5; },
    flash() { boost = 1; },   // kesim ani: iz bir an kalinlasip tam parlar, sonra incelir
    update(dt, pointerActive) {
      if (!pointerActive) { life -= dt * 3; if (pts.length) pts.shift(); }
      boost = Math.max(0, boost - dt * 7);
      writeTube(mesh.geometry, 0, pts, 0, pts.length, 0.06 * (1 + boost * 1.3));   // 2 noktadan azsa gorunmez
      mat.opacity = Math.max(0, Math.min(0.85 + boost * 0.15, life));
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
  // Disa acilan halka dalgasi (ped birakma, balon kabugu): sabit 4'luk havuz, yeni nesne uretmez
  const ringGeo = new THREE.RingGeometry(0.86, 1, 48), rings = [];
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color:0xffffff, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
    m.visible = false; m.position.z = 0.32; scene.add(m); rings.push({ m, life: 0, size: 1 }); }
  let ringCur = 0;
  return {
    ring(x, y, color = 0x39e6ff, size = 1.6) {
      const r = rings[ringCur++ % rings.length];
      r.m.position.x = x; r.m.position.y = y; r.m.material.color.set(color); r.m.visible = true; r.life = 1; r.size = size;
    },
    embers(x, y) {   // meteor parcalandi: turuncu korlar, agir duser
      for (let k = 0; k < 16; k++) {
        const i = cursor++ % N, a = Math.random()*Math.PI*2, s = 2 + Math.random()*5;
        pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = 0; col[i*3] = 1; col[i*3+1] = 0.45 + Math.random()*0.3; col[i*3+2] = 0.1;
        vel[i] = { x: Math.cos(a)*s, y: Math.sin(a)*s + 2, l: 0.45 + Math.random()*0.35 };
      }
      geo.attributes.color.needsUpdate = true;
    },
    cutBurst(x, y) {
      for (let k = 0; k < 14; k++) {
        const i = cursor++ % N, a = Math.random()*Math.PI*2, s = 3 + Math.random()*6;
        pos[i*3] = x; pos[i*3+1] = y; pos[i*3+2] = 0;
        col[i*3] = 0.72; col[i*3+1] = 0.97; col[i*3+2] = 1;   // ipin rengi: turkuaz-beyaz (eskiden sicak sari)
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
      for (const r of rings) { if (r.life <= 0) continue;
        r.life -= dt * 2.6; const u = 1 - Math.max(0, r.life);
        r.m.scale.setScalar(0.3 + u * r.size); r.m.material.opacity = Math.max(0, r.life) * 0.85;
        if (r.life <= 0) r.m.visible = false; }
    }
  };
})();

// ---------- BEX ANİMASYONU ----------
// Uc hal (bkz. docs/bex-ref.png): BEKLIYOR (bosta) · MUTLU (win) · UZGUN (lose).
// Gozler ekranda sekil degistirir: halka / yukari kavis / asagi kavis + kas. Gecisler yumusak.
let moodH = 0, moodS = 0, alarm = 0, wasState = '';
// Asama 3 tepkileri: antic = kapsul yaklasirken kollari acar · look = yildiza bakar · spark = gozler bir an parlar · wave = el sallar
let antic = 0, look = 0, lookX = 0, lookY = 0, spark = 0, wave = 0;
export function bexLookAt(x, y) { lookX = x; lookY = y; look = 0.9; spark = 1; }   // yildiz toplandi
export function bexWave() { if (wave <= 0.2) wave = 1.4; }                       // Bex'e dokunuldu
// Dokunus Bex'in uzerinde mi? (govde + kubbe)
export function isOnBex(w) { return Math.abs(w.x - S.GOAL.x) < 0.9 && w.y > S.GOAL.y - 2 && w.y < S.GOAL.y + 0.5; }
export function resetBexReact() { antic = 0; look = 0; spark = 0; wave = 0; }
export function bexHoldPoint() {   // teslim edilen kapsul kafadaki cam kubbeye oturur
  return { x: bex.position.x, y: bex.position.y + 1.22, z: 0 };
}
export function bexCorePoint() {   // finalde kapsul kubbenin icinde erir
  return { x: bex.position.x, y: bex.position.y + 1.2, z: 0 };
}
// Final: once tam enerji yuklemesi (titreyerek dolar), sonra uzaya suzulerek uzaklasir
let launchSpark = 0;
const CHARGE_T = 1.5;
export function resetBexLaunch() {
  bex.visible = true; bex.scale.set(1, 1, 1); bex.rotation.z = 0; launchSpark = 0;
}
function bexFinale(dt) {
  const f = S.game.finale, baseY = S.GOAL.y - 1.2;
  launchSpark -= dt;
  if (f < CHARGE_T) {                                  // ---- ENERJI YUKLEME ----
    const u = f / CHARGE_T;
    bex.position.x = S.GOAL.x + (Math.random() - 0.5) * 0.06 * u;
    bex.position.y = baseY - 0.14 * u + Math.sin(f * 28) * 0.03 * u;
    const sc = 1 + Math.sin(f * 16) * 0.045 * u;
    bex.scale.set(sc, 1 / sc, sc);
    bexParts.core.material.emissiveIntensity = 1.6 + u * u * 13;
    bexParts.beacon.material.emissiveIntensity = 0.3 + u * u * 15;
    bexParts.beacon.material.opacity = 0.55 + u * 0.45;
    bexParts.domeLight.intensity = 0.4 + u * u * 10;
    bexParts.rays.forEach(({ ray }) => { ray.material.opacity = 0.3 + u * 0.7; });
    for (const w of bexParts.wheels) w.rotation.y += dt * (3 + u * 34);   // paletler bosa doner
    if (launchSpark <= 0) { launchSpark = 0.16 - u * 0.1; fx.popBurst(S.GOAL.x + (Math.random() - 0.5) * 1.6, baseY + Math.random() * 1.6); }
  } else {                                             // ---- KALKIS ----
    const u = f - CHARGE_T, sc = 1 / (1 + u * 1.9);
    bex.position.x = S.GOAL.x + 1.2 * u * u;
    bex.position.y = baseY - 0.14 + 16 * u * u;
    bex.scale.set(sc, sc, sc);
    bex.rotation.z = -0.18 * Math.min(1, u * 2.5);
    bexParts.core.material.emissiveIntensity = 14;
    bexParts.beacon.material.emissiveIntensity = 16;
    bexParts.domeLight.intensity = 10;
    if (launchSpark <= 0 && u < 1.1) { launchSpark = 0.045; fx.popBurst(bex.position.x, bex.position.y - 0.7 * sc); }   // itki izi
    if (u > 2.4) bex.visible = false;
  }
}
export function updateBex(t, dt) {
  const baseY = S.GOAL.y - 1.2;
  const k = Math.min(1, dt * 7);
  const win = S.game.state === 'win', lose = S.game.state === 'lose';
  moodH += ((win ? 1 : 0) - moodH) * k;
  moodS += ((lose ? 1 : 0) - moodS) * k;
  // Tehlike yakinsa gozler kizil kizil cakar (sekil degismez, sadece parlar)
  let danger = 0;
  if (!win && !lose) {
    const c = S.capsulePt, sp = Math.hypot(c.x - c.px, c.y - c.py) * 120;
    if (sp > 15) danger = 1;
    for (const it of S.items) {
      if (it.type === 'spike' && Math.hypot(c.x - it.x, c.y - it.y) < 2.0) danger = 1;
      else if (it.type === 'planet' && Math.hypot(c.x - it.x, c.y - it.y) < it.r + 1.3) danger = 1;
      else if (it.type === 'laser' && it.active && segDist(c, { x: it.ax, y: it.ay }, { x: it.bx, y: it.by }) < 1.2) danger = 1;
    }
  }
  alarm += (danger - alarm) * Math.min(1, dt * (danger ? 12 : 4));
  // Beklenti: kapsul ustunde, yakininda ve dusuyorsa kollar yakalamaya acilir, gozler buyur
  { const c = S.capsulePt, ddx = c.x - S.GOAL.x, ddy = c.y - S.GOAL.y;
    const want = !win && !lose && S.game.state === 'play' && Math.abs(ddx) < 2.2 && ddy > 0.2 && ddy < 5 && c.y < c.py ? 1 : 0;
    antic += (want - antic) * Math.min(1, dt * (want ? 8 : 4)); }
  look = Math.max(0, look - dt); spark = Math.max(0, spark - dt * 3); wave = Math.max(0, wave - dt);
  // Durum degisince kisa kivilcim (teslim aninda kubbede)
  if (S.game.state !== wasState) {
    if (S.game.state === 'win' && S.game.finale < 0) fx.cutBurst(bex.position.x, bex.position.y + 1.25);
    wasState = S.game.state;
  }
  // ---- BEDEN: bosta yaylanir, mutluda ziplar, uzgunce coker ----
  let y = baseY + Math.sin(t * 2.2) * 0.045, sc = 1;
  if (win) { const w = Math.min(S.game.timer, 1); y += Math.abs(Math.sin(w * Math.PI * 3)) * 0.5 * (1 - w); sc = 1 + Math.sin(w * Math.PI * 3) * 0.05; }
  y -= moodS * 0.14;
  bex.position.y = y; bex.scale.set(sc, 1 / sc, sc);
  bex.rotation.x = moodS * 0.12;                                          // uzgun: one egilir
  bex.rotation.z = Math.sin(t * (1.1 - moodS * 0.6)) * (0.012 + moodS * 0.02);   // yavas salinim
  for (const w of bexParts.wheels) w.rotation.y += dt * (0.5 + moodH * 4) * (1 - moodS * 0.85);
  // ---- KAFA: kapsulu hafif izler; uzgunce one duser ----
  const dx = S.capsulePt.x - S.GOAL.x, dy = S.capsulePt.y - S.GOAL.y;
  const clamp = (v, a2) => Math.max(-a2, Math.min(a2, v));
  // Yildiz toplaninca bas bir an yildiza doner (look), sonra yine kapsulu izler
  const lw = Math.min(1, look * 2.5), ldx = lookX - S.GOAL.x, ldy = lookY - S.GOAL.y;
  bexParts.head.rotation.y = (clamp(dx / 5, 0.26) * (1 - lw) + clamp(ldx / 3, 0.4) * lw) * (1 - moodS) * (1 - moodH * 0.6);
  bexParts.head.rotation.x = moodS * 0.2 - (clamp(dy / 16, 0.12) * (1 - lw) + clamp(ldy / 8, 0.2) * lw) * (1 - moodS);
  bexParts.head.position.y = 0.52 - moodS * 0.07;
  // ---- GOZLER: halka (bekliyor) / yukari kavis (mutlu) / asagi kavis + kas (uzgun) ----
  const idleA = Math.max(0, 1 - moodH - moodS), blink = (t % 4.2) < 0.12 ? 0.14 : 1;
  const em = 2.6 + Math.sin(t * 3) * 0.3 + moodH * 1.8 - moodS * 1.5 + alarm * (Math.sin(t * 22) > 0 ? 2.4 : 0) + spark * 3;
  for (const e of bexParts.eyes) {
    e.idle.visible = idleA > 0.02; e.joy.visible = moodH > 0.02; e.sadG.visible = moodS > 0.02;
    for (const m of e.idleMats) { m.opacity = idleA; m.emissiveIntensity = em; }
    e.joyMat.opacity = moodH; e.joyMat.emissiveIntensity = em;
    for (const m of e.sadMats) { m.opacity = moodS; m.emissiveIntensity = em; }
    const big = 1 + antic * 0.22 + spark * 0.15;                            // beklentide / yildizda gozler buyur
    e.idle.scale.set(big, blink * big, 1); e.idle.rotation.z += dt * (1.2 + antic * 4);   // hedef halkasi doner (beklerken hizlanir)
    e.g.position.y = 0.02 - moodS * 0.012 + moodH * 0.01;
  }
  bexParts.eyeLight.intensity = 0.8 + moodH * 0.9 - moodS * 0.55 + alarm * 0.9;
  bexParts.screen.material.emissiveIntensity = 0.5 + alarm * 0.5 - moodS * 0.25;
  // ---- GOGUS ISIK CUBUGU ----
  bexParts.core.material.emissiveIntensity = 1.6 + Math.sin(t * 2.4) * 0.35 + moodH * 2.8 - moodS * 1.35;
  // ---- KOLLAR: bosta hafif sallanir, mutluda kancalar havaya kalkar, uzgunce sarkar ----
  for (const { arm, fore, sign } of bexParts.arms) {
    const idleZ = sign * 0.14 + Math.sin(t * 1.8 + sign) * 0.05;
    const free = Math.max(0, 1 - moodH - moodS);
    arm.rotation.z = idleZ + (sign * 2.45 - idleZ) * moodH + (-sign * 0.03 - idleZ) * moodS
      + (sign * 1.15 - idleZ) * antic * free;                                       // beklenti: kollar yanlara acilir
    fore.rotation.z = (-sign * 0.3) * free * (1 - antic) + (sign * 0.45) * moodH + (sign * 0.6) * antic * free;
    if (sign > 0 && wave > 0) {                                                   // el sallama (sag kol): kalkar ve sallanir
      const w = Math.min(1, wave * 2.5) * free;
      arm.rotation.z += (2.5 + Math.sin(t * 15) * 0.35 - arm.rotation.z) * w;
      fore.rotation.z += (0.5 + Math.sin(t * 15 + 1) * 0.4 - fore.rotation.z) * w;
    }
  }
  // ---- KUBBE FENERI: bosta sonuk nabiz, teslimde amber kapsul gibi yanar ----
  const pulse = 0.6 + Math.sin(t * 2) * 0.4;
  bexParts.beacon.material.emissiveIntensity = (0.22 + pulse * 0.18) * (1 - moodS * 0.7) + moodH * 3.4;
  bexParts.beacon.material.opacity = 0.5 + moodH * 0.5 - moodS * 0.15;
  bexParts.beacon.scale.setScalar(1 + moodH * (0.08 + Math.sin(t * 7) * 0.04));
  bexParts.domeLight.intensity = (0.22 + pulse * 0.25) * (1 - moodS * 0.8) + moodH * 3.2;
  bexParts.rays.forEach(({ ray, a }, i) => {
    ray.material.opacity = moodH * (0.7 + Math.sin(t * 8 + i) * 0.3);
    ray.scale.set(1 + moodH * 0.35, 1, 1);
    const r2 = 0.44 + moodH * 0.08 + Math.sin(t * 7 + i) * 0.02;
    ray.position.set(Math.cos(a) * r2, 0.72 + Math.sin(a) * r2, 0.1);
  });
  if (S.game.finale >= 0) bexFinale(dt);   // final: beden hareketini devralir
}

