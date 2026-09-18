// ---------- UYARI SAHNESİ (Bölüm 50 -> 51) ----------
// Evren 2'nin kapanışından sonra, kaotik evren açılmadan önce bir kez oynar:
// siyah ekran, sürüklenen sis, satır satır beliren yazı, kaotik müzik.
// Video DEĞİL — tamamen oyunun kendi araçlarıyla çizilir (paket büyümez, takılmaz).
// Oyunu asla bloklamaz: bir şey ters giderse düğme yine de çıkar ve Bölüm 51 açılır.
import { music, sfx, buzz } from './audio.js';

const el = document.getElementById('gate');
const kicker = document.getElementById('gateKicker');
const linesEl = document.getElementById('gateLines');
const btn = document.getElementById('gateBtn');

export function showGate(text, onDone, medal) {
  if (!el || !btn) { onDone(); return; }   // işaretleme yoksa oyun yine de devam etsin
  const timers = [];
  let done = false;

  kicker.textContent = text.kicker;
  kicker.classList.remove('in');
  // Siradaki gezegenin kuresi: "sirada Mars var" gorsel olarak da soylensin
  const orb = document.getElementById('gateOrb');
  if (orb) {
    orb.className = medal ? 'on' : '';
    orb.innerHTML = medal ? `<span class="medal ${medal.cls} earned"></span>`
      + `<span class="lbl">Next mission</span><b>${medal.name}</b>` : '';
  }
  linesEl.replaceChildren();
  btn.classList.remove('in');
  btn.textContent = text.btn;

  const ps = text.lines.map((t, i) => {
    const p = document.createElement('p');
    p.textContent = t;
    if (i === text.lines.length - 1) p.classList.add('last');
    linesEl.appendChild(p);
    return p;
  });

  // Yazının tamamını göster (bekleyen zamanlayıcıları iptal eder)
  const revealAll = () => {
    timers.forEach(clearTimeout); timers.length = 0;
    kicker.classList.add('in');
    if (orb && medal) orb.classList.add('in');
    ps.forEach(p => p.classList.add('in'));
    btn.classList.add('in');
  };

  const finish = () => {
    if (done) return;
    done = true;
    timers.forEach(clearTimeout);
    el.classList.remove('show');
    el.removeEventListener('pointerdown', onTap);
    buzz(20); sfx.jet();
    onDone();
  };
  // Ekrana dokunmak yazıyı hemen tamamlar (bekleyen oyuncuyu tutmayalım)
  const onTap = e => { if (e.target !== btn) revealAll(); };

  el.classList.add('show');
  el.addEventListener('pointerdown', onTap);
  btn.onclick = finish;

  // Cömert tempo: satırlar rahat rahat gelir, düğme en sonda
  timers.push(setTimeout(() => kicker.classList.add('in'), 500));
  const orbEl = document.getElementById('gateOrb');
  if (orbEl && medal) timers.push(setTimeout(() => orbEl.classList.add('in'), 900));
  ps.forEach((p, i) => timers.push(setTimeout(() => p.classList.add('in'), 1600 + i * 1700)));
  timers.push(setTimeout(() => btn.classList.add('in'), 1600 + ps.length * 1700 + 400));
  // Güvenlik ağı: ne olursa olsun düğme en geç 9 sn'de görünür
  timers.push(setTimeout(revealAll, 9000));

  music.play('storm');
}
