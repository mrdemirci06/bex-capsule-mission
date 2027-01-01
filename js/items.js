import * as THREE from 'three';
import { ITEM, GRAVITY, ROPE } from './config.js';
import { S } from './state.js';
import { scene, capsule, fx, makeHaloTexture, makeTubeGeo, writeTube, hookMeshes, keepShared, disposeObject } from './scene.js';
import { segDist } from './physics.js';
import { PAL, GLOW } from './palette.js';
import { sfx, buzz } from './audio.js';
import { worldUnitsPerPixel } from './input.js';

// ---------- NESNELER: balon, jet nozulu, diken, lazer kapısı ----------
const itemMats = {
  balloon: new THREE.MeshPhysicalMaterial({ color:PAL.cyanSoft, transparent:true, opacity:0.35, metalness:0, roughness:0.05, clearcoat:1, emissive:PAL.cyan, emissiveIntensity:0.35, depthWrite:false, side:THREE.DoubleSide }),
  jet: new THREE.MeshStandardMaterial({ color:PAL.violet, metalness:0.7, roughness:0.3, emissive:PAL.violetDeep, emissiveIntensity:GLOW.dim }),
  jetGlow: new THREE.MeshStandardMaterial({ color:PAL.cyan, emissive:PAL.cyan, emissiveIntensity:GLOW.hot }),
  spike: new THREE.MeshStandardMaterial({ color:PAL.hazardDark, metalness:0.3, roughness:0.8, emissive:0x3a1020, emissiveIntensity:GLOW.dim }),
  spikeTip: new THREE.MeshStandardMaterial({ color:PAL.laser, emissive:PAL.laser, emissiveIntensity:GLOW.hot, metalness:0.4, roughness:0.3 }),
  laserNode: new THREE.MeshStandardMaterial({ color:PAL.coral, emissive:PAL.laser, emissiveIntensity:GLOW.base, metalness:0.6, roughness:0.3 }),
  laserBeam: new THREE.MeshBasicMaterial({ color:PAL.coral, transparent:true, opacity:0.9, blending:THREE.AdditiveBlending, depthWrite:false }),
  magnet: new THREE.MeshStandardMaterial({ color:PAL.violet, metalness:0.75, roughness:0.25, emissive:PAL.violetDeep, emissiveIntensity:GLOW.dim }),
  meteor: new THREE.MeshStandardMaterial({ color:0x6a3a24,   // meteor = isinan tehlike: kor (ember) ailesi
    metalness:0.2, roughness:0.85, emissive:0xff4a10, emissiveIntensity:0.55, flatShading:true }),
  grab: new THREE.MeshStandardMaterial({ color:PAL.violet, emissive:PAL.violet, emissiveIntensity:0.5, metalness:0.7, roughness:0.3 }),   // kancayla ayni: yeni ip buradan cikar
};
Object.values(itemMats).forEach(keepShared);   // butun nesneler ortak kullaniyor: bolum degisince silinmez
export function buildItems() {
  // Eski nesneleri sahneden kaldir VE bellekten sil (eskiden yalniz kaldiriliyordu: her yeniden baslatmada sizinti)
  for (const it of S.items) {
    disposeObject(it.group); disposeObject(it.string); disposeObject(it.track);
    if (it.flames) it.flames.forEach(disposeObject);
  }
  S.items.length = 0;
  (S.LEVEL.items || []).forEach(def => {
    const g = new THREE.Group(); const it = { ...def, group: g };
    if (def.type === 'balloon') {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), itemMats.balloon); g.add(sphere);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.02, 8, 48), new THREE.MeshBasicMaterial({ color:PAL.cyanSoft, transparent:true, opacity:0.7 })); g.add(rim); it.rim = rim;
      const hi = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xffffff, transparent:true, opacity:0.55, blending:THREE.AdditiveBlending, depthWrite:false })); hi.scale.set(0.35,0.35,1); hi.position.set(-0.2, 0.25, 0.4); g.add(hi);
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.cyan, transparent:true, opacity:0.25, blending:THREE.AdditiveBlending, depthWrite:false })); halo.scale.set(2,2,1); g.add(halo); it.halo = halo;
      it.x = def.pos[0]; it.y = def.pos[1]; it.attached = false; it.popped = false; it.phase = Math.random()*6;
      // Fitil (evren 3): kapsule takilinca geri sayar, sifirda balon KENDI patlar.
      // fuse verilmeyen balonlar eskisi gibi sonsuza kadar tasir (1-50 hic etkilenmez).
      it.fuse = def.fuse || 0; it.fuseT = it.fuse;
      if (it.fuse) {   // balonun içinde okunabilir sayaç: kalan saniye + eriyen halka
        it.fb = makeCountBadge(0.78); g.add(it.fb.sp);   // merkezde: balon y ekseninde döndüğü için z kaydırması sayacı yörüngeye sokar
        drawFuse(it);
      }
      // kapsüle bağlanınca ince ip
      it.string = new THREE.Mesh(makeTubeGeo(1, 6), new THREE.MeshBasicMaterial({ color:PAL.cyanSoft })); it.string.visible = false; it.string.frustumCulled = false; scene.add(it.string);
      it.strPts = [{ x: 0, y: 0 }, { x: 0, y: 0 }];   // balon ipi: her karede yerinde guncellenen iki uc (yeni geometri yok)
    } else if (def.type === 'jet') {
      const d = new THREE.Vector2(def.dir[0], def.dir[1]).normalize(); it.dx = d.x; it.dy = d.y; it.x = def.pos[0]; it.y = def.pos[1];
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.5, 24), itemMats.jet); base.rotation.z = -Math.PI/2; g.add(base);
      const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.7, 24, 1, true), itemMats.jet); nozzle.rotation.z = -Math.PI/2; nozzle.position.x = 0.55; g.add(nozzle);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 10, 32), itemMats.jetGlow); ring.rotation.y = Math.PI/2; ring.position.x = 0.9; g.add(ring); it.ring = ring;
      // yön oku (noktalı çizgi)
      for (let k = 1; k <= 4; k++) { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), itemMats.jetGlow); dot.position.x = 1.1 + k * 0.55; g.add(dot); }
      g.rotation.z = Math.atan2(d.y, d.x); it.timer = 0;
      // alev/parçacık: küçük halelerden oluşan jet izi
      it.flames = []; for (let k = 0; k < 10; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color: k%2 ? PAL.cyan : PAL.white, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false })); sp.scale.set(0.5,0.5,1); scene.add(sp); it.flames.push(sp); }
    } else if (def.type === 'spike') {
      // Diken sabit durabilir (pos) ya da iki nokta arasinda suruklenebilir (a-b, evren 3)
      if (def.center) orbitSetup(it, def, g, PAL.coral);   // yörüngede dönen diken (Satürn)
      else { it.x = def.pos ? def.pos[0] : def.a[0]; it.y = def.pos ? def.pos[1] : def.a[1]; }
      if (def.a && def.b) { it.ax = def.a[0]; it.ay = def.a[1]; it.bx = def.b[0]; it.by = def.b[1];
        it.speed = def.speed || 0.9; it.len = Math.hypot(it.bx - it.ax, it.by - it.ay) || 1; it.t = 0; it.dir = 1; }
      const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 0), itemMats.spike); g.add(core);
      for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, b = (k % 2) * 0.6 - 0.3;
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 8), itemMats.spikeTip);
        sp.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, b); sp.rotation.z = a - Math.PI/2; g.add(sp); }
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.laser, transparent:true, opacity:0.2, blending:THREE.AdditiveBlending, depthWrite:false })); halo.scale.set(2.2,2.2,1); g.add(halo);
      it.spin = (Math.random() - 0.5) * 1.2;
    } else if (def.type === 'magnet') {
      it.x = def.pos[0]; it.y = def.pos[1]; it.on = def.on !== false; it.phase = Math.random() * 6;
      // Sabırsız ped (Dünya): `hold` sn tuttuktan sonra kendisi bırakır. Dönen parçalar it.padRot'de, sayaç sabit durur.
      it.hold = def.hold || 0; it.holdT = it.hold; it.padRot = new THREE.Group(); g.add(it.padRot);
      const pad = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.11, 12, 40), itemMats.magnet); it.padRot.add(pad);   // kapsülü çevreleyen halka
      for (let k = 0; k < 4; k++) {   // dört kutup çubuğu
        const a = k / 4 * Math.PI * 2 + Math.PI / 4;
        const bar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.14), itemMats.magnet);
        bar.position.set(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0); bar.rotation.z = a; it.padRot.add(bar);
      }
      it.core = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.035, 8, 48),   // halka üzerindeki parlak akım
        new THREE.MeshStandardMaterial({ color:PAL.cyan, emissive:PAL.cyan, emissiveIntensity:GLOW.hot })); it.padRot.add(it.core);
      it.rings = [];   // dışa doğru genişleyen alan halkaları (açıkken görünür)
      for (let k = 0; k < 3; k++) {
        const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 48),
          new THREE.MeshBasicMaterial({ color:PAL.cyan, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
        it.padRot.add(r); it.rings.push(r);
      }
      it.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.cyan, transparent:true, opacity:0.25, blending:THREE.AdditiveBlending, depthWrite:false }));
      it.halo.scale.set(3.2, 3.2, 1); it.padRot.add(it.halo);
      if (it.hold) { it.hb = makeCountBadge(0.72); it.hb.sp.position.set(1.2, 0.85, 0.3);   // sağ üst köşe: kapsülün ve düşüş hattının dışında
        g.add(it.hb.sp); drawCount(it.hb, it.holdT, it.hold, false); }
    } else if (def.type === 'planet') {
      it.x = def.pos[0]; it.y = def.pos[1];
      it.r = def.r || ITEM.planetR; it.pull = def.pull || ITEM.planetPull; it.range = def.range || ITEM.planetRange;
      it.ball = new THREE.Mesh(new THREE.SphereGeometry(it.r, 32, 32),
        new THREE.MeshStandardMaterial({ color:0x6f5fe6, emissive:PAL.violetDeep, emissiveIntensity:GLOW.dim, metalness:0.15, roughness:0.55 }));
      g.add(it.ball);
      for (let k = 0; k < 3; k++) {   // yüzeyde kıta lekeleri
        const a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * 1.2;
        const spot = new THREE.Mesh(new THREE.SphereGeometry(it.r * (0.28 + Math.random() * 0.18), 12, 12),
          new THREE.MeshStandardMaterial({ color:PAL.cyanSoft, emissive:0x1f6f8a, emissiveIntensity:GLOW.dim, roughness:0.7 }));
        spot.position.set(Math.cos(a) * it.r * 0.82, Math.sin(b) * it.r * 0.7, Math.sin(a) * it.r * 0.82);
        it.ball.add(spot);
      }
      it.ring = new THREE.Mesh(new THREE.TorusGeometry(it.r * 1.8, 0.05, 8, 56),
        new THREE.MeshBasicMaterial({ color:PAL.magenta, transparent:true, opacity:0.75, blending:THREE.AdditiveBlending, depthWrite:false }));
      it.ring.rotation.x = 1.15; g.add(it.ring);
      const air = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.cyan, transparent:true, opacity:0.3, blending:THREE.AdditiveBlending, depthWrite:false }));
      air.scale.set(it.r * 4, it.r * 4, 1); g.add(air);
      it.well = new THREE.Mesh(new THREE.TorusGeometry(it.range, 0.025, 6, 72),   // kuyunun sınırı
        new THREE.MeshBasicMaterial({ color:PAL.cyan, transparent:true, opacity:0.18, blending:THREE.AdditiveBlending, depthWrite:false }));
      g.add(it.well);
    } else if (def.type === 'drone') {
      it.t = 0; it.dir = 1; it.mode = 'patrol'; it.stun = 0; it.holding = false; it.speed = def.speed || ITEM.droneSpeed;
      if (def.center) orbitSetup(it, def, g, PAL.violetSoft);   // yörüngede devriye (Satürn): hat yerine çember
      else { it.ax = def.a[0]; it.ay = def.a[1]; it.bx = def.b[0]; it.by = def.b[1];
        it.len = Math.hypot(it.bx - it.ax, it.by - it.ay) || 1; it.x = it.ax; it.y = it.ay; }
      const shell = new THREE.MeshStandardMaterial({ color:PAL.violetDark, metalness:0.6, roughness:0.35, emissive:0x2a1a60, emissiveIntensity:GLOW.dim });
      const trim = new THREE.MeshStandardMaterial({ color:PAL.violetSoft, metalness:0.4, roughness:0.4 });
      const hull = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 20), shell); hull.scale.set(1.15, 0.8, 1); g.add(hull);
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20),
        new THREE.MeshStandardMaterial({ color:PAL.coral, emissive:PAL.laser, emissiveIntensity:GLOW.hot, metalness:0.3, roughness:0.2 }));
      visor.scale.set(1, 0.7, 0.5); visor.position.set(0, 0.02, 0.26); g.add(visor); it.eye = visor;   // tek mercan goz: hirsiz (dusman = tehlike rengi)
      it.dizzy = [];   // sersemleme yildizlari (renderItems'ta doner; yalniz stun sirasinda gorunur)
      for (let k = 0; k < 3; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.ink, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));   // altin degil: altin = odul
        sp.scale.set(0.22, 0.22, 1); sp.visible = false; g.add(sp); it.dizzy.push(sp); }
      it.rotors = [];
      for (const sx of [-1, 1]) {
        const armM = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8), trim);
        armM.rotation.z = Math.PI / 2; armM.position.set(sx * 0.34, 0.14, 0); g.add(armM);
        const hubM = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), trim); hubM.position.set(sx * 0.5, 0.18, 0); g.add(hubM);
        const rot = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.018, 6, 24),
          new THREE.MeshBasicMaterial({ color:PAL.cyan, transparent:true, opacity:0.75, blending:THREE.AdditiveBlending, depthWrite:false }));
        rot.rotation.x = Math.PI / 2; rot.position.set(sx * 0.5, 0.22, 0); g.add(rot); it.rotors.push(rot);
      }
      it.claws = [];
      for (const sx of [-1, 1]) {   // altta kapsulu kavrayan iki kiskac
        const cl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.26, 10), trim);
        cl.position.set(sx * 0.14, -0.3, 0); cl.rotation.z = sx * 0.35; g.add(cl); it.claws.push({ cl, sign: sx });
      }
      it.alarm = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.laser, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
      it.alarm.scale.set(1.6, 1.6, 1); g.add(it.alarm);
      g.scale.setScalar(1.3);   // ekranda daha okunakli dursun
    } else if (def.type === 'portal') {
      it.ax = def.a[0]; it.ay = def.a[1]; it.bx = def.b[0]; it.by = def.b[1]; it.cool = 0;
      const mouth = (x, y, color) => {   // bir portal ağzı: halka + dönen girdap + hale
        const m = new THREE.Group(); m.position.set(x, y, 0);
        m.add(new THREE.Mesh(new THREE.TorusGeometry(ITEM.portalR, 0.09, 12, 40),
          new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.3 })));
        const disc = new THREE.Mesh(new THREE.CircleGeometry(ITEM.portalR - 0.05, 32),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
        disc.position.z = -0.02; m.add(disc);
        const swirl = [];
        for (let k = 0; k < 3; k++) {
          const r = new THREE.Mesh(new THREE.TorusGeometry(ITEM.portalR * (0.28 + k * 0.22), 0.022, 8, 32),
            new THREE.MeshBasicMaterial({ color:PAL.white, transparent:true, opacity:0.45, blending:THREE.AdditiveBlending, depthWrite:false }));
          m.add(r); swirl.push(r);
        }
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color, transparent:true, opacity:0.3, blending:THREE.AdditiveBlending, depthWrite:false }));
        halo.scale.set(2.2, 2.2, 1); m.add(halo);
        g.add(m); return { m, swirl };
      };
      it.A = mouth(it.ax, it.ay, PAL.cyan); it.B = mouth(it.bx, it.by, PAL.magenta);
    } else if (def.type === 'grab') {
      // Tutunma alani (Dunya): altin halka + ortada kanca. Kapsul halkaya girince merkezden
      // kendiliginden yeni bir ip cikar (bir kez). Kesip bir sonraki alana salinarak ilerlenir.
      it.x = def.pos[0]; it.y = def.pos[1]; it.r = def.r || ITEM.grabR; it.used = false; it.phase = Math.random() * 6;
      it.node = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 12, 32), itemMats.grab); g.add(it.node);
      g.add(new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshStandardMaterial({ color:0xffffff, emissive:0xffffff, emissiveIntensity:1.5 })));
      const line = () => new THREE.MeshBasicMaterial({ color:PAL.cyan, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false });
      it.edge = new THREE.Mesh(new THREE.TorusGeometry(it.r, 0.04, 8, 72), line()); g.add(it.edge);   // yakalama siniri
      it.rings = [];   // disaridan merkeze akan halkalar: "iceri ceker" hissi
      for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 8, 48), line()); g.add(r); it.rings.push(r); }
      it.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.violetSoft, transparent:true, opacity:0.3, blending:THREE.AdditiveBlending, depthWrite:false }));
      it.halo.scale.set(1.6, 1.6, 1); g.add(it.halo);
      it.fadeU = 1;   // kullanilinca alan soner, kanca kalir
    } else if (def.type === 'meteor') {
      // Meteor (Mars): a'dan b'ye düz hatta, her `every` saniyede bir geçer. Geçişten önce hat boyunca
      // `warn` saniye uyarı çizgisi yanıp söner. Kapsüle çarparsa kayıp; UÇARKEN dokunursan parçalanır (o tur gelmez).
      it.ax = def.a[0]; it.ay = def.a[1]; it.bx = def.b[0]; it.by = def.b[1];
      it.len = Math.hypot(it.bx - it.ax, it.by - it.ay) || 1; it.dx = (it.bx - it.ax) / it.len; it.dy = (it.by - it.ay) / it.len;
      it.speed = def.speed || ITEM.meteorSpeed; it.fly = it.len / it.speed; it.warn = def.warn ?? ITEM.meteorWarn;
      it.every = Math.max(def.every || 3, it.fly + it.warn + 0.2); it.delay = def.delay ?? 1;
      it.timer = 0; it.phase = 'idle'; it.cyc = -1; it.broken = -1; it.x = it.ax; it.y = it.ay;
      it.rock = new THREE.Group(); g.add(it.rock);   // grup sahnenin kökünde durur; taş kendi içinde hareket eder
      it.rock.add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), itemMats.meteor));
      it.rock.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), new THREE.MeshBasicMaterial({ color:0xffb040 })));   // kızgın çekirdek (çatlaklardan görünür)
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xff6a1a, transparent:true, opacity:0.55, blending:THREE.AdditiveBlending, depthWrite:false }));
      glow.scale.set(1.8, 1.8, 1); it.rock.add(glow);
      it.tail = [];   // alev kuyruğu
      for (let k = 0; k < 9; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color: k % 2 ? 0xff5a1a : 0xffc060, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
        g.add(sp); it.tail.push(sp); }
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, it.len, 6),   // uyarı hattı
        new THREE.MeshBasicMaterial({ color:0xff7a2a, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
      beam.position.set((it.ax + it.bx) / 2, (it.ay + it.by) / 2, -0.1); beam.rotation.z = Math.atan2(it.dy, it.dx) + Math.PI / 2; g.add(beam); it.beam = beam;
      let ex = it.ax, ey = it.ay;   // meteorun ekrana girdiği yer: orada uyarı işareti yanar
      for (let k = 0; k <= 60; k++) { const u = k / 60, x = it.ax + (it.bx - it.ax) * u, y = it.ay + (it.by - it.ay) * u;
        if (x > 0.35 && x < 8.65 && y > 0.35 && y < 15.65) { ex = x; ey = y; break; } }
      it.mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:0xff5a1a, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false }));
      it.mark.position.set(ex, ey, 0.1); g.add(it.mark);
    } else if (def.type === 'crawler') {
      // İp kemirgeni (Satürn): `rope` numaralı ipin kanca ucunda `delay` sn bekler, sonra ip boyunca kapsüle
      // doğru `speed` birim/sn tırmanır. Kapsüle varırsa kaçırır (kayıp). İp kesilirse ya da üstüne dokunulursa düşer.
      it.u = 0; it.timer = 0; it.gone = false; it.speed = def.speed || 0.8; it.delay = def.delay ?? 1; it.x = 0; it.y = 0;
      const shell = new THREE.MeshStandardMaterial({ color:0x7a4ad0, metalness:0.3, roughness:0.4, emissive:PAL.violetDeep, emissiveIntensity:GLOW.base });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), shell); body.scale.set(1, 1.35, 0.8); g.add(body);
      const stripe = new THREE.MeshBasicMaterial({ color:PAL.violetSoft });
      for (const k of [-0.12, 0.08]) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), stripe); b.position.y = k; b.rotation.x = Math.PI / 2; b.scale.set(1, 0.8, 1); g.add(b); }
      const eyeM = new THREE.MeshStandardMaterial({ color:PAL.coral, emissive:PAL.laser, emissiveIntensity:GLOW.hot });   // dusman gozu: tehlike rengi
      for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), eyeM); e.position.set(sx * 0.1, -0.28, 0.14); g.add(e); }   // gözler kapsüle bakar (ipin aşağısı)
      it.legs = [];
      for (let k = 0; k < 6; k++) { const sx = k < 3 ? -1 : 1, row = (k % 3) - 1;
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.26, 5), shell);
        leg.position.set(sx * 0.27, row * 0.14, 0); leg.rotation.z = sx * 1.2; g.add(leg); it.legs.push({ leg, sx, row }); }
      it.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.coral, transparent:true, opacity:0.25, blending:THREE.AdditiveBlending, depthWrite:false }));
      it.glow.scale.set(1.6, 1.6, 1); g.add(it.glow);
      g.scale.setScalar(1.15);
    } else if (def.type === 'rail') {
      // Raylı kanca (Satürn): `hook` numaralı kanca ya `center` etrafında `spin` derece/sn döner (yörünge),
      // ya da kendi yeri ile `to` arasında `speed` birim/sn gidip gelir (ray). Bağlı ip(ler) kancayla sürüklenir.
      const [hx, hy] = S.LEVEL.hooks[def.hook]; it.hx0 = hx; it.hy0 = hy; it.timer = 0; it.x = hx; it.y = hy;
      const line = (w) => new THREE.MeshBasicMaterial({ color:PAL.violetSoft, transparent:true, opacity:w, blending:THREE.AdditiveBlending, depthWrite:false });
      if (def.center) {
        it.cx = def.center[0]; it.cy = def.center[1]; it.r = Math.hypot(hx - it.cx, hy - it.cy);
        it.ang0 = Math.atan2(hy - it.cy, hx - it.cx); it.spinR = (def.spin || 40) * Math.PI / 180;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(it.r, 0.035, 8, 96), line(0.45)); ring.position.set(it.cx, it.cy, -0.2); g.add(ring);
        const ring2 = new THREE.Mesh(new THREE.TorusGeometry(it.r, 0.12, 8, 96), line(0.08)); ring2.position.copy(ring.position); g.add(ring2);   // halkanın puslu parıltısı
        const hub = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), line(0.5)); hub.position.set(it.cx, it.cy, -0.2); g.add(hub);
      } else {
        it.tx = def.to[0]; it.ty = def.to[1]; it.len = Math.hypot(it.tx - hx, it.ty - hy) || 1; it.speed = def.speed || 1.5;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, it.len, 8), line(0.5));
        bar.position.set((hx + it.tx) / 2, (hy + it.ty) / 2, -0.2); bar.rotation.z = Math.atan2(it.ty - hy, it.tx - hx) + Math.PI / 2; g.add(bar);
        for (const [x, y] of [[hx, hy], [it.tx, it.ty]]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 12), line(0.6)); k.position.set(x, y, -0.2); g.add(k); }
      }
    } else if (def.type === 'wind') {
      // Rüzgâr kuşağı (Jüpiter): yatay şerit; içindeki kapsülün yatay hızını `speed`e doğru çeker
      // (+ sağa, - sola). İpte asılıyken ipi saptırır, balonu sürükler, düşüşü eğer.
      it.x1 = def.x1 ?? -1; it.x2 = def.x2 ?? 10; it.yc = def.y; it.h = def.h || ITEM.windH; it.speed = def.speed || 2;
      it.x = (it.x1 + it.x2) / 2; it.y = it.yc;
      const w = it.x2 - it.x1;
      const band = new THREE.Mesh(new THREE.PlaneGeometry(w, it.h), new THREE.MeshBasicMaterial({ color:PAL.inkSoft, transparent:true, opacity:0.1, depthWrite:false }));
      band.position.set(it.x, it.yc, -0.3); g.add(band);
      for (const s of [-1, 1]) {   // şeridin ince kenar çizgileri
        const edge = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.04), new THREE.MeshBasicMaterial({ color:PAL.cyanSoft, transparent:true, opacity:0.35, depthWrite:false }));
        edge.position.set(it.x, it.yc + s * it.h / 2, -0.28); g.add(edge);
      }
      const tex = windTexture().clone(); tex.needsUpdate = true; tex.repeat.set(w / 1.6, 1);
      if (it.speed < 0) { tex.center.set(0.5, 0.5); tex.rotation = Math.PI; }   // sola esen kuşakta oklar ters
      const arrows = new THREE.Mesh(new THREE.PlaneGeometry(w, Math.min(0.8, it.h * 0.5)),
        new THREE.MeshBasicMaterial({ map: tex, transparent:true, opacity:0.4, depthWrite:false, blending:THREE.AdditiveBlending }));
      arrows.position.set(it.x, it.yc, -0.25); g.add(arrows); it.tex = tex; it.arrows = arrows;
    } else if (def.type === 'laser' && def.pivot) {
      // Süpüren lazer (Jüpiter): bir ucu `pivot`ta sabit, `len` boyunda ışın. `spin` (derece/sn) ile sürekli döner
      // ya da `swing: [a1, a2]` + `period` ile iki açı arasında salınır. Varsayılan hep açık (on/off verilebilir).
      it.sweep = true; it.ax = def.pivot[0]; it.ay = def.pivot[1]; it.L = def.len || 4; it.timer = 0; it.active = true;
      it.on = def.on ?? 1; it.off = def.off ?? 0; it.stealth = !!def.stealth; it.nodes = [];
      const R = Math.PI / 180; it.ang0 = (def.angle || 0) * R; it.spinR = (def.spin || 0) * R;
      it.swingR = def.swing ? def.swing.map(d => d * R) : null; it.period = def.period || 3;
      sweepAngle(it);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.3, 20), itemMats.laserNode); base.rotation.x = Math.PI / 2;
      base.position.set(it.ax, it.ay, -0.05); g.add(base); it.nodes.push(base);
      it.arm = new THREE.Group(); it.arm.position.set(it.ax, it.ay, 0); g.add(it.arm);   // döner kol: ışın + uçtaki kıvılcım
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.2), itemMats.laserNode); lens.position.x = 0.2; it.arm.add(lens); it.nodes.push(lens);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, it.L, 8), itemMats.laserBeam.clone());
      beam.rotation.z = -Math.PI / 2; beam.position.x = it.L / 2; it.arm.add(beam); it.beam = beam;
      const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, it.L, 8), new THREE.MeshBasicMaterial({ color:PAL.laser, transparent:true, opacity:0.25, blending:THREE.AdditiveBlending, depthWrite:false }));
      glow.rotation.z = -Math.PI / 2; glow.position.x = it.L / 2; it.arm.add(glow); it.glow = glow;
      const tip = new THREE.Sprite(new THREE.SpriteMaterial({ map: makeHaloTexture(), color:PAL.coral, transparent:true, opacity:0.7, blending:THREE.AdditiveBlending, depthWrite:false }));
      tip.scale.set(0.8, 0.8, 1); tip.position.x = it.L; it.arm.add(tip); it.tip = tip;
    } else if (def.type === 'laser') {
      // stealth (Mars): yayıcılar da görünmez; ışın yalnızca uyarı titremesinde ve açıkken belirir (yerini aklında tut)
      it.ax = def.a[0]; it.ay = def.a[1]; it.bx = def.b[0]; it.by = def.b[1]; it.timer = 0; it.active = true; it.stealth = !!def.stealth; it.nodes = [];
      for (const [x, y] of [def.a, def.b]) { const node = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.36, 16), itemMats.laserNode); node.position.set(x, y, 0); g.add(node);
        const lens = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), itemMats.laserNode); lens.position.set(x, y, 0.18); g.add(lens); it.nodes.push(node, lens); }
      const len = Math.hypot(it.bx - it.ax, it.by - it.ay);
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 8), itemMats.laserBeam.clone());
      beam.position.set((it.ax + it.bx)/2, (it.ay + it.by)/2, 0); beam.rotation.z = Math.atan2(it.by - it.ay, it.bx - it.ax) + Math.PI/2; g.add(beam); it.beam = beam;
      const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, len, 8), new THREE.MeshBasicMaterial({ color:PAL.laser, transparent:true, opacity:0.25, blending:THREE.AdditiveBlending, depthWrite:false }));
      glow.position.copy(beam.position); glow.rotation.copy(beam.rotation); g.add(glow); it.glow = glow;
    }
    if (def.type !== 'laser' && def.type !== 'portal' && def.type !== 'meteor' && def.type !== 'wind' && def.type !== 'rail' && def.type !== 'crawler') g.position.set(it.x, it.y, 0);
    scene.add(g); S.items.push(it);
  });
}
// Rüzgâr kuşağı dokusu: yan yana ok işaretleri (">"), yatayda tekrar eder, kaydırılarak akar
let windTex = null;
function windTexture() {
  if (windTex) return windTex;
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d');
  x.strokeStyle = 'rgba(223,246,255,0.95)'; x.lineWidth = 7; x.lineCap = 'round'; x.lineJoin = 'round';
  for (const ox of [18, 82]) { x.beginPath(); x.moveTo(ox, 16); x.lineTo(ox + 22, 32); x.lineTo(ox, 48); x.stroke(); }
  windTex = keepShared(new THREE.CanvasTexture(c)); windTex.wrapS = THREE.RepeatWrapping; windTex.colorSpace = THREE.SRGBColorSpace;
  return windTex;
}
// Kemirgeni ipin üstündeki yerine koy (u: 0 kanca, 1 kapsül); yönü ip boyunca
function placeCrawler(it, r) {
  const n = r.points.length - 1, f = it.u * n, i = Math.min(n - 1, Math.floor(f)), k = f - i;
  const a = r.points[i], b = r.points[i + 1];
  it.x = a.x + (b.x - a.x) * k; it.y = a.y + (b.y - a.y) * k; it.dirA = Math.atan2(b.y - a.y, b.x - a.x);
}
function knockCrawler(it) {
  it.gone = true; it.group.visible = false;
  fx.popBurst(it.x, it.y); buzz(20); sfx.drop();
}
// Yörünge (Satürn): diken ve dron `center` etrafında `r` yarıçapında `orbit` derece/sn döner.
// Görsel iz: soluk halka (dönen engelin yolu önceden görünsün). Grup sahnenin kökünde durur.
function orbitSetup(it, def, g, color) {
  it.cx = def.center[0]; it.cy = def.center[1]; it.r = def.r || 1.8;
  it.oang = (def.angle || 0) * Math.PI / 180; it.ospin = (def.orbit || 40) * Math.PI / 180;
  it.x = it.cx + Math.cos(it.oang) * it.r; it.y = it.cy + Math.sin(it.oang) * it.r;
  const track = new THREE.Mesh(new THREE.TorusGeometry(it.r, 0.03, 6, 96),
    new THREE.MeshBasicMaterial({ color, transparent:true, opacity:0.28, blending:THREE.AdditiveBlending, depthWrite:false }));
  track.position.set(it.cx, it.cy, -0.25); scene.add(track); it.track = track;
}
function orbitStep(it, dt) { it.oang += it.ospin * dt; it.x = it.cx + Math.cos(it.oang) * it.r; it.y = it.cy + Math.sin(it.oang) * it.r; }
// Süpüren lazerin açısı (zamana göre) ve ucunun konumu
function sweepAngle(it) {
  if (it.swingR) { const [a1, a2] = it.swingR; it.ang = (a1 + a2) / 2 + (a2 - a1) / 2 * Math.sin(it.timer / it.period * Math.PI * 2); }
  else it.ang = it.ang0 + it.spinR * it.timer;
  it.bx = it.ax + Math.cos(it.ang) * it.L; it.by = it.ay + Math.sin(it.ang) * it.L;
}
// Fitil sayacını çiz: koyu rozet, kalan süre kadar halka, ortada tam saniye.
// Yalnızca görünen değer değişince yeniden çizilir (her karede değil).
function drawFuse(it) { drawCount(it.fb, it.fuseT, it.fuse, it.attached); }
// Sayaç rozeti (fitilli balon, sabırsız ped): koyu daire + kalan süre kadar halka + ortada tam saniye.
// Bekleme turkuaz, sayarken altın, son 2 sn kırmızı. Yalnız görünen değer değişince yeniden çizilir.
function makeCountBadge(size) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent:true, depthWrite:false, depthTest:false }));
  sp.scale.set(size, size, 1); sp.renderOrder = 5;
  return { sp, cv, tex, key: '' };
}
function drawCount(b, remain, total, running) {
  const u = Math.max(0, remain / total), n = Math.max(0, Math.ceil(remain - 1e-6));
  const key = n + ':' + Math.round(u * 48) + ':' + running;
  if (key === b.key) return; b.key = key;
  const ctx = b.cv.getContext('2d'), late = running && remain < 2;
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(12,8,34,0.78)'; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = late ? '#ff3b3b' : (running ? '#ffc93c' : '#39e6ff');
  ctx.beginPath(); ctx.arc(64, 64, 52, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); ctx.stroke();
  ctx.fillStyle = late ? '#ff6b6b' : '#ffffff';
  ctx.font = '800 72px "Baloo 2", "Fredoka", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(n), 64, 70);
  b.tex.needsUpdate = true;
}
// Fizik tarafı (sabit adımda çağrılır). Dönüş: 'shatter' → kapsül parçalandı
// Balonu patlat: elle dokunarak da olur, fitil bitince de
function popBalloon(b) {
  b.popped = true; b.group.visible = false; b.string.visible = false;
  fx.popBurst(b.x, b.y); buzz(25); sfx.pop();
  fx.ring(b.x, b.y, PAL.cyanSoft, 1.0);   // kabuk disa acilip soner
}

export function stepItems(dt) {
  let lifted = false;
  for (const it of S.items) {
    if (it.type === 'balloon') {
      if (it.popped) continue;
      if (!it.attached && Math.hypot(S.capsulePt.x - it.x, S.capsulePt.y - it.y) < ITEM.balloonAttachR) { it.attached = true; buzz(15); sfx.attach(); }
      if (it.attached) {
        it.x = S.capsulePt.x; it.y = S.capsulePt.y + 1.0; lifted = true;
        if (it.fuse) { it.fuseT -= dt; if (it.fuseT <= 0) { popBalloon(it); lifted = false; } }   // fitil bitti: balon kendi patlar
      }
    } else if (it.type === 'jet') {
      if (it.timer > 0) { it.timer -= dt;
        const rx = S.capsulePt.x - it.x, ry = S.capsulePt.y - it.y, along = rx*it.dx + ry*it.dy, perp = Math.abs(rx*it.dy - ry*it.dx);
        if (along > 0 && along < ITEM.jetRange && perp < 0.8 + along * 0.3) {   // jet akımı: hızı akım yönüne doğru harmanla ("akıma binme")
          const k = Math.min(1, ITEM.jetBlend * dt), vx = S.capsulePt.x - S.capsulePt.px, vy = S.capsulePt.y - S.capsulePt.py;
          const tx = it.dx * ITEM.jetSpeed * dt, ty = it.dy * ITEM.jetSpeed * dt;
          S.capsulePt.px = S.capsulePt.x - (vx + (tx - vx) * k); S.capsulePt.py = S.capsulePt.y - (vy + (ty - vy) * k); } }
    } else if (it.type === 'magnet') {
      if (!it.on) continue;
      const dx = it.x - S.capsulePt.x, dy = it.y - S.capsulePt.y, d = Math.hypot(dx, dy) || 1e-6;
      if (it.hold && d < 1.0) {   // sabırsız ped: kapsül üstündeyken sayar, bitince kendisi bırakır
        it.holding = true; it.holdT -= dt;
        if (it.holdT <= 0) { it.holdT = 0; it.on = false; it.holding = false; buzz(15); sfx.magnet(false); continue; }
      }
      if (d > ITEM.magnetRange) continue;
      const k = 1 - d / ITEM.magnetRange;                        // merkeze yaklaştıkça güçlenir
      const damp = Math.max(0, 1 - ITEM.magnetDrag * k * dt);    // alan kapsülü yavaşlatır (yakalama)
      S.capsulePt.px = S.capsulePt.x - (S.capsulePt.x - S.capsulePt.px) * damp;
      S.capsulePt.py = S.capsulePt.y - (S.capsulePt.y - S.capsulePt.py) * damp;
      const f = ITEM.magnetForce * k * dt * dt;                  // Verlet'te ivme = konuma dt² eklemek
      S.capsulePt.x += (dx / d) * f; S.capsulePt.y += (dy / d) * f;
    } else if (it.type === 'planet') {
      const c = S.capsulePt, nx0 = c.x - it.x, ny0 = c.y - it.y, d = Math.hypot(nx0, ny0) || 1e-6;
      if (d < it.range) {
        const k = 1 - d / it.range;
        c.y -= GRAVITY * k * dt * dt;                                  // kuyu içinde dünya yerçekimi zayıflar (uzay hissi)
        const a = it.pull * (0.25 + 0.75 * k);                          // merkeze yaklaştıkça güçlenen çekim (menzil boyunca hissedilir)
        c.x -= (nx0 / d) * a * dt * dt; c.y -= (ny0 / d) * a * dt * dt;
      }
      if (d < it.r + 0.3) return 'shatter';   // yüzeye çarpmak = kayıp (gezegen hem araç hem tehlike)
    } else if (it.type === 'drone') {
      const c = S.capsulePt, ox = it.x, oy = it.y;
      if (it.stun > 0) it.stun -= dt;
      const free = !S.ropes.some(r => r.alive);          // ipe asili kapsulu calamaz
      const orb = it.cx !== undefined;
      const tx = orb ? it.cx + Math.cos(it.oang) * it.r : it.ax + (it.bx - it.ax) * it.t;
      const ty = orb ? it.cy + Math.sin(it.oang) * it.r : it.ay + (it.by - it.ay) * it.t;
      const gx = c.x, gy = c.y + 0.55, gd = Math.hypot(gx - it.x, gy - it.y) || 1e-6;
      if (it.mode === 'hold') {                          // calip YANA kaciyor (Bex'dan uzaga), ekrandan cikarsa kayip
        it.x += it.fleeDir * ITEM.droneFlee * dt;
        it.y += Math.sin(S.game.timer * 6) * 0.25 * dt;  // hafif salinim (canli dursun)
      } else if (it.stun > 0) {
        it.y -= 0.6 * dt;                                // sersemken hafifce suzuluyor
      } else if (free && gd < ITEM.droneDetect) {        // kapsulu gordu: pesine dusuyor
        it.mode = 'chase';
        const st = Math.min(gd, ITEM.droneChase * dt);
        it.x += (gx - it.x) / gd * st; it.y += (gy - it.y) / gd * st;
      } else {
        const bd = Math.hypot(tx - it.x, ty - it.y);
        if (bd > 0.08) {                                 // devriye hattina geri don
          it.mode = 'return';
          const st = Math.min(bd, it.speed * 1.6 * dt);
          it.x += (tx - it.x) / bd * st; it.y += (ty - it.y) / bd * st;
        } else {
          it.mode = 'patrol';
          if (orb) orbitStep(it, dt);                    // çember üstünde döner
          else {
            it.t += it.dir * it.speed * dt / it.len;     // a -> b -> a gidip gelir
            if (it.t >= 1) { it.t = 1; it.dir = -1; } else if (it.t <= 0) { it.t = 0; it.dir = 1; }
            it.x = it.ax + (it.bx - it.ax) * it.t; it.y = it.ay + (it.by - it.ay) * it.t;
          }
        }
      }
      const dvx = it.x - ox, dvy = it.y - oy;
      if (it.mode === 'hold') {                          // kapsul kiskacta: dronla birlikte gider
        c.x = it.x; c.y = it.y - 0.62; c.px = c.x - dvx; c.py = c.y - dvy;
      } else if (it.stun <= 0 && free && Math.hypot(c.x - it.x, c.y - (it.y - 0.5)) < ITEM.droneGrabR + 0.3) {
        it.mode = 'hold'; it.holding = true; it.fleeDir = Math.sign(it.x - S.GOAL.x) || it.dir;   // hedefin tersine kacar
        buzz([30, 40, 60]); sfx.steal();
      }
    } else if (it.type === 'portal') {
      if (it.cool > 0) { it.cool -= dt; continue; }
      if (S.ropes.some(r => r.alive)) continue;          // ipe asılıyken portal çalışmaz (önce ipi kes)
      const c = S.capsulePt;
      for (const [fx0, fy0, tx, ty] of [[it.ax, it.ay, it.bx, it.by], [it.bx, it.by, it.ax, it.ay]]) {
        if (Math.hypot(c.x - fx0, c.y - fy0) > ITEM.portalR) continue;
        const vx = c.x - c.px, vy = c.y - c.py;          // hız korunur, yalnızca konum değişir
        c.x = tx; c.y = ty; c.px = tx - vx; c.py = ty - vy;
        it.cool = ITEM.portalCool; fx.popBurst(fx0, fy0); fx.popBurst(tx, ty); buzz(20); sfx.portal();
        break;
      }
    } else if (it.type === 'spike') {
      if (it.cx !== undefined) orbitStep(it, dt);
      else if (it.speed) {   // surukleniyor: a -> b -> a (dron devriyesi gibi, ama yavas ve sessiz)
        it.t += it.dir * it.speed * dt / it.len;
        if (it.t >= 1) { it.t = 1; it.dir = -1; } else if (it.t <= 0) { it.t = 0; it.dir = 1; }
        it.x = it.ax + (it.bx - it.ax) * it.t; it.y = it.ay + (it.by - it.ay) * it.t;
      }
      if (Math.hypot(S.capsulePt.x - it.x, S.capsulePt.y - it.y) < ITEM.spikeR + 0.3) return 'shatter';
    } else if (it.type === 'crawler') {
      if (it.gone) continue;
      const r = S.ropes.find(q => q.idx === it.rope);
      if (!r || !r.alive) { knockCrawler(it); continue; }   // ip kesildi: tutunacak yeri kalmadı
      it.timer += dt;
      if (it.timer > it.delay) it.u += it.speed * dt / (r.restLen * ROPE.segments);
      if (it.u >= 1) { it.u = 1; placeCrawler(it, r); return 'stolen'; }
      placeCrawler(it, r);
    } else if (it.type === 'rail') {
      it.timer += dt;
      if (it.cx !== undefined) { const a = it.ang0 + it.spinR * it.timer; it.x = it.cx + Math.cos(a) * it.r; it.y = it.cy + Math.sin(a) * it.r; }
      else { const ph = (it.timer * it.speed / it.len) % 2, u = ph < 1 ? ph : 2 - ph;   // gidip gelir
        it.x = it.hx0 + (it.tx - it.hx0) * u; it.y = it.hy0 + (it.ty - it.hy0) * u; }
      for (const r of S.ropes) if (r.hook === it.hook) {   // kancaya bağlı ipin sabit ucu kancayla gider (kesik parçası da)
        r.anchor.x = it.x; r.anchor.y = it.y; const p = r.points[0]; p.x = p.px = it.x; p.y = p.py = it.y; }
    } else if (it.type === 'wind') {
      const c = S.capsulePt;
      if (c.x > it.x1 && c.x < it.x2 && Math.abs(c.y - it.yc) < it.h / 2) {
        const vx = (c.x - c.px) / dt, k = Math.min(1, ITEM.windBlend * dt);
        c.px = c.x - (vx + (it.speed - vx) * k) * dt;   // yalnız yatay hız değişir (Verlet: hız = x - px)
      }
    } else if (it.type === 'meteor') {
      it.timer += dt; it.phase = 'idle';
      const tt = it.timer - it.delay;
      if (tt >= 0) {
        const n = Math.floor(tt / it.every), c = tt - n * it.every;
        if (c < it.warn) it.phase = 'warn';
        else if (c < it.warn + it.fly && it.broken !== n) {
          const u = (c - it.warn) / it.fly; it.phase = 'fly'; it.cyc = n;
          it.x = it.ax + (it.bx - it.ax) * u; it.y = it.ay + (it.by - it.ay) * u;
          if (Math.hypot(S.capsulePt.x - it.x, S.capsulePt.y - it.y) < ITEM.meteorR + 0.3) return 'shatter';
        }
      }
    } else if (it.type === 'grab') {
      if (it.used) continue;
      const d = Math.hypot(S.capsulePt.x - it.x, S.capsulePt.y - it.y);
      if (d < it.r) {   // alana girdi: ip su anki mesafe uzunlugunda, kapsulun hizi korunur -> salinim
        it.used = true; S.newRopes.push({ x: it.x, y: it.y, len: Math.max(0.5, d) });
        fx.popBurst(it.x, it.y); buzz(18); sfx.attach();
      }
    } else if (it.type === 'laser') {
      it.timer += dt; const cyc = it.on + it.off; it.active = (it.timer % cyc) < it.on;
      if (it.sweep) sweepAngle(it);
      if (it.active && segDist(S.capsulePt, { x: it.ax, y: it.ay }, { x: it.bx, y: it.by }) < ITEM.laserR) return 'shatter';
    }
  }
  return lifted ? 'lifted' : null;
}
// Dokunma: balon patlat / jet ateşle (48 px dokunma alanı ≈ ITEM.tapR dünya birimi)
export function tapItem(w) {
  let best = null, bd = Infinity;
  for (const it of S.items) {
    if (it.type !== 'balloon' && it.type !== 'jet' && it.type !== 'magnet' && it.type !== 'drone' && it.type !== 'meteor' && it.type !== 'crawler') continue;
    if (it.type === 'crawler' && (it.gone || !it.placed)) continue;
    if (it.type === 'balloon' && it.popped) continue;
    if (it.type === 'meteor' && it.phase !== 'fly') continue;
    const tapR = Math.max(ITEM.tapR, 30 * worldUnitsPerPixel() + 0.5) + (it.type === 'meteor' ? 0.35 : 0);   // hareketli hedef: biraz daha cömert   // 48 px'lik parmak alanı + nesne yarıçapı
    const d = Math.hypot(w.x - it.x, w.y - it.y); if (d < tapR && d < bd) { bd = d; best = it; }
  }
  if (!best) return false;
  S.game.acts++;   // hamle sayaci (Kusursuz rozeti)
  if (best.type === 'crawler') knockCrawler(best);   // ipten at
  else if (best.type === 'meteor') {   // parçala: bu tur bir daha gelmez
    best.broken = best.cyc; best.phase = 'idle';
    fx.popBurst(best.x, best.y); fx.popBurst(best.x + best.dx * 0.4, best.y + best.dy * 0.4); buzz([20, 30, 40]); sfx.smash();
    fx.embers(best.x, best.y); S.game.shake = Math.max(S.game.shake, 0.3);   // turuncu korlar + kisa sarsinti
  } else if (best.type === 'balloon') popBalloon(best);
  else if (best.type === 'jet') { best.timer = ITEM.jetTime; buzz(20); sfx.jet(); }
  else if (best.type === 'magnet') { best.on = !best.on; buzz(15); sfx.magnet(best.on);   // pedi aç/kapat
    fx.ring(best.x, best.y, best.on ? PAL.violet : PAL.cyan, best.on ? 1.2 : 2.2); }        // birakirken genis turkuaz dalga
  else if (best.type === 'drone') {   // hirsiza dokun: kapsulu birakir ve bir sure sersemler
    best.stun = ITEM.droneStun;
    if (best.mode === 'hold') { best.mode = 'return'; best.holding = false; fx.popBurst(best.x, best.y - 0.5);
      S.capsulePt.px = S.capsulePt.x; S.capsulePt.py = S.capsulePt.y; }   // kiskac acilir: kapsul dumduz duser
    else best.mode = best.mode === 'patrol' ? 'patrol' : 'return';
    buzz(25); sfx.drop();
  }
  return true;
}
// Görsel tarafı (her karede)
export function renderItems(t, dt) {
  for (const it of S.items) {
    if (it.type === 'balloon') {
      if (it.popped) continue;
      const bob = it.attached ? 0 : Math.sin(t * 1.6 + it.phase) * 0.12;
      it.group.position.set(it.x, it.y + bob, 0); it.group.rotation.y = t * 0.4; it.rim.rotation.x = t * 0.7;
      const sc = 1 + Math.sin(t * 3 + it.phase) * 0.03; it.group.scale.set(sc, 1/sc * 1.02, sc);
      if (it.attached) { it.string.visible = true; const q = it.strPts;
        q[0].x = it.x; q[0].y = it.y - 0.5; q[1].x = capsule.position.x; q[1].y = capsule.position.y + 0.5;
        writeTube(it.string.geometry, 0, q, 0, 2, 0.02); }
      if (it.fuse) drawFuse(it);
      if (it.fuse && it.attached) {   // fitil yanıyor: renk turkuazdan kırmızıya döner, sonda nabız + titreme
        const u = Math.max(0, it.fuseT / it.fuse);
        it.rim.material.color.setRGB(1 - u * 0.38, 0.35 + u * 0.56, u * 0.86);
        it.halo.material.color.setRGB(1 - u * 0.78, 0.25 + u * 0.65, u * 1.0);
        // son saniyelerde hale hızlanan bir nabızla atar (uzaktan da fark edilsin)
        const pulse = 1 + Math.sin(t * (6 + (1 - u) * 22)) * (0.12 + (1 - u) * 0.3);
        it.halo.scale.set(2 * pulse, 2 * pulse, 1);
        it.halo.material.opacity = 0.25 + (1 - u) * 0.45;
        if (it.fuseT < 1.2) { const k = 0.05 * (1.2 - it.fuseT);
          it.group.position.x += (Math.random() - 0.5) * k; it.group.position.y += (Math.random() - 0.5) * k; }
      }
    } else if (it.type === 'jet') {
      const on = it.timer > 0; it.ring.material = on ? itemMats.jetGlow : itemMats.jetGlow; it.ring.scale.setScalar(on ? 1.25 : 1);
      it.flames.forEach((sp, k) => { if (!on) { sp.material.opacity *= 0.85; return; }
        const d = 0.9 + ((t * 6 + k * 0.4) % 3.2); sp.position.set(it.x + it.dx * d + (Math.random()-0.5)*0.2, it.y + it.dy * d + (Math.random()-0.5)*0.2, 0.1);
        sp.scale.setScalar(0.35 + d * 0.18); sp.material.opacity = Math.max(0, 0.9 - d * 0.25); });
    } else if (it.type === 'magnet') {
      it.padRot.rotation.z = it.on ? t * 0.9 : it.padRot.rotation.z * 0.98;
      if (it.hb) { drawCount(it.hb, it.holdT, it.hold, it.on && !!it.holding); it.hb.sp.visible = it.holdT > 0; }   // bıraktıktan sonra rozet kaybolur
      const near = Math.hypot(S.capsulePt.x - it.x, S.capsulePt.y - it.y) < ITEM.magnetRange;
      it.core.material.emissiveIntensity = it.on ? (near ? 2.2 : 1.3) : 0.15;
      it.core.scale.setScalar(it.on ? 1 + Math.sin(t * 5 + it.phase) * 0.06 : 0.94);
      it.halo.material.opacity = it.on ? 0.25 + (near ? 0.2 : 0) : 0.05;
      it.rings.forEach((r, k) => {   // halkalar içeriden dışarı doğru akar
        const u = ((t * 0.55 + k / 3) % 1);
        const s2 = 1.1 + u * (ITEM.magnetRange - 1.1);   // pedin dışından menzil sınırına
        r.scale.setScalar(s2); r.material.opacity = it.on ? (1 - u) * (near ? 0.55 : 0.3) : 0;
      });
    } else if (it.type === 'planet') {
      it.ball.rotation.y += dt * 0.35; it.ring.rotation.z = t * 0.25;
      const inside = Math.hypot(S.capsulePt.x - it.x, S.capsulePt.y - it.y) < it.range;
      it.well.material.opacity = inside ? 0.3 + Math.sin(t * 3) * 0.1 : 0.16;   // kapsül kuyudayken sınır parlar
      it.well.rotation.z = t * 0.15;
    } else if (it.type === 'drone') {
      it.group.position.set(it.x, it.y + Math.sin(t * 5 + (it.ax ?? it.cx)) * 0.04, 0);
      const spin = it.stun > 0 ? 4 : 26;
      it.rotors.forEach((r, k) => { r.rotation.z = t * spin * (k ? -1 : 1); r.material.opacity = it.stun > 0 ? 0.25 : 0.75; });
      it.group.rotation.z = -(it.x - (it.px0 ?? it.x)) * 2.2;   // gittigi yone dogru hafif yatar
      it.px0 = it.x;
      it.eye.material.emissiveIntensity = it.mode === 'hold' ? 1.6 + Math.sin(t * 20) * 0.8 : (it.stun > 0 ? 0.3 : 1.3);
      it.alarm.material.opacity = it.mode === 'hold' ? 0.35 + Math.sin(t * 18) * 0.25 : 0;
      it.claws.forEach(({ cl, sign }) => { cl.rotation.z = sign * (it.mode === 'hold' ? 0.05 : 0.35); });   // kapkacta kiskac kapanir
      // Sersemleme: basinin ustunde donen 3 kucuk yildiz (cizgi film "sersem" isareti)
      const dz = it.stun > 0;
      it.dizzy.forEach((sp, k) => { sp.visible = dz; if (!dz) return;
        const a = t * 7 + k * Math.PI * 2 / 3;
        sp.position.set(Math.cos(a) * 0.38, 0.5 + Math.sin(a) * 0.1, Math.sin(a) * 0.3);
        sp.material.opacity = Math.min(1, it.stun * 3); });
    } else if (it.type === 'portal') {
      for (const end of [it.A, it.B]) {
        end.swirl.forEach((r, k) => { r.rotation.z = t * (1.6 + k * 0.9) * (k % 2 ? -1 : 1); r.scale.setScalar(1 + Math.sin(t * 3 + k) * 0.12); });
        end.m.rotation.z = Math.sin(t * 0.6) * 0.15;
      }
    } else if (it.type === 'spike') {
      it.group.rotation.z += it.spin * dt; it.group.rotation.x = Math.sin(t * 0.8) * 0.3;
      if (it.speed || it.cx !== undefined) it.group.position.set(it.x, it.y, 0);   // surukleniyor / yörüngede
    } else if (it.type === 'crawler') {
      if (it.gone) continue;
      it.placed = true;
      it.group.position.set(it.x, it.y, 0.15); it.group.rotation.z = (it.dirA ?? -Math.PI / 2) + Math.PI / 2;   // baş ipin aşağısına
      const moving = it.timer > it.delay;
      it.legs.forEach(({ leg, sx, row }) => { leg.rotation.z = sx * (1.2 + Math.sin(t * (moving ? 18 : 4) + row * 2) * 0.35); });
      it.glow.material.opacity = 0.35 + Math.sin(t * 6) * 0.1 + it.u * 0.35;   // yaklaştıkça parlar
    } else if (it.type === 'rail') {
      const h = hookMeshes[it.hook]; if (h) h.position.set(it.x, it.y, 0);
    } else if (it.type === 'wind') {
      it.tex.offset.x = t * Math.abs(it.speed) / 1.6 % 1;   // oklar rüzgâr yönünde akar (ters kuşakta doku döndürülmüş, yön kendiliğinden çevrilir)
      it.arrows.material.opacity = 0.32 + Math.sin(t * 2 + it.yc) * 0.08;
    } else if (it.type === 'meteor') {
      const fly = it.phase === 'fly', warn = it.phase === 'warn';
      it.rock.visible = fly;
      if (fly) { it.rock.position.set(it.x, it.y, 0); it.rock.rotation.z += dt * 5; it.rock.rotation.x += dt * 3; }
      it.tail.forEach((sp, k) => { if (!fly) { sp.material.opacity = 0; return; }
        const d = 0.3 + k * 0.3; sp.position.set(it.x - it.dx * d + (Math.random() - 0.5) * 0.08, it.y - it.dy * d + (Math.random() - 0.5) * 0.08, 0.05);
        sp.scale.setScalar(1.0 - k * 0.08); sp.material.opacity = 0.8 * (1 - k / it.tail.length); });
      const blink = 0.5 + 0.5 * Math.sin(t * 22);
      it.beam.material.opacity = warn ? 0.2 + 0.45 * blink : (fly ? 0.1 : 0.04);   // boşta çok silik: hat nerede, hep belli
      it.mark.material.opacity = warn ? 0.4 + 0.5 * blink : 0; it.mark.scale.setScalar(warn ? 1.2 + blink * 0.6 : 1);
      if (warn && !it.warned) { it.warned = true; sfx.meteorWarn(); } if (!warn) it.warned = false;
    } else if (it.type === 'grab') {
      it.node.rotation.y = t * 1.2 + it.phase;
      if (it.used) it.fadeU = Math.max(0, it.fadeU - dt * 2.5);
      it.edge.material.opacity = (0.8 + Math.sin(t * 3 + it.phase) * 0.15) * it.fadeU;
      it.rings.forEach((r, k) => { const u = ((t * 0.5 + k / 3) % 1);
        r.scale.setScalar(it.r * (1 - u * 0.8)); r.material.opacity = u * 0.55 * it.fadeU; });
      it.halo.material.opacity = 0.3 + (1 - it.fadeU) * 0.2;
    } else if (it.type === 'laser') {
      const k = it.active ? 0.85 + Math.sin(t * 40) * 0.15 : 0; it.beam.material.opacity = k; it.glow.material.opacity = k * 0.3;
      const wT = it.stealth ? 0.6 : 0.35;   // gizli lazerin uyarısı daha uzun: oyuncu hattı görsün
      const warn = !it.active && ((it.timer % (it.on + it.off)) > it.on + it.off - wT);   // açılmadan önce uyarı titremesi
      it.beam.material.opacity = warn ? 0.25 + Math.sin(t * 50) * 0.2 : it.beam.material.opacity;
      if (it.stealth) it.nodes.forEach(n => { n.visible = it.active || warn; });
      if (it.sweep) { it.arm.rotation.z = it.ang; it.tip.material.opacity = it.active ? 0.6 + Math.sin(t * 30) * 0.2 : 0; }
      if (warn && !it.warned) { it.warned = true; sfx.laserWarn(); } if (!warn) it.warned = false;
    }
  }
}

