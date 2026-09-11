// ---------- SES: Web Audio ile sentez (dosya yok, tek HTML kalır) ----------
export const sfx = (() => {
  let ctx = null, master = null, muted = false;
  try { muted = localStorage.getItem('capsule.muted') === '1'; } catch (e) {}
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination); return true; }
    catch (e) { return false; }
  }
  function tone(freq, dur, { type = 'sine', vol = 0.3, attack = 0.005, decay, slide, delay = 0 } = {}) {
    if (!ctx) return; const t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (decay || dur));
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + (decay || dur) + 0.05);
  }
  function noise(dur, { vol = 0.3, hp = 800, lp = 6000, delay = 0, slideLp } = {}) {
    if (!ctx) return; const t0 = ctx.currentTime + delay;
    const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const h = ctx.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = hp;
    const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(lp, t0); if (slideLp) l.frequency.exponentialRampToValueAtTime(slideLp, t0 + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(h); h.connect(l); l.connect(g); g.connect(master); src.start(t0);
  }
  return {
    unlock() { ensure(); },
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem('capsule.muted', muted ? '1' : '0'); } catch (e) {} if (ensure()) master.gain.value = muted ? 0 : 0.5; return muted; },
    cut()     { noise(0.09, { vol: 0.5, hp: 1500, lp: 9000 }); tone(1800, 0.06, { type: 'square', vol: 0.08, slide: 600 }); },
    star(i)   { const base = [880, 1108, 1318][i % 3]; tone(base, 0.25, { type: 'triangle', vol: 0.25 }); tone(base * 2, 0.35, { type: 'sine', vol: 0.12, delay: 0.04 }); },
    pop()     { tone(520, 0.12, { type: 'sine', vol: 0.3, slide: 180 }); noise(0.06, { vol: 0.25, hp: 400, lp: 3000 }); },
    attach()  { tone(400, 0.15, { type: 'sine', vol: 0.15, slide: 700 }); },
    jet()     { noise(0.7, { vol: 0.35, hp: 200, lp: 2400, slideLp: 500 }); tone(90, 0.6, { type: 'sawtooth', vol: 0.06, slide: 40 }); },
    shatter() { noise(0.35, { vol: 0.5, hp: 300, lp: 5000, slideLp: 400 }); tone(220, 0.35, { type: 'square', vol: 0.12, slide: 60 }); },
    win(n)    { const seq = [523, 659, 784, 1047]; seq.forEach((f, i) => tone(f, 0.22, { type: 'triangle', vol: 0.22, delay: i * 0.09 })); if (n === 3) [1319, 1568, 2093].forEach((f, i) => tone(f, 0.4, { type: 'sine', vol: 0.15, delay: 0.45 + i * 0.1 })); },
    lose()    { tone(330, 0.3, { type: 'triangle', vol: 0.2, slide: 160 }); tone(220, 0.5, { type: 'sine', vol: 0.15, slide: 90, delay: 0.15 }); },
    tap()     { tone(1200, 0.05, { type: 'sine', vol: 0.1, slide: 900 }); },
    laserWarn(){ tone(1400, 0.05, { type: 'square', vol: 0.03 }); },
    steal()   { tone(300, 0.18, { type: 'square', vol: 0.10, slide: 900 }); tone(600, 0.22, { type: 'sawtooth', vol: 0.07, slide: 1500, delay: 0.06 }); },
    drop()    { tone(900, 0.16, { type: 'square', vol: 0.10, slide: 200 }); noise(0.12, { vol: 0.2, hp: 300, lp: 2500 }); },
    portal()  { tone(220, 0.22, { type: 'sine', vol: 0.16, slide: 1400 }); noise(0.22, { vol: 0.18, hp: 600, lp: 4000, slideLp: 9000 }); },
    charge()  { tone(110, 1.4, { type: 'sawtooth', vol: 0.07, slide: 900 }); tone(220, 1.4, { type: 'sine', vol: 0.05, slide: 1800 }); },   // enerji dolumu: yukselen vinlama
    launch()  { noise(1.2, { vol: 0.4, hp: 150, lp: 900, slideLp: 7000 }); tone(160, 1.0, { type: 'sawtooth', vol: 0.11, slide: 1500 }); },  // kalkis
    finale()  { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.5, { type: 'triangle', vol: 0.19, delay: i * 0.13 }));
                [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, 0.9, { type: 'sine', vol: 0.11, delay: 0.72 + i * 0.12 })); },
    magnet(on) { tone(on ? 180 : 620, 0.18, { type: 'sawtooth', vol: 0.10, slide: on ? 620 : 150 }); tone(on ? 720 : 360, 0.12, { type: 'sine', vol: 0.08, delay: 0.03 }); },
  };
})();
window.addEventListener('pointerdown', () => sfx.unlock(), { once: true });
window.addEventListener('touchend', () => sfx.unlock(), { once: true });

// Titreşim: yalnızca kullanıcı ekrana dokunduktan sonra (tarayıcı kuralı), destek yoksa sessizce atla
let userTouched = false;
window.addEventListener('pointerdown', () => { userTouched = true; }, { once: true });
export function buzz(pattern) { try { if (userTouched && navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }
