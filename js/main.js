import * as THREE from 'three';
import { WORLD_W, WORLD_H, FIXED_DT, ROPE, ITEM, STAR_RADIUS, SLOW } from './config.js';
import { LEVELS, CHAPTERS, chapterOf, chapterEndAt, nextChapterStart } from './levels.js';
import { makeDaily, dailyKey, dailyLabel } from './daily.js';
import { initEditor, openEditor, savedLevel } from './editor.js';
import { S } from './state.js';
import { progress, saveProgress, bestStars, dailyStars, isUnlocked } from './save.js';
import { statsSession, statsStart, statsEnd, statsReport, statsReset } from './stats.js';
import { sfx, buzz, music, audioState } from './audio.js';
import { makePoint, Rope, integratePoint, segDist } from './physics.js';
import { renderer, scene, camera, camBase, fitCamera, starLayers, nebula, setBackdrop, capsule, capFx, updateCapsuleFx, hookMeshes, buildHooks, applyLevelGoal, ropeMat, makeRopeGeo, updateRopeMesh, swipe, fx, updateBex, bexHoldPoint, bexCorePoint, resetBexLaunch, updateStorm, resetBexReact } from './scene.js';
import { buildStars, collectStar, updateStars } from './stars.js';
import { buildItems, stepItems, tapItem, renderItems } from './items.js';
import { ui, uiHint, uiHideHint, uiShowWin, uiShowLose, uiShowFinale, uiHideFinale, showLevelSelect, selectEl, showMenu, hideMenu, showBadges, hideBadges, badgesEl, showMission, hideMission, showUnlock, hideUnlock } from './ui.js';
import { isLockedByStore } from './store.js';
import { isPointerActive, worldToScreen } from './input.js';
import { showGate } from './gate.js';
import { irisTo, irisBusy } from './transition.js';
import { App } from '@capacitor/app';

function loadLevel(i) {
  S.daily = null; S.custom = false;
  S.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, i)); S.LEVEL = LEVELS[S.levelIndex];
  setBackdrop(chapterOf(S.levelIndex));   // evrenin göğü
  startLevel(`Level ${S.levelIndex + 1} · ${S.LEVEL.name}`);
}
// Günlük seviye: tarihten üretilir, o gün herkeste aynıdır
function loadDaily(key = dailyKey()) {
  S.daily = key; S.custom = false; S.LEVEL = makeDaily(key);
  startLevel(`Daily · ${dailyLabel(key)}`);
}
// Kendi bolumun: editorden gelen ya da kaydedilmis seviye
function loadCustom(lv, editing) {
  S.daily = null; S.custom = true; S.LEVEL = lv;
  startLevel(editing ? 'Editor' : 'My level');
  if (editing) S.game.state = 'edit';   // fizik dursun, dokunuslar editore gitsin
}
initEditor({
  rebuild: lv => loadCustom(lv, true),
  test: lv => loadCustom(lv, false),
  stop: () => loadLevel(S.levelIndex),
});
function startLevel(hudText) {
  if (!S.daily && !S.custom && !menuBackdrop) statsStart(S.levelIndex);   // istatistik: deneme (menü arka planı sayılmaz)
  hideMenu();   // bolum acilinca menu kapanir, muzik o gezegenin parcasina gecer (gunluk/editor: Ay dokusu)
  music.play(S.daily || S.custom ? 'game' : (chapterOf(S.levelIndex).music || 'game'));
  S.STAR_POS = S.LEVEL.stars; buildHooks(); applyLevelGoal();
  document.getElementById('hudSub').textContent = hudText;
  resetLevel();
  uiHint(S.editing ? '' : S.LEVEL.hint);   // düzenlerken ipucu balonu araç çubuğunu kapatmasın
  S.game.zoomIn = 1;   // seviye başı: kameradan yumuşak yaklaşma
}
function resetLevel() {
  resumeGame();   // yeni deneme hep duraklatılmamış başlar (kart kapanır, müzik eski sesine döner)
  for (const m of S.ropeMeshes) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); }
  S.ropes = []; S.ropeMeshes = []; S.newRopes = [];
  buildItems();   // eski nesneleri (balon ipi, alevler, yorunge izi dahil) kendisi siler
  S.capsulePt = makePoint(S.LEVEL.capsule[0], S.LEVEL.capsule[1]);
  for (const r of S.LEVEL.ropes) { const [hx, hy] = S.LEVEL.hooks[r.hook]; const rp = new Rope({ x: hx, y: hy }, S.capsulePt, r.len); rp.hook = r.hook; rp.idx = S.LEVEL.ropes.indexOf(r); addRope(rp); }   // rp.idx: kemirgen ipini bulsun   // rp.hook: raylı kanca ipini bulsun
  S.prev = { x: S.capsulePt.x, y: S.capsulePt.y };
  capsule.visible = true; capsule.scale.setScalar(1);
  S.game.finale = -1; uiHideFinale(); resetBexLaunch();   // final sahnesi kapali baslar
  buildStars();
  S.game.state = 'play'; S.game.timer = 0; S.game.acts = 0; S.game.slow = false; S.game.slowE = 1;
  S.game.hitstop = 0; S.game.impact = 0; S.game.catchT = -1;   // vurus anlari (Asama 2)
  S.game.nearMiss = 0; resetBexReact(); document.querySelectorAll('.closeTxt').forEach(el => el.remove());   // Asama 3
  S.game.runId = (S.game.runId || 0) + 1;   // her deneme yeni kimlik: gecikmeli sesler/efektler eski denemeye ait mi?
  S.game.clock = S.LEVEL.time || 0; S.game.clockShown = -1;   // teslim sayacı (Jüpiter): bölümde `time` varsa geri sayar
  ui.panel.classList.remove('show'); ui.card.classList.remove('win'); ui.card.classList.remove('lose');
}
function winLevel() {
  S.game.state = 'win'; S.game.timer = 0; uiHideHint();
  // kapsul kaybolmuyor: Bex onu yakaliyor ve kutlamada havaya kaldiriyor (bkz. frame)
  fx.confetti(S.GOAL.x, S.GOAL.y);
  const n = S.stars.filter(s => s.taken).length;
  buzz([40, 40, 80]); sfx.win(n); S.game.zoomPunch = 1;
  S.game.hitstop = 0.05; S.game.impact = 0.3;   // "son vurus": teslim ani bir an durur, sonra kisa agir cekim
  const par = S.LEVEL.par || 1;                      // gereken en az hamle (kesim + dokunus)
  const flawless = n === 3 && S.game.acts <= par;   // 3 yildiz + fazladan hamle yok
  if (S.daily) progress['dly' + S.daily] = Math.max(dailyStars(S.daily), n);
  else if (!S.custom) {   // kendi bolumun: ilerlemeye yazilmaz
    progress[S.levelIndex] = Math.max(bestStars(S.levelIndex), n); progress['done' + S.levelIndex] = true;
    if (flawless) progress['flaw' + S.levelIndex] = true;
    if (S.levelIndex === 0) progress.tutorDone = true;   // hareketi öğrendi, el bir daha çıkmaz
  }
  saveProgress();
  if (!S.daily && !S.custom) statsEnd(S.levelIndex, true, n);
  const chEnd = (!S.daily && !S.custom) ? chapterEndAt(S.levelIndex) : null;
  if (chEnd) { startFinale(chEnd); return; }   // evrenin son bolumu: kart yerine kapanis sahnesi
  uiShowWin(n, flawless);
  if (S.daily) ui.btn.textContent = 'All levels';
  setTimeout(() => { if (S.game.state !== 'win') return; ui.panel.classList.add('show');
    // Kart yildizlari tek tek duserken sesleri: CSS'teki starPop gecikmesi (.45s + i*.16s) + tepe ani (~%60)
    const run = S.game.runId;
    for (let i = 0; i < 3; i++) setTimeout(() => { if (S.game.state === 'win' && S.game.runId === run) sfx.cardStar(i, i < n); }, 780 + i * 160);
  }, 700);
}
// Final sahnesi: dev tebrik yazisi + Bex tam enerjiyle dolup uzaya suzuluyor
function startFinale(ch) {
  S.game.finale = 0; S.game.finaleCh = ch; music.stop(1.2); sfx.finale(); buzz([40, 60, 40, 60, 140]);
  const last = Math.min(ch.to, LEVELS.length - 1);
  let total = 0; for (let i = ch.from; i <= last; i++) total += bestStars(i);   // o evrenin yildizlari
  uiShowFinale(ch, total, (last - ch.from + 1) * 3);
  setTimeout(() => { if (S.game.finale >= 0) sfx.charge(); }, 250);                      // enerji dolumu
  setTimeout(() => { if (S.game.finale >= 0) { sfx.launch(); buzz([30, 40, 180]); } }, 1500);   // kalkis
}
// ---------- ANA MENÜ ----------
// Menude fizik durur (S.game.state = 'menu'); arkada bolum 1 donmus halde durur.
let fromMenu = false;   // seviye ekrani menuden mi acildi (Close nereye donecek)
// Bolume gecislerde daire gecisi (js/transition.js). Yeniden baslatma ve test kancasi gecissiz kalir.
const pickLevel = i => irisTo(() => loadLevel(i));
const pickDaily = () => irisTo(() => loadDaily());
function openLevels() { showLevelSelect(pickLevel, pickDaily, openEditor, () => loadCustom(savedLevel(), false)); }
// Bolume gec. Satin alma kilidindeyse "tam surum" karti acilir (docs/satin-alma-plani.md Adim 2);
// kart kapatilirsa menuye donulur, satin alinirsa bolum acilir. Sirali kilitteyse bolum ekranina dusulur.
function goLevel(i) {
  if (isLockedByStore(i)) {
    showUnlock({ onClose: () => { if (S.game.state !== 'menu') openMenu(); }, onUnlocked: () => irisTo(() => loadLevel(i)) });
    return;
  }
  if (!isUnlocked(i)) { openLevels(); return; }
  loadLevel(i);
}
// Siradaki bolume gecis: kilitliyse daire gecisi olmadan kart acilir (kartin arkasinda sahne degismesin)
const goNext = i => (isLockedByStore(i) ? goLevel(i) : irisTo(() => goLevel(i)));
let menuBackdrop = false;   // menu arka planinda Bolum 1 yukleniyor; bu bir "deneme" degil
function openMenu() {
  menuBackdrop = true; loadLevel(0); menuBackdrop = false;   // arka plan sahnesi (donuk)
  S.game.state = 'menu'; fromMenu = false; music.play('menu');
  ui.panel.classList.remove('show'); selectEl.classList.remove('show'); uiHideFinale(); uiHint(''); hideUnlock();
  showMenu({
    onPlay: pickLevel,
    onDaily: pickDaily,
    onLevels: () => { fromMenu = true; hideMenu(); openLevels(); },
    onEditor: () => { hideMenu(); openEditor(); },
    onBadges: () => { hideMenu(); showBadges(); },   // menu kapanir: #menu z-index 8, rozet ekraninin ustunde kalirdi
  });
}
document.getElementById('finaleBtn').addEventListener('click', () => {
  const ch = S.game.finaleCh, next = ch ? nextChapterStart(ch) : null;
  uiHideFinale(); S.game.finale = -1;
  if (!ch) { openMenu(); return; }
  // Kapanıştan sonra KENDİ ekranı: rozet kazanıldı + sıradaki gezegen (her görev sonunda)
  const last = Math.min(ch.to, LEVELS.length - 1);
  let total = 0; for (let i = ch.from; i <= last; i++) total += bestStars(i);
  showMission(ch, total, (last - ch.from + 1) * 3, () => {
    if (next === null) { openMenu(); return; }
    // Kaotik evrene geçişte uyarı sahnesi: bir kez, sonra doğrudan geçilir
    const nch = CHAPTERS[CHAPTERS.indexOf(ch) + 1], key = 'gate' + CHAPTERS.indexOf(nch);
    if (nch && nch.gate && !progress[key]) {
      progress[key] = true; saveProgress();
      showGate(nch.gate, () => goLevel(next), nch.medal);   // goLevel: satin alma kilidini atlamasin
      return;
    }
    goNext(next);
  });
});
function shatterCapsule() {
  capsule.visible = false; fx.shatter(S.capsulePt.x, S.capsulePt.y); sfx.shatter();
  loseLevel('shatter');
}
function loseLevel(reason) {
  S.game.state = 'lose'; S.game.timer = 0; S.game.shake = 1; S.game.loseReason = reason || 'drift'; uiHideHint();
  if (!S.daily && !S.custom) statsEnd(S.levelIndex, false, 0);   // istatistik: kayip
  ui.flash.style.transition = 'none'; ui.flash.style.opacity = 0.35;
  requestAnimationFrame(() => { ui.flash.style.transition = 'opacity .5s'; ui.flash.style.opacity = 0; });
  buzz(120); if (reason !== 'shatter') sfx.lose();
  uiShowLose();
  setTimeout(() => { if (S.game.state === 'lose') ui.panel.classList.add('show'); }, 400);
}
ui.btn.addEventListener('click', () => {
  if (S.game.state === 'win' && S.daily) openLevels();
  else if (S.game.state === 'win' && S.levelIndex < LEVELS.length - 1) goNext(S.levelIndex + 1);
  else if (S.game.state === 'win') openLevels();
  else resetLevel();
});
// Kartin X tusu: kart kapanir, alttaki kumanda cubugu serbest kalir
document.getElementById('cardClose').addEventListener('click', () => ui.panel.classList.remove('show'));
document.getElementById('restart').addEventListener('click', () => { const ed = S.game.state === 'edit'; resetLevel(); if (ed) S.game.state = 'edit'; });
// Oynarken bolum listesi acilirsa oyun DURUR (eskiden arkada oynamaya devam ediyordu: kapsul 3 sn'de
// kendiliginden teslim ediliyor, sayac isliyordu — 1 Oca 2027 olculdu). Kart gosterilmez, liste acilir.
document.getElementById('levelsBtn').addEventListener('click', () => { pauseGame(false); fromMenu = false; openLevels(); });
const muteBtn = document.getElementById('muteBtn');
const menuMute = document.getElementById('menuMute');
// Ses dugmeleri: emoji yerine SVG ikon (css/ui.css · .ic-sound / .ic-mute), erisilebilir ad da degisir
function syncMute() { const ic = `<i class="ic ${sfx.muted ? 'ic-mute' : 'ic-sound'}" aria-hidden="true"></i>`;
  const lbl = sfx.muted ? 'Sound off' : 'Sound on';
  for (const b of [muteBtn, menuMute]) { b.innerHTML = ic; b.classList.toggle('off', sfx.muted);
    b.setAttribute('aria-label', lbl); b.setAttribute('aria-pressed', String(!sfx.muted)); } }
const toggleMute = () => { sfx.unlock(); sfx.toggle(); syncMute(); syncSoundHint(); };
muteBtn.addEventListener('click', toggleMute); menuMute.addEventListener('click', toggleMute); syncMute();
// Tarayici sesi engellediyse menude kucuk bir "dokun" ipucu goster (sessize alinmissa gosterme)
const soundHint = document.getElementById('menuSoundHint');
function syncSoundHint() { soundHint.classList.toggle('show', !audioState.ok && !sfx.muted); }
audioState.onchange = syncSoundHint; syncSoundHint();
// Her dugme (sonradan olusanlar dahil: bolum kutulari, editor araclari) basinca tik sesi + 8 ms titresim.
// Eskiden yalnizca acilista var olan dugmeler dinleniyordu; bolum kutulari sessizdi.
document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button')) { sfx.unlock(); sfx.tap(); buzz(8); } });
document.getElementById('selectClose').addEventListener('click', () => {
  selectEl.classList.remove('show');
  if (fromMenu) openMenu();
  else if (S.game.state === 'play' && S.game.paused) pauseEl.classList.add('show');   // oyundan gelindi: duraklatma kartina don
  else if (S.game.state !== 'play') resetLevel();
});
document.getElementById('selectMenu').addEventListener('click', () => { selectEl.classList.remove('show'); openMenu(); });
// Rozet ekrani: kapaninca menuye doner (menuden acildi)
document.getElementById('badgesClose').addEventListener('click', () => { hideBadges(); openMenu(); });
function addRope(r) {
  S.ropes.push(r);
  // Geometri bir kez kurulur, her karede yalniz konumlar yazilir (eskiden her kare yeni tampon aciliyordu)
  const m = new THREE.Mesh(makeRopeGeo(), ropeMat.clone()); m.material.transparent = true; m.frustumCulled = false;
  scene.add(m); S.ropeMeshes.push(m);
}

// ---------- DURAKLATMA ----------
// Yalnizca oynarken (state 'play') ve editor disinda. Duraklatinca fizik, sayac, efektler ve cizim durur;
// oyun durumu (play/win/lose) DEGISMEZ, ayri bir bayrak (S.game.paused) kullanilir. Girisler: dock'taki
// duraklat dugmesi, oynarken Levels, uygulama arka plana gecince ve Android geri tusu (handleBack).
const pauseEl = document.getElementById('pause');
let pauseDirty = false;   // duraklatilmisken ekran boyutu degisirse tek kare ciz (yoksa tuval bos kalir)
window.addEventListener('resize', () => { pauseDirty = true; });
function pauseGame(showCard = true) {
  if (S.game.state !== 'play' || S.editing) return;
  if (!S.game.paused) {
    S.game.paused = true; S.game.slow = false; document.body.classList.remove('slowmo');
    music.duck(true); uiHideHint();
    document.getElementById('pauseSub').textContent = document.getElementById('hudSub').textContent;
    document.body.classList.add('paused');
  }
  if (showCard) pauseEl.classList.add('show');
}
function resumeGame() {
  pauseEl.classList.remove('show'); document.body.classList.remove('paused');
  if (!S.game.paused) return;
  S.game.paused = false; music.duck(false);
  last = performance.now(); acc = 0;   // duraklamadaki sure fizige "birikmesin"
}
document.getElementById('pauseBtn').addEventListener('click', () => pauseGame());
document.getElementById('pauseResume').addEventListener('click', resumeGame);
document.getElementById('pauseRestart').addEventListener('click', () => resetLevel());
document.getElementById('pauseLevels').addEventListener('click', () => { pauseEl.classList.remove('show'); fromMenu = false; openLevels(); });
document.getElementById('pauseMenu').addEventListener('click', () => openMenu());

// ---------- ANDROID GERİ TUŞU ----------
// Eskiden eklenti yoktu: geri tusu hangi ekranda olursa olsun oyunu kapatiyordu. Simdi en ustteki
// katmani kapatir; oynarken duraklatir; duraklatilmisken devam ettirir; yalnizca ANA MENUDE cikar.
// Web'de geri tusu yok, ama test kancasi (window.__capsule.back) ayni yolu dener.
const isShown = id => { const e = document.getElementById(id); return !!e && e.classList.contains('show'); };
function handleBack() {
  if (irisBusy()) return;                                              // gecis suruyor
  if (isShown('stats')) { statsEl.classList.remove('show'); return; }
  if (S.editing) { document.getElementById('edClose').click(); return; }
  if (isShown('gate')) return;                                          // uyari sahnesi: dugmeyle gecilir
  if (isShown('mission')) { hideMission(); openMenu(); return; }
  if (isShown('finale')) { const f = document.getElementById('finale'); if (f.classList.contains('done')) document.getElementById('finaleBtn').click(); return; }
  if (isShown('unlock')) { document.getElementById('unlockClose').click(); return; }
  if (badgesEl.classList.contains('show')) { document.getElementById('badgesClose').click(); return; }
  if (selectEl.classList.contains('show')) { document.getElementById('selectClose').click(); return; }
  if (S.game.paused) { resumeGame(); return; }
  if (S.game.state === 'menu') { App.exitApp().catch(() => {}); return; }
  if (S.game.state === 'play') { pauseGame(); return; }
  if (ui.panel.classList.contains('show')) { ui.panel.classList.remove('show'); return; }   // sonuc karti: X gibi
  openMenu();                                                           // kart kapali kazanma/kayip ekrani
}

// ---------- GİZLİ İSTATİSTİK EKRANI ----------
// Firebase yerine: veriler yalnızca cihazda. Ana menüde yıldız sayacına 5 kez dokun.
// Testçi bu ekranın görüntüsünü gönderince hangi bölümde takıldığı görülür.
const statsEl = document.getElementById('stats');
function fmtMs(ms) { const t = Math.round(ms / 1000); return t < 60 ? t + 's' : Math.floor(t / 60) + 'd' + (t % 60) + 's'; }
function openStats() {
  const r = statsReport(LEVELS.map(l => l.name));
  const d = x => x ? new Date(x).toLocaleDateString() : '-';
  document.getElementById('statsHead').textContent =
    `${r.sessions} oturum · ${d(r.firstSeen)} → ${d(r.lastSeen)} · en son Bölüm ${r.lastLevel + 1}`;
  const rows = ['<div class="r h"><span>BÖLÜM</span><span>DENEME</span><span>KAYIP</span><span>SÜRE</span></div>'];
  for (const x of r.rows) {
    const hot = x.losses >= 3 ? ' hot' : '';   // 3+ kayıp: burada takılmışlar
    rows.push(`<div class="r${hot}"><span>${x.i + 1} ${x.name}</span><span>${x.tries}</span><span>${x.losses}</span><span>${fmtMs(x.ms)}</span></div>`);
  }
  document.getElementById('statsTable').innerHTML = rows.join('');
  statsEl.classList.add('show');
}
document.getElementById('statsClose').addEventListener('click', () => statsEl.classList.remove('show'));
document.getElementById('statsReset').addEventListener('click', () => { statsReset(); openStats(); });
document.getElementById('statsCopy').addEventListener('click', () => {
  const r = statsReport(LEVELS.map(l => l.name));
  const NL = String.fromCharCode(10);
  const txt = [`sessions=${r.sessions} lastLevel=${r.lastLevel + 1}`,
    ...r.rows.map(x => `${x.i + 1} · ${x.name} · tries=${x.tries} · lost=${x.losses} · ${fmtMs(x.ms)}`)].join(NL);
  navigator.clipboard?.writeText(txt).catch(() => {});
});
// Menüdeki yıldız sayacına 5 kez dokun
let statsTaps = 0, statsTapAt = 0;
document.getElementById('menuScore').addEventListener('click', () => {
  const now = Date.now();
  statsTaps = (now - statsTapAt < 1200) ? statsTaps + 1 : 1; statsTapAt = now;   // parmakla rahat yetissin
  if (statsTaps >= 5) { statsTaps = 0; openStats(); }
});

// ---------- ÖĞRETİCİ (Bölüm 1) ----------
// Yeni oyuncu "ipi kes" hareketini bilmiyor: ipin üzerinde kaydırmayı gösteren bir el.
// Bölüm 1 ilk kez bitirilince bir daha çıkmaz; parmak ekrandayken de gizlenir.
const tutorEl = document.getElementById('tutor');
const TUTOR_A = { x: 3.0, y: 10.6 }, TUTOR_B = { x: 6.0, y: 10.6 };   // ip x=4.5'te, yatay kaydırma
function updateTutor() {
  const on = S.levelIndex === 0 && !S.daily && !S.custom && S.game.state === 'play'
    && !progress.tutorDone && !progress.done0 && !isPointerActive() && S.ropes.some(r => r.alive);
  tutorEl.classList.toggle('show', on);
  if (!on) return;
  const a = worldToScreen(TUTOR_A.x, TUTOR_A.y), b = worldToScreen(TUTOR_B.x, TUTOR_B.y);
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
  tutorEl.style.transform = `translate(${a.x}px, ${a.y}px) rotate(${Math.atan2(dy, dx)}rad)`;
  tutorEl.style.setProperty('--len', len + 'px');
  tutorEl.firstElementChild.style.width = len + 'px';
}

// ---------- ÖĞRETİCİ DOKUNMA ELİ ----------
// Bazı bölümlerde çözüm bir nesneye DOKUNMAK (ör. hırsız dronu sersemletmek). Yeni oyuncu bunu bulamayabilir:
// bölümün `teach` alanı varsa o nesne üzerinde bir el, üç kez dokunma hareketi yapar.
// Bölümün BAŞINDA `teach.time` saniye boyunca çıkar (varsayılan 3) — bölümü daha önce bitirmiş olsan da
// çıkar, çünkü kısa ve yoldan çekiliyor. Nesneye dokunulunca (sersemleyince) hemen kaybolur.
const teachEl = document.getElementById('teach');
function updateTeach() {
  const t = !S.daily && !S.custom && S.LEVEL && S.LEVEL.teach;
  const it = t ? S.items[S.LEVEL.teach.item] : null;
  const on = !!it && S.game.state === 'play' && S.game.timer < (S.LEVEL.teach.time || 3)
    && !isPointerActive() && !(it.stun > 0) && !it.popped;
  teachEl.classList.toggle('show', on);
  if (!on) return;
  const p = worldToScreen(it.x, it.y);
  teachEl.style.transform = `translate(${p.x}px, ${p.y}px)`;
}

// ---------- KIL PAYI ("CLOSE!", Asama 3) ----------
// Kapsul bir tehlikenin carpma sinirina NM_BAND'dan yakin gecip uzaklasirsa: yazi + vuus + kisa agir cekim.
// Ayni tehlikede 2,5 sn bekleme, bolum basina en fazla 2 kez (sallanan kapsul yaziyi bikkinlik yapmasin).
// Yalnizca gorsel/ses: hicbir sey fizige yazilmaz (agir cekim fizigi yalnizca bekletir).
const NM_BAND = 0.4;
function checkNearMiss() {
  if (S.game.nearMiss >= 2) return;
  const c = S.capsulePt;
  for (const it of S.items) {
    let m;
    if (it.type === 'spike') m = Math.hypot(c.x - it.x, c.y - it.y) - (ITEM.spikeR + 0.3);
    else if (it.type === 'planet') m = Math.hypot(c.x - it.x, c.y - it.y) - (it.r + 0.3);
    else if (it.type === 'meteor' || it.type === 'laser') {
      const live = it.type === 'meteor' ? it.phase === 'fly' : it.active;
      if (!live) { it.nmIn = false; continue; }   // sonuk isina / bekleyen meteora yakinlik sayilmaz
      m = it.type === 'meteor' ? Math.hypot(c.x - it.x, c.y - it.y) - (ITEM.meteorR + 0.3)
        : segDist(c, { x: it.ax, y: it.ay }, { x: it.bx, y: it.by }) - ITEM.laserR;
    } else continue;
    if (m < NM_BAND) { if (m >= 0) it.nmIn = true; }
    else if (it.nmIn && m > NM_BAND + 0.35) {
      it.nmIn = false;
      if (S.game.timer - (it.nmAt ?? -9) > 2.5) { it.nmAt = S.game.timer; S.game.nearMiss++; nearMissFx(); }
    }
  }
}
function nearMissFx() {
  const p = worldToScreen(S.capsulePt.x, S.capsulePt.y);
  const el = document.createElement('div'); el.className = 'closeTxt';
  el.innerHTML = '<span class="t3d" data-text="CLOSE!">CLOSE!</span>';
  el.style.left = Math.max(70, Math.min(innerWidth - 70, p.x)) + 'px'; el.style.top = Math.max(90, p.y - 50) + 'px';
  el.addEventListener('animationend', () => el.remove()); document.body.appendChild(el);
  sfx.whoosh(); buzz(12);
  if (!S.perf.low) S.game.impact = Math.max(S.game.impact, 0.15);
}

function step(dt) {
  S.game.timer += dt;
  if (S.game.state !== 'play') return;
  const lifted = S.items.some(it => it.type === 'balloon' && it.attached && !it.popped);
  if (lifted) {   // balon: sabit hızla yukarı, yatayda yavaşlama, yerçekimi yok
    const vx = (S.capsulePt.x - S.capsulePt.px) * 0.985;
    S.capsulePt.px = S.capsulePt.x; S.capsulePt.py = S.capsulePt.y;
    S.capsulePt.x += vx; S.capsulePt.y += ITEM.balloonRise * dt;
  } else integratePoint(S.capsulePt, dt);
  const ev = stepItems(dt);
  if (ev === 'shatter') { shatterCapsule(); return; }
  if (ev === 'stolen') { capsule.visible = false; fx.popBurst(S.capsulePt.x, S.capsulePt.y); sfx.steal(); loseLevel('stolen'); return; }   // kemirgen kapsüle ulaştı
  if (S.LEVEL.time) {   // teslim sayacı FİZİK zamanıyla işler: zaman yavaşlatma sayacı da yavaşlatır (testte kararlı)
    S.game.clock -= dt; if (S.game.clock <= 0) { S.game.clock = 0; loseLevel('time'); return; }
  }
  checkNearMiss();
  while (S.newRopes.length) { const n = S.newRopes.shift(); addRope(new Rope({ x: n.x, y: n.y }, S.capsulePt, n.len)); }   // tutunma alani ipi
  for (const r of S.ropes) r.integrate(dt);
  for (const r of S.ropes) r.slingshot(dt);
  for (let k = 0; k < ROPE.iterations; k++) for (const r of S.ropes) r.satisfy();
  // Kesik ipler solar ve kaldırılır
  for (let i = S.ropes.length-1; i >= 0; i--) {
    const r = S.ropes[i]; if (r.alive) continue;
    r.fade -= dt * 0.9;
    if (r.fade <= 0) { scene.remove(S.ropeMeshes[i]); S.ropeMeshes[i].geometry.dispose(); S.ropeMeshes[i].material.dispose(); S.ropeMeshes.splice(i,1); S.ropes.splice(i,1); }
  }
  // Yıldız toplama
  S.stars.forEach((s, i) => { if (!s.taken && Math.hypot(S.capsulePt.x - s.x, S.capsulePt.y - s.y) < STAR_RADIUS) collectStar(s, i); });
  // Teslim kontrolü: kapsül Bex'nun bölmesine girdi mi?
  if (Math.hypot(S.capsulePt.x - S.GOAL.x, S.capsulePt.y - S.GOAL.y) < S.GOAL.radius) { winLevel(); return; }
  // Ekran dışına düştü → kayıp
  if (S.capsulePt.y < -2 || S.capsulePt.y > WORLD_H + 2.5 || S.capsulePt.x < -3 || S.capsulePt.x > WORLD_W + 3) loseLevel('drift');
}

// ---------- DÖNGÜ ----------
openMenu();   // oyun ana menuyle acilir
// Test kancaları (tests/levels.test.mjs kullanır; oyuna etkisi yok)
window.__capsule = {
  dbg: () => ({ c: { ...S.capsulePt }, state: S.game.state, paused: !!S.game.paused, finale: S.game.finale, stars: S.stars.filter(s => s.taken).length, ropes: S.ropes.map(r => r.alive), level: S.levelIndex,
    items: S.items.map(it => ({ type: it.type, x: it.x, y: it.y, mode: it.mode, on: it.on, timer: it.timer, used: it.used, phase: it.phase, ang: it.ang })) }),
  load: i => loadLevel(i),
  mem: () => ({ ...renderer.info.memory }),   // ekran karti bellegi (sekil/doku sayisi): sizinti olcumu
  juice: () => ({ hitstop: S.game.hitstop, impact: S.game.impact, catchT: S.game.catchT, capScale: [capsule.scale.x, capsule.scale.y] }),   // vurus anlari olcumu
  reset: () => resetLevel(),
  back: () => handleBack(),   // Android geri tusunun yolu (web'de tus yok, test buradan dener)
  w2s: (x, y) => worldToScreen(x, y),   // dunya -> ekran (tanitim/ara film kesitleri icin)
  daily: key => { loadDaily(key); return S.LEVEL.plan; },   // günlük seviye + çözüm planı (test)
  custom: lv => loadCustom(lv, false),   // tasarim araci: bolumu derlemeden dene (tools/design.mjs)
  // 'live' = ilk saglam ip (tutunma alaninin sonradan olusturdugu ipler icin sira degisir)
  cut: i => { const r = i === 'live' ? S.ropes.find(q => q.alive) : S.ropes[i]; if (r && r.alive) { r.cut(Math.floor(ROPE.segments / 2)); S.game.acts++; fx.cutBurst(S.capsulePt.x, S.capsulePt.y); } },
  waitCut: (i, cond) => new Promise(res => { const f = new Function('c', 'items', 'return ' + cond); const t0 = performance.now();
    (function chk() { if (performance.now() - t0 > 12000) return res('timeout'); if (S.game.state !== 'play') return res('ended');
      if (f(S.capsulePt, S.items)) { (Array.isArray(i) ? i : [i]).forEach(j => window.__capsule.cut(j)); res({ ...S.capsulePt }); } else requestAnimationFrame(chk); })(); }),
  waitTap: (x, y, cond) => new Promise(res => { const f = new Function('c', 'items', 'return ' + cond); const t0 = performance.now();
    (function chk() { if (performance.now() - t0 > 12000) return res('timeout'); if (S.game.state !== 'play') return res('ended');
      if (f(S.capsulePt, S.items)) { const v = q => typeof q === 'string' ? new Function('c', 'items', 'return ' + q)(S.capsulePt, S.items) : q;   // x/y 'items[0].x' gibi ifade olabilir (hareketli hedef)
        tapItem({ x: v(x), y: v(y) }); res({ ...S.capsulePt }); } else requestAnimationFrame(chk); })(); }),
};

let acc = 0, last = performance.now();
// Kalite otomatiği: OYNARKEN 3 sn'lik pencerelerle FPS'i ölç (menü/duraklatma sayılmaz, tek seferlik
// takılmalar atlanır). Bir pencere 45'in altındaysa piksel oranını ve efektleri azalt — tek yönlü, geri dönmez.
function decideQuality(dt) {
  if (S.perf.low || S.game.state !== 'play' || S.editing) return;
  if (dt >= 0.1) return;                                  // takılma (ör. bölüm yükleme): pencereye katma
  S.perf.frames++; S.perf.time += dt;
  if (S.perf.time < 3) return;
  const fps = S.perf.frames / S.perf.time; S.perf.frames = 0; S.perf.time = 0; S.perf.decided = true;
  if (fps < 45) { S.perf.low = true; renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.25)); fitCamera();
    capFx.trail.forEach((sp, i) => { if (i % 2) sp.visible = false; });   // iz yarıya
    starLayers[2].visible = false; nebula.visible = false; }             // en uzak yıldız katmanı + bulutsu kapalı
}
// Zaman yavaslatma: parmak ekrandayken enerji harcanir, birakinca dolar
const slowBar = document.getElementById('slowFill'), slowWrap = document.getElementById('slowbar');
function updateSlowmo(dt) {
  const wants = isPointerActive() && S.game.state === 'play';
  if (wants && S.game.slowE > 0 && (S.game.slow || S.game.slowE > SLOW.resume)) {
    S.game.slow = true; S.game.slowE = Math.max(0, S.game.slowE - dt * SLOW.drain);
    if (S.game.slowE === 0) S.game.slow = false;
  } else {
    S.game.slow = false;
    if (!wants) S.game.slowE = Math.min(1, S.game.slowE + dt * SLOW.refill);
  }
  slowBar.style.width = (S.game.slowE * 100).toFixed(1) + '%';
  slowWrap.classList.toggle('on', S.game.slow);
  document.body.classList.toggle('slowmo', S.game.slow);
}
// Teslim sayacı rozeti: yalnızca `time` olan bölümde, oynarken görünür. Son 5 saniye kırmızı + tık sesi.
const clockEl = document.getElementById('clock'), clockNum = document.getElementById('clockNum');
function updateClock() {
  const on = !!S.LEVEL.time && (S.game.state === 'play' || S.game.state === 'lose');
  clockEl.classList.toggle('on', on); if (!on) return;
  const n = Math.ceil(S.game.clock - 1e-6);
  clockEl.style.setProperty('--u', (S.game.clock / S.LEVEL.time).toFixed(3));
  clockEl.classList.toggle('late', S.game.clock <= 5);
  if (n !== S.game.clockShown) { clockNum.textContent = n;
    if (S.game.clockShown !== -1 && n <= 5 && S.game.state === 'play') { sfx.tick(); buzz(8); }
    S.game.clockShown = n; }
}
// Hamle sayaci (Asama 5): "Moves 1 / 2". Hamle = kesim + nesneye dokunus (Kusursuz rozetinin olcusu).
// Yalnizca bolumlerde (gunluk/editorde Kusursuz yok). Par asilinca mercan rengine doner.
const movesEl = document.getElementById('moves'), movesNum = document.getElementById('movesNum'), movesPar = document.getElementById('movesPar');
let movesShown = -1, parShown = -1;
function updateMoves() {
  const on = !S.daily && !S.custom && ['play', 'win', 'lose'].includes(S.game.state);
  movesEl.classList.toggle('on', on); if (!on) return;
  const n = S.game.acts, par = S.LEVEL.par || 1;
  if (n === movesShown && par === parShown) return;   // yalniz degisince yaz
  movesNum.textContent = n; movesPar.textContent = par; movesEl.classList.toggle('over', n > par);
  if (n > movesShown && movesShown >= 0) { movesEl.classList.remove('bump'); void movesEl.offsetWidth; movesEl.classList.add('bump'); }
  movesShown = n; parShown = par;
}
function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }        // arka planda: çizme, pil harca
  let dt = Math.min((now - last) / 1000, 0.1); last = now;
  if (S.game.paused) { if (pauseDirty) { pauseDirty = false; renderer.render(scene, camera); } return; }   // duraklatildi: dunya donar, pil harcanmaz
  decideQuality(dt);
  updateSlowmo(dt);
  updateClock(); updateMoves();
  // Zaman olcegi: basili tutarken dunya yavaslar (arayuz normal hizda). Vurus anlari (Asama 2):
  // hitstop = kesimde 35 ms tam durus · impact = teslimde ~0,3 sn agir cekim ("son vurus").
  // Ikisi de fizigi yalnizca BEKLETIR; adimlar ayni kalir, yollar degismez.
  let ts = S.game.slow ? SLOW.factor : 1;
  if (S.game.hitstop > 0) { S.game.hitstop -= dt; ts = 0; }
  else if (S.game.impact > 0) { S.game.impact -= dt; ts *= 0.3; }
  const vdt = dt * (ts === 0 ? 0 : S.game.impact > 0 ? 0.3 : 1);   // gorsel efektlerin saati (konfeti, Bex, yakalama)
  acc += dt * ts;
  while (acc >= FIXED_DT) { S.prev = { x: S.capsulePt.x, y: S.capsulePt.y }; step(FIXED_DT); acc -= FIXED_DT; }
  const a = acc / FIXED_DT;
  // Teslimde kapsulu fizik degil suzulme yonetir (asagida). Eskiden her karede fizikteki donmus yere geri
  // konuyordu, bu yuzden kubbeye hic varamiyor, Bex'e degdigi yerde (0,85 birime kadar uzakta) asili kaliyordu.
  if (S.game.state !== 'win') capsule.position.set(S.prev.x + (S.capsulePt.x - S.prev.x)*a, S.prev.y + (S.capsulePt.y - S.prev.y)*a, 0);
  capsule.rotation.y += 0.02;
  const held = S.ropes.find(r => r.alive);
  if (held) { const q = held.points[held.points.length-2];
    capsule.rotation.z = Math.atan2(S.capsulePt.y - q.y, S.capsulePt.x - q.x) + Math.PI/2; }
  else if (S.items.some(it => it.type === 'balloon' && it.attached && !it.popped)) capsule.rotation.z *= 0.9;   // balonda: dikleşir
  else capsule.rotation.z += (S.capsulePt.x - S.capsulePt.px) * 0.6;   // serbest düşüşte hafif takla
  if (S.game.finale >= 0) S.game.finale += dt;   // final sahnesinin saati (gercek zaman)
  if (S.game.state === 'win') {   // teslim: kapsul Bex'nun ellerine suzulur (finalde cekirdege emilir)
    const fin = S.game.finale >= 0, h = fin ? bexCorePoint() : bexHoldPoint();
    const q = 1 - Math.pow(fin ? 0.0004 : 0.002, vdt);
    capsule.position.x += (h.x - capsule.position.x) * q;
    capsule.position.y += (h.y - capsule.position.y) * q;
    capsule.position.z += (h.z - capsule.position.z) * q;
    capsule.rotation.z *= 0.86;
    if (fin) { const k2 = Math.max(0, 1 - S.game.finale / 1.15); capsule.scale.setScalar(k2); if (k2 <= 0.02) capsule.visible = false; }
    else {   // Yakalama: kapsul kubbeye oturunca lastik gibi yassilip uzar, sonra durulur (squash & stretch)
      if (S.game.catchT < 0 && Math.hypot(h.x - capsule.position.x, h.y - capsule.position.y) < 0.18) { S.game.catchT = 0; sfx.catch(); buzz(15); }
      if (S.game.catchT >= 0) { S.game.catchT += vdt;
        const s = 0.26 * Math.exp(-S.game.catchT * 7) * Math.cos(S.game.catchT * 26);
        capsule.scale.set(1 + s, 1 - s, 1 + s); }
    }
  }
  S.ropes.forEach((r, i) => updateRopeMesh(r, S.ropeMeshes[i]));
  swipe.update(dt, isPointerActive()); fx.update(vdt);
  const t = now / 1000;
  hookMeshes.forEach((h, i) => { h.userData.ring.rotation.y = t * 1.2 + i; });
  starLayers.forEach((s, i) => { s.position.x = Math.sin(t*0.05 + i) * (0.3 + i*0.2); });
  updateBex(t, vdt); updateStars(t, dt); updateCapsuleFx(t, dt); renderItems(t, dt); updateTutor(); updateTeach(); updateStorm(t, dt);
  // Kayıpta kamera sarsıntısı
  if (S.game.shake > 0) { S.game.shake -= dt * 3; const s = S.game.shake * 0.12;
    camera.position.x = camBase.x + (Math.random()-0.5)*s; camera.position.y = camBase.y + (Math.random()-0.5)*s; }
  else { camera.position.x = camBase.x; camera.position.y = camBase.y; }
  // Kamera "juice": seviye başı yaklaşma (1.06x → 1x), teslimde kısa zoom vuruşu
  let zoom = 1;
  if (S.game.zoomIn > 0) { S.game.zoomIn = Math.max(0, S.game.zoomIn - dt * 1.8); zoom *= 1 + S.game.zoomIn * S.game.zoomIn * 0.06; }
  if (S.game.zoomPunch > 0) { S.game.zoomPunch = Math.max(0, S.game.zoomPunch - dt * 2.5); zoom *= 1 + Math.sin(S.game.zoomPunch * Math.PI) * 0.04; }
  if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);
// Uygulama arka plana gecince oynanan bolum duraklatilir: donunce oyuncu kartla karsilasir, kapsul
// o sirada kendi kendine dusmus olmaz.
document.addEventListener('visibilitychange', () => { last = performance.now(); acc = 0; if (document.hidden) pauseGame(); });

statsSession();   // oturum sayaci (yalnizca cihazda)

// PWA: service worker — yalnızca WEB sürümünde, yalnızca üretim derlemesinde.
// Capacitor uygulamasında kaydetmiyoruz: dosyalar zaten cihazda ve önbellek yüzünden
// mağazadan gelen güncelleme görünmüyordu (yaşandı). Eski sürümlerden kalan kaydı da
// burada temizliyoruz, yoksa o telefonlar eski oyunda takılı kalır.
const isNativeApp = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if (isNativeApp) App.addListener('backButton', handleBack).catch(() => {});   // Android geri tusu (bkz. handleBack)
if ('serviceWorker' in navigator) {
  if (isNativeApp) {
    navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
    if (window.caches) caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
  } else if (import.meta.env.PROD) {
    window.addEventListener('load', () => navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(() => {}));
  }
}
