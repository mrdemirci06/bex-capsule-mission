// ---------- SES: Web Audio ile sentez (dosya yok, tek HTML kalır) ----------
export const sfx = (() => {
  const VOL = 0.75;                       // genel ses seviyesi (telefon hoparlörü için yüksek tutuldu)
  let ctx = null, master = null, limiter = null, muted = false;
  try { muted = localStorage.getItem('capsule.muted') === '1'; } catch (e) {}
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : VOL;
      // Limiter: müzik + oyun sesleri üst üste binince kırpma (çatırtı) olmasın
      limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -3; limiter.knee.value = 0; limiter.ratio.value = 14; limiter.attack.value = 0.002; limiter.release.value = 0.22;
      master.connect(limiter); limiter.connect(ctx.destination); return true; }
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
    core()    { return ensure() ? { ctx, master, limiter } : null; },   // muzik motoru ayni ctx/master'i kullanir
    get muted() { return muted; },
    toggle() { muted = !muted; try { localStorage.setItem('capsule.muted', muted ? '1' : '0'); } catch (e) {} if (ensure()) master.gain.value = muted ? 0 : VOL; return muted; },
    // step: art arda kesimlerde perde yukselir (0, 1, 2 ...) — ritim hissi
    cut(step = 0) { const k = 1 + Math.min(step, 4) * 0.12;
                noise(0.09, { vol: 0.5, hp: 1500 * k, lp: 9000 }); tone(1800 * k, 0.06, { type: 'square', vol: 0.08, slide: 600 * k }); },
    // Kazanma kartinda yildizlar tek tek duserken: dolu = parlak "ding" (artan ton), bos = yumusak tik
    cardStar(i, on) { if (on) { const f = [1047, 1319, 1568][i % 3]; tone(f, 0.32, { type: 'triangle', vol: 0.32 }); tone(f * 2, 0.4, { type: 'sine', vol: 0.12, delay: 0.03 }); }
                else tone(392, 0.08, { type: 'sine', vol: 0.10, slide: 300 }); },
    bip()     { tone(1568, 0.06, { type: 'square', vol: 0.05, delay: 0.12 }); },   // Bex yildizi gordu (yildiz sesinin arkasindan kisa robot bip)
    wave()    { tone(880, 0.09, { type: 'square', vol: 0.06 }); tone(1320, 0.12, { type: 'square', vol: 0.06, delay: 0.11 }); },   // Bex el salliyor: "bi-dip"
    whoosh()  { noise(0.28, { vol: 0.3, hp: 500, lp: 1200, slideLp: 6000 }); tone(500, 0.22, { type: 'sine', vol: 0.08, slide: 1400 }); },   // kil payi
    catch()   { tone(150, 0.16, { type: 'sine', vol: 0.32, slide: 70 }); noise(0.07, { vol: 0.16, hp: 200, lp: 1400 }); },   // kapsul Bex'in kubbesine oturdu
    star(i)   { const base = [880, 1108, 1318][i % 3]; tone(base, 0.28, { type: 'triangle', vol: 0.48 }); tone(base * 2, 0.38, { type: 'sine', vol: 0.24, delay: 0.04 }); tone(base * 3, 0.3, { type: 'sine', vol: 0.10, delay: 0.02 }); },
    pop()     { tone(520, 0.12, { type: 'sine', vol: 0.3, slide: 180 }); noise(0.06, { vol: 0.25, hp: 400, lp: 3000 }); },
    attach()  { tone(400, 0.15, { type: 'sine', vol: 0.15, slide: 700 }); },
    jet()     { noise(0.7, { vol: 0.35, hp: 200, lp: 2400, slideLp: 500 }); tone(90, 0.6, { type: 'sawtooth', vol: 0.06, slide: 40 }); },
    shatter() { noise(0.4, { vol: 0.8, hp: 300, lp: 5000, slideLp: 400 }); tone(220, 0.4, { type: 'square', vol: 0.3, slide: 60 }); tone(110, 0.5, { type: 'sawtooth', vol: 0.22, slide: 45 }); },
    win(n)    { const seq = [523, 659, 784, 1047]; seq.forEach((f, i) => { tone(f, 0.26, { type: 'triangle', vol: 0.42, delay: i * 0.09 }); tone(f * 2, 0.2, { type: 'sine', vol: 0.14, delay: i * 0.09 }); });
                if (n === 3) [1319, 1568, 2093].forEach((f, i) => tone(f, 0.45, { type: 'sine', vol: 0.3, delay: 0.45 + i * 0.1 })); },
    lose()    { tone(330, 0.34, { type: 'triangle', vol: 0.52, slide: 160 }); tone(220, 0.55, { type: 'sine', vol: 0.4, slide: 90, delay: 0.15 }); tone(165, 0.6, { type: 'sawtooth', vol: 0.2, slide: 70, delay: 0.15 }); },
    tap()     { tone(1200, 0.05, { type: 'sine', vol: 0.1, slide: 900 }); },
    laserWarn(){ tone(1400, 0.05, { type: 'square', vol: 0.03 }); },
    tick()    { tone(1760, 0.04, { type: 'square', vol: 0.06 }); },   // teslim sayacı: son 5 saniye
    meteorWarn(){ tone(880, 0.09, { type: 'square', vol: 0.05 }); tone(660, 0.09, { type: 'square', vol: 0.05, delay: 0.12 }); },   // iki notalı alarm
    smash()   { noise(0.3, { vol: 0.6, hp: 200, lp: 3500, slideLp: 500 }); tone(140, 0.28, { type: 'square', vol: 0.18, slide: 45 }); },   // meteor parçalandı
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

// ---------- MÜZİK: sentezlenen dijital uzay döngüsü (ses dosyası yok) ----------
// Am – F – C – G üzerine 104 BPM, 16'lık arpejli synth. Menü ve oyun aynı döngüyü çalar,
// doku değişir: menü = tam kurulum (arp + bas + ped + vuruş + hi-hat), oyun = vuruşsuz ve
// daha sakin (kesme/yıldız sesleri önde kalsın). Sustur düğmesi müziği de kapatır.
export const music = (() => {
  const f = m => 440 * Math.pow(2, m / 12);   // m = A4'ten yarım ton uzaklık
  const PROG = [                              // bas kökü + arpej için akor sesleri (kökten yarım ton)
    { bass: f(-36), tones: [0, 3, 7, 12, 15, 19] },   // Am  (A1)
    { bass: f(-40), tones: [0, 4, 7, 12, 16, 19] },   // F   (F1)
    { bass: f(-33), tones: [0, 4, 7, 12, 16, 19] },   // C   (C2)
    { bass: f(-35), tones: [0, 4, 7, 12, 16, 19] },   // G   (G1)
  ];
  const ARP = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 0, 2, 4, 5, 3, 1];   // 16 adımlık yükselip inen desen
  // Uyarı sahnesinin kaotik dizisi: yarım ses kayan kök + tritonlu akor (tedirgin eder)
  const STORM = [
    { bass: f(-36), tones: [0, 3, 7, 12, 15, 19] },   // Am
    { bass: f(-37), tones: [0, 3, 6, 12, 15, 18] },   // yarım ses aşağı + triton
    { bass: f(-36), tones: [0, 3, 7, 12, 15, 19] },   // Am
    { bass: f(-40), tones: [0, 4, 7, 12, 16, 19] },   // F
  ];
  // Gezegen parçaları: her gezegen kendi akor dizisi + temposuyla çalar (kulak da "başka yer" desin)
  const MIN = [0, 3, 7, 12, 15, 19], MAJ = [0, 4, 7, 12, 16, 19];
  const EARTH = [   // C – G – Am – F: sıcak, açık, majör
    { bass: f(-33), tones: MAJ }, { bass: f(-38), tones: MAJ }, { bass: f(-36), tones: MIN }, { bass: f(-40), tones: MAJ } ];
  const MARS = [    // Em – F – Em – D: frig renkli, tozlu ve gergin
    { bass: f(-29), tones: MIN }, { bass: f(-28), tones: MAJ }, { bass: f(-29), tones: MIN }, { bass: f(-31), tones: MAJ } ];
  const JUPITER = [ // Dm – B♭ – Gm – A: ağır, destansı, armonik minör
    { bass: f(-31), tones: MIN }, { bass: f(-35), tones: MAJ }, { bass: f(-38), tones: MIN }, { bass: f(-36), tones: MAJ } ];
  const SATURN = [  // F – Am – Dm – C: rüya gibi, geniş, halkalar arasında süzülme
    { bass: f(-40), tones: MAJ }, { bass: f(-36), tones: MIN }, { bass: f(-31), tones: MIN }, { bass: f(-33), tones: MAJ } ];
  const TRACKS = {
    // gain: parçanın toplam sesi · arpEvery: kaç adımda bir arpej notası · bass/kick/hat: hangi adımlarda
    // oct: arpej/ped kaç oktav aşağı · bright: süzgeç açıklığı (1 = parlak, <1 = koyu/boğuk ton)
    menu: { gain: 1.15, arpEvery: 1, arpVol: 0.085, bass: [0, 3, 6, 8, 11, 14], bassVol: 0.34, padVol: 0.075,
            kick: [0, 8], hat: [2, 6, 10, 14], blip: true, oct: 0, bright: 1 },
    // Oyun: bir oktav aşağı, koyu ton ve kısık — oyun sesleri (yıldız/kayıp/kazanma) önde kalsın
    game: { gain: 0.62, arpEvery: 2, arpVol: 0.055, bass: [0, 6, 8, 14], bassVol: 0.22, padVol: 0.060,
            kick: [], hat: [], blip: false, oct: -1, bright: 0.5 },
    // Uyarı sahnesi: ağır, koyu, seyrek — kendi akor dizisiyle (prog)
    storm: { gain: 1.0, arpEvery: 4, arpVol: 0.05, bass: [0, 6, 10], bassVol: 0.40, padVol: 0.11,
            kick: [0, 11], hat: [], blip: false, oct: -1, bright: 0.3, prog: STORM },
    // --- gezegen görevleri (CHAPTERS[].music) · bpm: parçanın temposu (yoksa 104) ---
    // Ay: bugünkü sakin oyun dokusu (eski oyuncular aynı müziği duyar)
    moon: { gain: 0.62, arpEvery: 2, arpVol: 0.055, bass: [0, 6, 8, 14], bassVol: 0.22, padVol: 0.060,
            kick: [], hat: [], blip: false, oct: -1, bright: 0.5 },
    // Dünya: biraz daha hızlı, parlak, hafif hi-hat ile yürüyen ritim
    earth: { gain: 0.6, arpEvery: 2, arpVol: 0.05, bass: [0, 3, 8, 11], bassVol: 0.2, padVol: 0.055,
            kick: [], hat: [4, 12], blip: true, oct: -1, bright: 0.7, prog: EARTH, bpm: 112 },
    // Mars: koyu süzgeç, seyrek vuruş, üçgen dalga arpej — rüzgârlı ve boğuk
    mars: { gain: 0.66, arpEvery: 2, arpVol: 0.06, arpType: 'triangle', bass: [0, 7, 10], bassVol: 0.26, padVol: 0.07,
            kick: [0, 10], hat: [], blip: false, oct: -1, bright: 0.34, prog: MARS, bpm: 96 },
    // Jüpiter: yavaş, derin, uzun ped — dev gezegenin ağırlığı
    jupiter: { gain: 0.68, arpEvery: 4, arpVol: 0.05, bass: [0, 8, 12], bassVol: 0.3, padVol: 0.09,
            kick: [0], hat: [], blip: false, oct: -1, bright: 0.42, prog: JUPITER, bpm: 84 },
    // Satürn: sinüs arpej, uzun ped, seyrek vuruş, parlak "uzak sinyal" — buzlu ve süzülen
    saturn: { gain: 0.66, arpEvery: 2, arpVol: 0.07, arpType: 'sine', bass: [0, 10], bassVol: 0.2, padVol: 0.085,
            kick: [], hat: [6, 14], blip: true, oct: -1, bright: 0.62, prog: SATURN, bpm: 92 },
  };
  const BPM = 104, STEP = 15 / BPM;   // 16'lık nota süresi (sn) ~ 0.144 (yankı buna göre; parçalar kendi temposunu verebilir)
  let ctx = null, out = null, dry = null, timer = 0, next = 0, step = 0, name = null, hidden = false, noiseBuf = null;
  let ducked = false;   // duraklatma: muzik susmaz, kisilir (DUCK kati)
  const DUCK = 0.35;
  const level = n => TRACKS[n].gain * (ducked ? DUCK : 1);

  function build() {
    if (out) return true;
    const core = sfx.core(); if (!core) return false;
    ctx = core.ctx;
    out = ctx.createGain(); out.gain.value = 0;
    // Yüksek ama patlamayan ses: müzik kendi sıkıştırıcısından geçer (oyun sesleri etkilenmez)
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 26; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22;
    dry = ctx.createGain();
    // Uzay hissi: noktalı 8'lik geri beslemeli gecikme (klasik synth yankısı)
    const dly = ctx.createDelay(1.0); dly.delayTime.value = STEP * 3;
    const fb = ctx.createGain(); fb.gain.value = 0.36;
    const wet = ctx.createGain(); wet.gain.value = 0.34;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
    dry.connect(lp); lp.connect(comp);
    dry.connect(dly); dly.connect(fb); fb.connect(dly); dly.connect(wet); wet.connect(comp);
    comp.connect(out); out.connect(core.master);
    return true;
  }
  // Süzgeçten geçen tek nota (süzgeç nota boyunca kapanır — "dijital" karakter buradan gelir)
  function note(freq, t, dur, { type = 'sawtooth', vol = 0.1, atk = 0.006, det = 0, cut = 0, cutTo = 0, q = 6 } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; o.detune.value = det;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (cut) { const bq = ctx.createBiquadFilter(); bq.type = 'lowpass'; bq.Q.value = q;
      bq.frequency.setValueAtTime(cut, t); bq.frequency.exponentialRampToValueAtTime(Math.max(60, cutTo || cut), t + dur);
      o.connect(bq); bq.connect(g); } else o.connect(g);
    g.connect(dry); o.start(t); o.stop(t + dur + 0.05);
  }
  function hit(t, kind) {   // kick: düşen sinüs · hat: kısa tiz gürültü
    if (kind === 'kick') {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
      o.connect(g); g.connect(dry); o.start(t); o.stop(t + 0.24);
      return;
    }
    if (!noiseBuf) { const n = Math.floor(ctx.sampleRate * 0.06); noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); }
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 8000;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    src.connect(hp); hp.connect(g); g.connect(dry); src.start(t);
  }
  function schedule(i, t) {
    const tr = TRACKS[name]; if (!tr) return;
    const bar = (i >> 4) & 3, s = i & 15, ch = (tr.prog || PROG)[bar];   // parça kendi dizisini verebilir
    const arpBase = ch.bass * 8 * Math.pow(2, tr.oct), br = tr.bright, STEP = stepOf(tr);   // arpej basın 3 oktav üstü (oyunda 1 oktav aşağı)
    if (s === 0) {   // ölçü başı: geniş ped (üç detune testere, ağır süzgeç)
      [0, 1, 2].forEach(k => {
        const fq = arpBase / 2 * Math.pow(2, ch.tones[k] / 12);
        note(fq, t, STEP * 15, { type: 'sawtooth', vol: tr.padVol, atk: 0.45, det: (k - 1) * 8, cut: 1500 * br, cutTo: 700 * br, q: 1 });
      });
    }
    if (tr.bass.includes(s)) note(ch.bass, t, STEP * 2.2, { type: 'sawtooth', vol: tr.bassVol, atk: 0.004, cut: 1100 * br, cutTo: 220 * br, q: 8 });
    if (s % tr.arpEvery === 0) {
      const fq = arpBase * Math.pow(2, ch.tones[ARP[s]] / 12);
      note(fq, t, STEP * 1.8, { type: tr.arpType || 'square', vol: tr.arpVol, atk: 0.004, cut: 4200 * br, cutTo: 1300 * br, q: 5 });
    }
    if (tr.kick.includes(s)) hit(t, 'kick');
    if (tr.hat.includes(s)) hit(t, 'hat');
    if (tr.blip && s === 12 && (bar & 1)) note(arpBase * 4, t, STEP * 3, { type: 'sine', vol: 0.05, atk: 0.01 });   // uzak sinyal
  }
  function stepOf(tr) { return tr && tr.bpm ? 15 / tr.bpm : STEP; }
  function tick() {
    if (!out || ctx.state !== 'running') return;
    const t = ctx.currentTime;
    if (next < t) next = t + 0.06;                     // sekmeden dönüldüyse zamanı toparla
    while (next < t + 0.25) { schedule(step, next); next += stepOf(TRACKS[name]); step = (step + 1) & 63; }
  }
  function run() {
    if (timer || !out) return;
    next = ctx.currentTime + 0.08; timer = setInterval(tick, 50); tick();
  }
  function pause() { clearInterval(timer); timer = 0; }
  function fade(to, sec = 1.2) {
    if (!out) return; const t = ctx.currentTime;
    out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(to, t + sec);
  }
  return {
    // play('menu' | 'game'): akor dizisi kesilmez, sadece doku ve ses seviyesi geçer
    play(n) {
      if (!build()) { music._want = n; return; }
      music._want = null; name = n; run();
      if (!hidden) fade(level(n), 0.9);
    },
    duck(on) { if (ducked === !!on) return; ducked = !!on; if (out && name && !hidden) fade(level(name), 0.3); },
    stop(sec = 0.8) { fade(0, sec); name = null; setTimeout(pause, sec * 1000 + 100); },
    // sekme arka plana alınınca sus (pil), dönünce geri gel
    _visible(v) { hidden = !v; if (!out || !name) return;
      if (hidden) { fade(0, 0.25); setTimeout(() => { if (hidden) pause(); }, 400); }   // arka planda zamanlayıcı da dursun
      else { run(); fade(level(name), 0.8); } },
    _resume() { if (music._want) music.play(music._want); else if (name) { run(); if (!hidden) fade(level(name), 0.8); } },
    _want: null,
  };
})();
document.addEventListener('visibilitychange', () => music._visible(!document.hidden));

// ---------- SESİ BAŞLATMA ----------
// Tarayıcı kuralı: ses ancak kullanıcı bir kez ekrana dokunduktan sonra başlayabilir.
// Yine de kendiliğinden denenir: ana ekrana eklenmiş PWA'da ve Android uygulamasında
// (Capacitor) izin veriliyor, orada müzik dokunmadan başlar. Tarayıcıda başlamazsa
// menüde küçük bir "dokun" ipucu gösterilir (audioState.onchange).
export const audioState = { ok: false, onchange: null };
let audioDecided = false;
function markAudio(ok) {
  if (audioDecided && audioState.ok === ok) return;
  audioDecided = true; audioState.ok = ok;
  if (audioState.onchange) audioState.onchange(ok);
}
const kick = () => { sfx.unlock(); music._resume(); setTimeout(() => markAudio(true), 80); };
['pointerdown', 'touchstart', 'keydown'].forEach(ev => window.addEventListener(ev, kick, { once: true, passive: true }));
// İlk 2 saniye boyunca kendiliğinden açmayı dene; olmazsa "engellendi" de
let audioTries = 0;
const audioTimer = setInterval(() => {
  const c = sfx.core(); if (!c) { clearInterval(audioTimer); return; }
  if (c.ctx.state === 'running') { clearInterval(audioTimer); music._resume(); markAudio(true); return; }
  try { c.ctx.resume(); } catch (e) {}
  if (++audioTries >= 8) { clearInterval(audioTimer); markAudio(false); }
}, 250);

// Arka plandan dönünce Android sesi askıya almış olabilir. Eskiden yalnızca bir DÜĞMEYE basınca
// geri geliyordu (ipe dokunmak sesi açmıyordu). Artık her dokunuşta ve ekrana dönüşte denenir.
function wakeAudio() {
  const c = sfx.core(); if (!c || c.ctx.state === 'running') return;
  try { c.ctx.resume().then(() => music._resume()).catch(() => {}); } catch (e) {}
}
window.addEventListener('pointerdown', wakeAudio, { passive: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden && audioDecided) wakeAudio(); });

// Titreşim: yalnızca kullanıcı ekrana dokunduktan sonra (tarayıcı kuralı), destek yoksa sessizce atla
let userTouched = false;
window.addEventListener('pointerdown', () => { userTouched = true; }, { once: true });
export function buzz(pattern) { try { if (userTouched && navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }
