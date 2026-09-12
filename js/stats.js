// ---------- OYUNCU İSTATİSTİKLERİ (yalnızca cihazda) ----------
// Amaç: "hangi bölümde zorlandılar, nerede bıraktılar" sorusunu üçüncü taraf bir
// analitik aracı olmadan cevaplamak. Hiçbir yere gönderilmez; localStorage'da durur
// ve gizli bir ekrandan okunur (ana menüde yıldız sayacına 5 kez dokun).
// Bu yüzden gizlilik politikası veya Play "Veri güvenliği" beyanı gerektirmez.
const KEY = 'capsule.stats.v1';

// Bölüm başına: tries (deneme), wins (bitirme), losses (kayıp), ms (toplam süre),
// best (en iyi yıldız). Ayrıca genel: firstSeen, lastSeen, sessions, lastLevel.
export let stats = { levels: {}, sessions: 0, firstSeen: 0, lastSeen: 0, lastLevel: 0 };
try {
  const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (raw && raw.levels) stats = raw;
} catch (e) { /* bozuksa sıfırdan başla */ }

function save() { try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (e) {} }
function rec(i) { return (stats.levels[i] = stats.levels[i] || { tries: 0, wins: 0, losses: 0, ms: 0, best: 0 }); }

let startedAt = 0, startedLevel = -1;

// Oturum açılışı (oyun ilk yüklendiğinde bir kez)
export function statsSession() {
  const now = Date.now();
  stats.sessions = (stats.sessions || 0) + 1;
  if (!stats.firstSeen) stats.firstSeen = now;
  stats.lastSeen = now;
  save();
}
// Bölüm başladı
export function statsStart(i) {
  statsFlush();                       // önceki bölümün süresi yazılsın
  startedAt = Date.now(); startedLevel = i;
  rec(i).tries++; stats.lastLevel = i; stats.lastSeen = Date.now();
  save();
}
// Bölüm bitti (kazandı / kaybetti)
export function statsEnd(i, won, starCount) {
  const r = rec(i);
  if (won) { r.wins++; r.best = Math.max(r.best || 0, starCount || 0); } else r.losses++;
  statsFlush();
  save();
}
// Geçen süreyi bölüme yaz (bölüm değişirken / oyun kapanırken)
export function statsFlush() {
  if (startedLevel >= 0 && startedAt) {
    rec(startedLevel).ms += Date.now() - startedAt;
    stats.lastSeen = Date.now();
  }
  startedAt = Date.now();
}
window.addEventListener('pagehide', () => { statsFlush(); save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { statsFlush(); save(); } });

// Okunabilir özet: en çok takılınan bölümler önce
export function statsReport(levelNames) {
  const rows = Object.keys(stats.levels).map(k => {
    const i = +k, r = stats.levels[k];
    return { i, name: levelNames[i] || '?', ...r, fails: r.losses, perWin: r.wins ? (r.tries / r.wins) : r.tries };
  });
  rows.sort((a, b) => b.fails - a.fails || b.tries - a.tries);
  return { rows, sessions: stats.sessions || 0, lastLevel: stats.lastLevel || 0,
    firstSeen: stats.firstSeen, lastSeen: stats.lastSeen };
}
export function statsReset() { stats = { levels: {}, sessions: 0, firstSeen: 0, lastSeen: 0, lastLevel: 0 }; save(); }
