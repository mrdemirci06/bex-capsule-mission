// Kayıt: seviye başına en iyi yıldız (localStorage; yoksa sessizce geç)
const SAVE_KEY = 'capsule.progress.v1';
export let progress = {};
try { progress = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch (e) { progress = {}; }
export function saveProgress() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch (e) {} }
export function bestStars(i) { return progress[i] || 0; }
export function dailyStars(key) { return progress['dly' + key] || 0; }
export function isFlawless(i) { return !!progress['flaw' + i]; }   // 3 yildiz + fazladan kesim yok
export function isUnlocked(i) { return i === 0 || bestStars(i - 1) > 0 || progress['done' + (i - 1)]; }
