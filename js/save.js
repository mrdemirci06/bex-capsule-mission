// Kayıt: seviye başına en iyi yıldız (localStorage; yoksa sessizce geç)
import { isLockedByStore } from './store.js';
const SAVE_KEY = 'capsule.progress.v1';
export let progress = {};
try { progress = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch (e) { progress = {}; }
export function saveProgress() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) {} }
export function bestStars(i) { return progress[i] || 0; }
export function dailyStars(key) { return progress['dly' + key] || 0; }
export function isFlawless(i) { return !!progress['flaw' + i]; }   // 3 yildiz + fazladan kesim yok
// Sirayla acilma + satin alma kilidi. Test kancasi (window.__capsule.load) bunu DINLEMEZ:
// testler butun bolumleri dogrudan yukler (bkz. docs/satin-alma-plani.md, Adim 1).
export function isUnlocked(i) {
  if (isLockedByStore(i)) return false;
  return i === 0 || bestStars(i - 1) > 0 || progress['done' + (i - 1)];
}
// Evren madalyası: 0 = daha bitmedi · 1 = evren bitti · 2 = kusursuz (hepsi 3 yıldız + Kusursuz).
// İlerlemeden hesaplanır — yeni kayıt anahtarı yok, yani eski oyuncular güncellemede rozetleri hazır bulur.
export function chapterMedal(from, to) {
  let done = true, perfect = true;
  for (let i = from; i <= to; i++) {
    if (!progress['done' + i] && !(progress[i] > 0)) done = false;
    if (progress[i] !== 3 || !progress['flaw' + i]) perfect = false;
  }
  return done ? (perfect ? 2 : 1) : 0;
}
