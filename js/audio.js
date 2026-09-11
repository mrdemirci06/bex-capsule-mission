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
    core()    { return ensure() ? { ctx, master } : null; },   // muzik motoru ayni ctx/master'i kullanir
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

// ---------- MÜZİK: sentezlenen döngü (ses dosyası yok) ----------
// Tek akor dizisi (Am – F – C – G) menüde ve oyunda çalar; sadece doku değişir:
// menü = geniş ped + akan arpej, oyun = seyrek ve daha sessiz (oyun seslerini bastırmasın).
// Sustur düğmesi müziği de kapatır (ikisi de aynı master'a bağlı).
export const music = (() => {
  const f = m => 440 * Math.pow(2, m / 12);   // m = A4'ten yarım ton uzaklık
  const PROG = [   // her akor bir ölçü = 8 adım (sekizlik)
    { bass: f(-24), pad: [f(-12), f(-9), f(-5)], arp: [f(0),  f(3),  f(7),  f(12)] },   // Am
    { bass: f(-28), pad: [f(-16), f(-12), f(-9)], arp: [f(-4), f(0),  f(3),  f(8)]  },   // F
    { bass: f(-21), pad: [f(-9),  f(-5),  f(-2)], arp: [f(-9), f(-5), f(-2), f(3)]  },   // C
    { bass: f(-26), pad: [f(-14), f(-10), f(-7)], arp: [f(-2), f(2),  f(5),  f(10)] },   // G
  ];
  // Doku: hangi adımda arpej çalar, ses seviyeleri
  const TRACKS = {
    menu: { gain: 0.20, arpOn: [1,0,1,0,1,0,1,1], arpVol: 0.075, padVol: 0.055, bassOn: [1,0,0,0,1,0,0,0], bassVol: 0.13 },
    game: { gain: 0.13, arpOn: [1,0,0,0,1,0,0,1], arpVol: 0.055, padVol: 0.045, bassOn: [1,0,0,0,0,0,0,0], bassVol: 0.11 },
  };
  const BPM = 76, STEP = 30 / BPM;   // sekizlik nota süresi (sn)
  let ctx = null, out = null, chainIn = null, timer = 0, next = 0, step = 0, name = null, hidden = false;

  function build() {
    if (out) return true;
    const core = sfx.core(); if (!core) return false;
    ctx = core.ctx;
    out = ctx.createGain(); out.gain.value = 0;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    // Uzay hissi: geri beslemeli gecikme (yankı yerine — kısa ve ucuz)
    const dly = ctx.createDelay(1.0); dly.delayTime.value = STEP * 1.5;
    const fb = ctx.createGain(); fb.gain.value = 0.34;
    const wet = ctx.createGain(); wet.gain.value = 0.38;
    lp.connect(out); lp.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(out);
    out.connect(core.master);
    chainIn = lp;
    return true;
  }
  // Tek nota: belirtilen mutlak zamanda başlar
  function note(freq, t, dur, { type = 'sine', vol = 0.1, atk = 0.01, det = 0 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; o.detune.value = det;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(chainIn); o.start(t); o.stop(t + dur + 0.05);
  }
  function schedule(i, t) {
    const tr = TRACKS[name]; if (!tr) return;
    const bar = (i >> 3) & 3, s = i & 7, ch = PROG[bar];
    if (s === 0) {   // ölçü başı: yumuşak ped (üç ses, hafif detune ile genişlik)
      ch.pad.forEach((fq, k) => {
        note(fq, t, STEP * 7.6, { type: 'triangle', vol: tr.padVol, atk: 0.55, det: (k - 1) * 6 });
        note(fq * 2, t, STEP * 6.0, { type: 'sine', vol: tr.padVol * 0.35, atk: 0.8 });
      });
    }
    if (tr.bassOn[s]) note(ch.bass, t, STEP * 2.6, { type: 'sine', vol: tr.bassVol, atk: 0.02 });
    if (tr.arpOn[s]) {
      const fq = ch.arp[(i * 3 + (i >> 3)) % 4];   // dolaşan arpej (aynı sırayı tekrarlamasın)
      note(fq, t, STEP * 1.7, { type: 'triangle', vol: tr.arpVol, atk: 0.012 });
    }
  }
  function tick() {
    if (!out || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (next < t) next = t + 0.06;                     // sekmeden dönüldüyse zamanı toparla
    while (next < t + 0.25) { schedule(step, next); next += STEP; step = (step + 1) & 31; }
  }
  function run() {
    if (timer || !out) return;
    next = ctx.currentTime + 0.08; timer = setInterval(tick, 60); tick();
  }
  function pause() { clearInterval(timer); timer = 0; }
  function fade(to, sec = 1.2) {
    if (!out) return; const t = ctx.currentTime;
    out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(to, t + sec);
  }
  return {
    // play('menu' | 'game'): parça değişse de akor dizisi kesilmez, sadece doku ve ses seviyesi geçer
    play(n) {
      if (!build()) { music._want = n; return; }
      music._want = null; name = n; run();
      if (!hidden) fade(TRACKS[n].gain, 1.0);
    },
    stop(sec = 0.8) { fade(0, sec); name = null; setTimeout(pause, sec * 1000 + 100); },
    // sekme arka plana alınınca sus (pil), dönünce geri gel
    _visible(v) { hidden = !v; if (!out || !name) return;
      if (hidden) { fade(0, 0.25); setTimeout(() => { if (hidden) pause(); }, 400); }   // arka planda zamanlayici da dursun
      else { run(); fade(TRACKS[name].gain, 0.8); } },
    _resume() { if (music._want) music.play(music._want); else if (name) { run(); if (!hidden) fade(TRACKS[name].gain, 0.8); } },
    _want: null,
  };
})();
document.addEventListener('visibilitychange', () => music._visible(!document.hidden));

// Tarayıcı kuralı: ses ancak ilk dokunuştan sonra başlayabilir
const kick = () => { sfx.unlock(); music._resume(); };
window.addEventListener('pointerdown', kick, { once: true });
window.addEventListener('touchend', kick, { once: true });

// Titreşim: yalnızca kullanıcı ekrana dokunduktan sonra (tarayıcı kuralı), destek yoksa sessizce atla
let userTouched = false;
window.addEventListener('pointerdown', () => { userTouched = true; }, { once: true });
export function buzz(pattern) { try { if (userTouched && navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }
