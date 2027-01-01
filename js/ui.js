import { LEVELS, CHAPTERS, FUTURE_CHAPTERS } from './levels.js';
import { S } from './state.js';
import { bestStars, isUnlocked, isFlawless, dailyStars, chapterMedal } from './save.js';
import { dailyKey, dailyLabel } from './daily.js';
import { savedLevel as customLevel } from './editor.js';
import { FREE_LEVELS, isFull, setFull, isLockedByStore, buyFull, restorePurchases } from './store.js';

export const ui = {
  panel: document.getElementById('panel'), card: document.getElementById('card'),
  kicker: document.getElementById('cardKicker'), title: document.getElementById('cardTitle'), sub: document.getElementById('cardSub'),
  note: document.getElementById('cardNote'), btn: document.getElementById('cardBtn'), flash: document.getElementById('flash'),
  toast: document.getElementById('toast'), toastText: document.getElementById('toastText'),
  badge: document.getElementById('cardBadge'),
  finaleTitle: document.getElementById('finaleTitle'), finaleTitle2: document.getElementById('finaleTitle2'), finaleSub: document.getElementById('finaleSub'), finaleNote: document.getElementById('finaleNote'),
};
// ---------- UI METİN EFEKTLERİ (yalnızca arayüz; oyun mantığına dokunmaz) ----------
// 3B parlak yazı + harf harf iniş animasyonu
export function uiText(el, text, cls = '', delayMs = 0) {
  const span = document.createElement('span');
  span.className = 'letters glowPulse ' + cls;
  text.split('').forEach((ch, i) => {
    const c = document.createElement('span'); c.className = 't3d ch ' + cls + (ch === ' ' ? ' sp' : '');
    c.textContent = ch === ' ' ? '\u00a0' : ch; c.setAttribute('data-text', ch === ' ' ? '' : ch);
    c.style.setProperty('--i', i); c.style.setProperty('--d', delayMs + 'ms'); span.appendChild(c);
  });
  el.replaceChildren(span);
  return span;
}
// CSS parçacıklar: dışa doğru süzülüp solan yıldız tozu / konfeti
export function uiParticles(container, kind = 'burst', n = 18) {
  container.replaceChildren();
  const colors = kind === 'gold' ? ['#ffd54a','#fff1b0','#ff9f1c','#ffffff'] : kind === 'coral' ? ['#ff6b6b','#ff4fa3','#ffb3b3'] : ['#39e6ff','#8a7cff','#ff4fa3','#ffd54a','#ffffff'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    const a = (kind === 'up') ? (-Math.PI/2 + (Math.random()-0.5)*1.2) : Math.random()*Math.PI*2, r = 60 + Math.random()*110;
    p.style.setProperty('--dx', Math.cos(a)*r + 'px'); p.style.setProperty('--dy', Math.sin(a)*r + (kind==='up' ? -40 : 20) + 'px');
    p.style.setProperty('--c', colors[i % colors.length]); p.style.setProperty('--t', (1.1 + Math.random()*0.9) + 's');
    p.style.setProperty('--d', (Math.random()*0.35) + 's'); p.style.setProperty('--r', (Math.random()*360|0) + 'deg');
    if (i % 3 === 0) p.classList.add('star');
    container.appendChild(p);
  }
}
let toastTimer = 0, hintTimer = 0;
export function uiHint(text) { const h = document.getElementById('hint'); h.textContent = text || '';
  h.classList.remove('show'); if (text) { void h.offsetWidth; h.classList.add('show'); }   // yeniden basinca da ziplasin
  // E1 (1 Oca 2027): sure metnin uzunluguna gore (kisa ipucu 2,2 sn, en uzun 3,8 sn) — ortada uzun durup oyunu kapatmasin
  const ms = Math.min(3800, Math.max(2200, 1200 + (text || '').length * 40));
  clearTimeout(hintTimer); hintTimer = setTimeout(() => h.classList.remove('show'), ms); }
// Ekrana ilk dokunusta ipucu kaybolur: oyuncu okudu ve oynamaya basladi
window.addEventListener('pointerdown', () => { if (document.getElementById('hint').classList.contains('show')) uiHideHint(); }, true);
// Bolum bitince ipucu erken soner: ortada durdugu icin kazanma/kaybetme kartinin ustunde kaliyordu
export function uiHideHint() { clearTimeout(hintTimer); document.getElementById('hint').classList.remove('show'); }
export function uiToast(text, cls = 'gold') {
  uiText(ui.toastText, text, cls); uiParticles(document.getElementById('toastParticles'), 'up', 12);
  ui.toast.classList.remove('show'); void ui.toast.offsetWidth; ui.toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => ui.toast.classList.remove('show'), 1950);
}
export function uiShowWin(n, flawless) {
  ui.card.classList.remove('lose'); ui.card.classList.add('win');
  ui.kicker.textContent = 'Level complete';
  uiText(ui.title, n === 3 ? 'PERFECT!' : 'DELIVERED!', n === 3 ? 'gold' : '', 150);
  ui.sub.replaceChildren();
  const dots = () => Object.assign(document.createElement('span'), { className: 'bexDots', innerHTML: '<i></i><i></i><i></i>' });
  const txt = document.createElement('span'); ui.sub.append(dots(), txt, dots()); uiText(txt, 'BEX IS HAPPY!', 'pinkish', 650);
  ui.note.textContent = flawless ? 'Three stars, not one wasted move' : n === 3 ? 'Three stars — great delivery' : n > 0 ? `${n} star${n > 1 ? 's' : ''} collected · try for three` : 'Grab the stars on the way next time';
  ui.badge.classList.toggle('show', !!flawless);   // Kusursuz rozeti
  document.querySelectorAll('#cardStars span').forEach((el, i) => el.classList.toggle('on', i < n));
  ui.btn.textContent = S.levelIndex < LEVELS.length - 1 ? 'Next level' : 'All levels';
  uiParticles(document.getElementById('cardParticles'), n === 3 ? 'gold' : 'burst', n === 3 ? 26 : 18);
}
export function uiShowLose() {
  ui.card.classList.remove('win'); ui.card.classList.add('lose'); ui.badge.classList.remove('show');
  ui.kicker.textContent = 'Capsule lost';
  const t = uiText(ui.title, 'TRY AGAIN', 'coral', 250); t.classList.remove('glowPulse'); t.classList.add('shakeIn');
  ui.sub.replaceChildren(); ui.note.textContent = S.game.loseReason === 'shatter' ? 'The capsule shattered'
    : S.game.loseReason === 'time' ? 'Time ran out — Bex needs it faster'
    : S.game.loseReason === 'stolen' ? 'A crawler got to the capsule first' : 'The capsule drifted into space';
  document.querySelectorAll('#cardStars span').forEach(el => el.classList.remove('on'));
  ui.btn.textContent = 'Retry';
  uiParticles(document.getElementById('cardParticles'), 'coral', 10);
}
// ---------- FİNAL EKRANI (son bölüm bitince) ----------
// Dev harflerle tebrik; Bex sahnede enerjisini doldurup uzaklaşırken üstte durur.
export function uiShowFinale(ch, total, max) {
  const el = document.getElementById('finale'), e = ch.end;
  el.classList.remove('done'); el.classList.add('show');
  ui.toast.classList.remove('show');                 // "star collected" balonu finale binmesin
  document.body.classList.add('finaleOn');           // HUD ve butonlar sahneden cekilir
  document.getElementById('finaleKicker').textContent = e.kicker;
  document.getElementById('finaleBtn').textContent = e.btn;
  uiText(ui.finaleTitle, e.title, 'gold', 150);
  uiText(ui.finaleTitle2, e.title2, 'gold', 480);
  ui.finaleSub.replaceChildren();
  setTimeout(() => uiText(ui.finaleSub, e.sub, 'pinkish', 0), 950);
  ui.finaleNote.textContent = e.note(`${total} of ${max} stars`);
  const parts = document.getElementById('finaleParticles');
  uiParticles(parts, 'gold', 34);
  setTimeout(() => uiParticles(parts, 'burst', 30), 1300);   // kalkış anında ikinci patlama
  setTimeout(() => el.classList.add('done'), 3800);          // not + buton en son gelir
}
export function uiHideFinale() { document.getElementById('finale').classList.remove('show', 'done'); document.body.classList.remove('finaleOn'); }

// ---------- GÖREV EKRANI (rozet kazanıldı + sıradaki gezegen) ----------
// Kapanış sahnesinin ardından gelen KENDİ ekranı: büyük gezegen küresi bir halkadan doğar,
// altında görev özeti, en altta sıradaki gezegen. Her görev sonunda çıkar (geçiş sahnesi gibi bir kerelik değil).
export const missionEl = document.getElementById('mission');
// Görev rozeti: bölümleri henüz tamamlanmamış (yapım aşamasındaki) görev rozet VERMEZ — yoksa ilk bölümleri
// bitiren oyuncu rozeti alır, bölüm eklenince kaybederdi.
export const chapterWip = c => c.to > LEVELS.length - 1;
export function medalOf(c) { return chapterWip(c) ? 0 : chapterMedal(c.from, Math.min(c.to, LEVELS.length - 1)); }
export function showMission(ch, total, max, onDone) {
  const last = Math.min(ch.to, LEVELS.length - 1), m = medalOf(ch);
  const n = last - ch.from + 1;
  missionEl.classList.remove('in', 'late');
  document.getElementById('missionKicker').textContent = m ? 'Badge earned' : 'Mission complete';
  const orb = document.getElementById('missionOrb');
  orb.querySelector('.medal').className = `medal ${ch.medal.cls}${m ? ' earned' : ''}${m === 2 ? ' perfect' : ''}`;
  document.getElementById('missionName').textContent = ch.medal.name;
  document.getElementById('missionDetail').textContent =
    `${ch.name} · levels ${ch.from + 1}–${last + 1} · ${total} of ${max} stars`;
  document.getElementById('missionRule').textContent = m === 2 ? 'Perfect run — every level flawless'
    : m ? `All ${n} levels delivered` : chapterWip(ch) ? `More ${ch.medal.name} levels are coming — finish them all to earn this badge`
    : `Finish all ${n} levels to earn this badge`;
  // Sıradaki görev: sonraki evren, yoksa henüz bölümü olmayan ilk gezegen
  const nch = CHAPTERS[CHAPTERS.indexOf(ch) + 1] || FUTURE_CHAPTERS[0], nx = document.getElementById('missionNext');
  const soon = !CHAPTERS[CHAPTERS.indexOf(ch) + 1];
  nx.innerHTML = `<span class="lbl">Next mission</span>`
    + `<span class="row"><span class="medal ${nch.medal.cls} earned"></span><b>${nch.medal.name}</b></span>`
    + `<small>${soon ? 'Coming in a later update' : `Levels ${nch.from + 1}–${Math.min(nch.to, LEVELS.length - 1) + 1}`}</small>`;
  const btn = document.getElementById('missionBtn');
  btn.textContent = soon ? 'Back to levels' : 'Start mission';
  btn.onclick = () => { hideMission(); onDone && onDone(); };
  missionEl.classList.add('show');
  setTimeout(() => missionEl.classList.add('in'), 60);          // küre + halka
  setTimeout(() => missionEl.classList.add('late'), 1700);      // sıradaki görev + düğme
  if (m) setTimeout(() => uiParticles(document.getElementById('missionParticles'), 'gold', 26), 700);
}
export function hideMission() { missionEl.classList.remove('show', 'in', 'late'); }

// ---------- ANA MENÜ (açılış ekranı) ----------
// Arkada donmuş sahne durur; menü onun üstünde açılır. Oyun mantığına dokunmaz.
export const menuEl = document.getElementById('menu');
// Kaldığın yer: sırayla açılan bölümlerin en sonuncusu
export function continueIndex() { let i = 0; while (i + 1 < LEVELS.length && isUnlocked(i + 1)) i++; return i; }
export function showMenu({ onPlay, onDaily, onLevels, onEditor, onBadges }) {
  const i = continueIndex(), fresh = i === 0 && bestStars(0) === 0;
  uiText(document.getElementById('menuTitle'), 'BEX', '', 250);
  uiText(document.getElementById('menuTitle2'), 'CAPSULE MISSION', '', 560);
  const play = document.getElementById('menuPlay');
  play.querySelector('b').textContent = fresh ? 'PLAY' : 'CONTINUE';
  play.querySelector('small').textContent = fresh ? 'Start the first delivery' : `Level ${i + 1} · ${LEVELS[i].name}`;
  play.onclick = () => onPlay(i);
  // Bedava kismin sonu: son bedava bolum bitti, siradaki satin alma kilidinde -> CONTINUE kilit kartini acar
  // (eskiden son bedava bolumu tekrar tekrar aciyordu, oyuncu neden ilerleyemedigini bilmiyordu)
  if (i + 1 < LEVELS.length && isLockedByStore(i + 1) && bestStars(i) > 0) {
    play.querySelector('small').textContent = `Moon complete · unlock ${LEVELS.length - FREE_LEVELS} more levels`;
    play.onclick = () => showUnlock({ onUnlocked: () => showMenu({ onPlay, onDaily, onLevels, onEditor, onBadges }) });
  }
  const key = dailyKey(), ds = dailyStars(key);
  const daily = document.getElementById('menuDaily');
  daily.querySelector('small').textContent = `${dailyLabel(key)} · ${'★'.repeat(ds)}${'☆'.repeat(3 - ds)}`;
  daily.onclick = () => onDaily();
  let total = 0, done = 0, flaw = 0;
  for (let k = 0; k < LEVELS.length; k++) { total += bestStars(k); if (bestStars(k) > 0) done++; if (isFlawless(k)) flaw++; }
  // Kusursuz sayaci (Asama 5): bitmis bolumleri yeniden oynatan gorunur hedef
  document.getElementById('menuLevels').querySelector('small').innerHTML = `${done} / ${LEVELS.length} done<span class="flawCount">✦ ${flaw}</span>`;
  document.getElementById('menuLevels').onclick = () => onLevels();
  document.getElementById('menuEditor').onclick = () => onEditor();
  // Rozet dügmesi: kaç gezegen rozeti kazanıldı
  const bb = document.getElementById('menuBadges');
  if (bb) {
    let got = 0;
    CHAPTERS.forEach(c => { const last = Math.min(c.to, LEVELS.length - 1);
      if (c.from <= LEVELS.length - 1 && medalOf(c)) got++; });
    bb.querySelector('small').textContent = `${got} / ${CHAPTERS.length + FUTURE_CHAPTERS.length} planets`;
    bb.onclick = () => onBadges && onBadges();
  }
  document.getElementById('menuScore').textContent = `★ ${total} / ${LEVELS.length * 3}`;
  uiParticles(document.getElementById('menuParticles'), 'burst', 16);
  document.body.classList.add('menuOn');
  menuEl.classList.add('show');
}
export function hideMenu() { menuEl.classList.remove('show'); document.body.classList.remove('menuOn'); }

// ---------- ROZET EKRANI (gök cismi görevleri) ----------
// Her gezegen görevi bir rozet: kazanılan rozet kendi rengiyle parlar,
// kazanılmayan sönük gri durur ve kilit taşır. Bölümü olmayan gezegenler "coming soon".
export const badgesEl = document.getElementById('badges');
function badgeCard(grid, ch, state, line) {
  const on = state === 'earned' || state === 'perfect';
  const d = document.createElement('div');
  d.className = 'badgeCard ' + state;
  d.innerHTML = `<span class="medal ${ch.medal.cls}${on ? ' earned' : ''}${state === 'perfect' ? ' perfect' : ''}"></span>`
    + `<b>${ch.medal.name}</b><small>${ch.name}</small><em>${line}</em>`
    + (on ? '' : `<i class="ic ic-lock lock" aria-hidden="true"></i>`);
  grid.appendChild(d);
}
export function showBadges() {
  const grid = document.getElementById('badgeGrid'); grid.replaceChildren();
  let earned = 0;
  CHAPTERS.forEach(ch => {
    const last = Math.min(ch.to, LEVELS.length - 1);
    if (ch.from > LEVELS.length - 1) return badgeCard(grid, ch, 'soon', 'Coming soon');
    const m = medalOf(ch), n = last - ch.from + 1;
    let done = 0; for (let i = ch.from; i <= last; i++) if (bestStars(i) > 0) done++;
    if (m) earned++;
    badgeCard(grid, ch, m === 2 ? 'perfect' : m ? 'earned' : 'locked',
      m === 2 ? `Perfect · ${n}/${n} levels` : m ? `Earned · ${n}/${n} levels` : chapterWip(ch) ? `${done}/${n} levels · more coming` : `${done}/${n} levels`);
  });
  FUTURE_CHAPTERS.forEach(ch => badgeCard(grid, ch, 'soon', 'Coming soon'));
  const total = CHAPTERS.length + FUTURE_CHAPTERS.length;
  document.getElementById('badgesLead').textContent =
    `${earned} of ${total} badges earned · finish every level of a mission to earn its planet`;
  ui.panel.classList.remove('show');
  badgesEl.classList.add('show');
}
export function hideBadges() { badgesEl.classList.remove('show'); }

// ---------- TAM SÜRÜM KARTI (satın alma kilidi, docs/satin-alma-plani.md Adım 2) ----------
// Kilitli bir göreve dokunan, Ay görevinden sonra "Start mission" diyen ya da menüde CONTINUE'ya basan
// oyuncu bu kartı görür: neyin kilitli olduğu, ne açılacağı, satın al ve geri yükle. Mağaza henüz bağlı
// değil (store.js): düğmeler dürüstçe "henüz yok" der, kart kapatılır, oyun hiçbir yerde takılmaz.
export const unlockEl = document.getElementById('unlock');
let unlockCb = {};
const UNAVAILABLE = 'Purchases are not available in this version yet — they arrive with the Play Store release.';
export function showUnlock({ onClose, onUnlocked } = {}) {
  unlockCb = { onClose, onUnlocked };
  const paid = CHAPTERS.filter(c => c.from >= FREE_LEVELS && c.from <= LEVELS.length - 1);
  document.getElementById('unlockKicker').textContent = medalOf(CHAPTERS[0]) ? 'Moon badge earned' : 'The Moon mission is free';
  document.getElementById('unlockLead').textContent =
    `${LEVELS.length - FREE_LEVELS} more levels in ${paid.length} missions · one-time unlock, no ads`;
  const list = document.getElementById('unlockPlanets'); list.replaceChildren();
  paid.forEach(c => {
    const d = document.createElement('div'); d.className = 'uPlanet';
    d.innerHTML = `<span class="medal ${c.medal.cls} earned"></span><b>${c.medal.name}</b>`
      + `<small>Levels ${c.from + 1}–${Math.min(c.to, LEVELS.length - 1) + 1}</small>`;
    list.appendChild(d);
  });
  const note = document.getElementById('unlockNote'); note.textContent = '';
  const buy = document.getElementById('unlockBuy'), restore = document.getElementById('unlockRestore');
  const run = async (fn, btn) => {
    if (btn.disabled) return; buy.disabled = restore.disabled = true; note.textContent = 'Connecting…';
    let r; try { r = await fn(); } catch (e) { r = { ok: false, reason: 'error' }; }
    buy.disabled = restore.disabled = false;
    if (r.ok) { setFull(true); note.textContent = ''; hideUnlock(); unlockCb.onUnlocked && unlockCb.onUnlocked(); return; }
    note.textContent = r.reason === 'unavailable' ? UNAVAILABLE : r.reason === 'none' ? 'No purchase found on this Google account.'
      : r.reason === 'cancelled' ? '' : 'Something went wrong — please try again.';
  };
  buy.onclick = () => run(buyFull, buy);
  restore.onclick = () => run(restorePurchases, restore);
  document.getElementById('unlockClose').onclick = () => { hideUnlock(); unlockCb.onClose && unlockCb.onClose(); };
  unlockEl.classList.add('show');
}
export function hideUnlock() { unlockEl.classList.remove('show'); }

// ---------- SEVİYE SEÇME EKRANI ----------
export const selectEl = document.getElementById('select');
export function showLevelSelect(onPick, onDaily, onEditor, onCustom) {
  const relist = () => showLevelSelect(onPick, onDaily, onEditor, onCustom);   // satin alinca liste kilitsiz yeniden cizilir
  const grid = document.getElementById('levelGrid'); grid.replaceChildren();
  const key = dailyKey(), ds = dailyStars(key);   // Günlük seviye: her gün yeni, herkeste aynı
  const daily = document.getElementById('dailyBtn');
  daily.innerHTML = `<b><i class="ic ic-spark" aria-hidden="true"></i> Daily challenge</b><small>${dailyLabel(key)}</small>`
    + `<em>${'★'.repeat(ds)}${'<i>★</i>'.repeat(3 - ds)}</em>`;
  daily.onclick = () => { selectEl.classList.remove('show'); onDaily && onDaily(); };
  // Kendi bolumun: editor + (kaydedilmisse) oynat
  const mine = document.getElementById('mineRow'), saved = customLevel();
  mine.replaceChildren();
  const edBtn = document.createElement('button'); edBtn.className = 'mine';
  edBtn.innerHTML = '<b><i class="ic ic-pencil" aria-hidden="true"></i> Level editor</b><small>build your own</small>';
  edBtn.onclick = () => { selectEl.classList.remove('show'); onEditor && onEditor(); };
  mine.appendChild(edBtn);
  if (saved) {
    const pl = document.createElement('button'); pl.className = 'mine play';
    pl.innerHTML = `<b>\u25b6 ${saved.name || 'My level'}</b><small>play what you built</small>`;
    pl.onclick = () => { selectEl.classList.remove('show'); onCustom && onCustom(); };
    mine.appendChild(pl);
  }
  // Evren başlıkları + gök cismi rozeti (Ay · Dünya · Mars ...)
  const heads = new Map();
  CHAPTERS.forEach(c => { if (c.from <= LEVELS.length - 1) heads.set(c.from, c); });
  const cur = continueIndex();   // kaldigin bolum: isaretlenir, liste ona kayar
  LEVELS.forEach((lv, i) => {
    const c = heads.get(i);
    if (c) {
      const last = Math.min(c.to, LEVELS.length - 1), m = medalOf(c);
      let fl = 0; for (let k = c.from; k <= last; k++) if (isFlawless(k)) fl++;
      const h = document.createElement('div'); h.className = 'chapHead';
      h.innerHTML = `<span class="medal ${c.medal.cls}${m ? ' earned' : ''}${m === 2 ? ' perfect' : ''}"></span>`
        + `<span class="chTxt"><b>${c.name}</b><small>Levels ${c.from + 1}–${last + 1} · ${c.medal.name} badge`
        + `${m === 2 ? ' · perfect' : m ? ' · earned' : ''}</small></span>`
        + `<span class="flawCount" title="Flawless levels">✦ ${fl}/${last - c.from + 1}</span>`;
      // Ucretli gorev, tam surum yok: basligin saginda "Unlock" (kilit kartini acar)
      if (c.from >= FREE_LEVELS && !isFull()) {
        const u = document.createElement('button'); u.className = 'chapUnlock'; u.textContent = 'Unlock';
        u.onclick = () => showUnlock({ onUnlocked: relist });
        h.querySelector('.flawCount').replaceWith(u);
      }
      grid.appendChild(h);
    }
    const paid = isLockedByStore(i);
    const b = document.createElement('button'); b.className = 'lvl' + (isUnlocked(i) ? '' : ' locked') + (paid ? ' paid' : '') + (i === cur ? ' current' : '');
    const st = bestStars(i);
    b.innerHTML = `<b>${i + 1}</b><small>${lv.name}</small><em>${'★'.repeat(st)}${'<i>★</i>'.repeat(3 - st)}</em>`
      + (isFlawless(i) ? '<u class="flaw" title="Flawless">✦</u>' : '');   // kusursuz rozeti
    if (isUnlocked(i)) b.addEventListener('click', () => { selectEl.classList.remove('show'); onPick(i); });
    else if (paid) b.addEventListener('click', () => showUnlock({ onUnlocked: relist }));   // satin alma kilidi: neden kilitli oldugunu anlat
    grid.appendChild(b);
  });
  // "Devamı gelecek" kartı: oyuncu listenin sonunda "bitti" değil "sırada var" görsün
  const soon = document.createElement('div'); soon.className = 'chapHead soon';
  const nxt = FUTURE_CHAPTERS[0];
  soon.innerHTML = `<span class="medal ${nxt.medal.cls}"></span><span class="chTxt"><b>${nxt.name}</b>`
    + `<small>Coming soon · ${nxt.medal.name} badge</small></span>`;
  grid.appendChild(soon);
  ui.panel.classList.remove('show');
  // Giris dalgasi: her kutunun gecikmesi kaldigin bolume uzakligi kadar (CSS --i, en fazla 14 adim)
  const kids = [...grid.children], curEl = grid.querySelector('.lvl.current'), ck = kids.indexOf(curEl);
  kids.forEach((el, k) => el.style.setProperty('--i', ck < 0 ? k : Math.abs(k - ck)));
  selectEl.classList.add('show');
  if (curEl) grid.scrollTop = Math.max(0, curEl.offsetTop - grid.offsetTop - (grid.clientHeight - curEl.offsetHeight) / 2);
}
