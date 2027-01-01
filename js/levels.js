// ---------- SEVİYELER (veri: seviye eklemek = bu listeye satır eklemek) ----------
export const LEVELS = [
  { name: 'First delivery', hint: 'Swipe across the rope to cut it',
    hooks: [[4.5, 12.4]], capsule: [4.5, 8.6], ropes: [{ hook: 0, len: 3.8 }],
    stars: [[4.5, 7.3], [4.5, 5.8], [4.5, 4.3]], goal: [4.5, 2.6], items: [] },
  { name: 'Two ropes', hint: 'Cut one rope, wait for the swing, then the other', par: 2,
    // 14 Ara 2026: kolaylastirildi - dar ve alcak salinim, 3 yildiz penceresi ~0,16 sn'den ~0,5 sn'ye
    hooks: [[3.5, 12.6], [6.6, 11.4]], capsule: [5.0, 7.31], ropes: [{ hook: 0, len: 5.5 }, { hook: 1, len: 4.4 }],
    stars: [[2.25, 7.45], [2.4, 6.0], [2.5, 4.6]], goal: [2.5, 2.6], items: [] },
  { name: 'Lift off', hint: 'Balloons lift the capsule — tap to pop', par: 2,
    hooks: [[6.6, 13.6]], capsule: [6.6, 10.4], ropes: [{ hook: 0, len: 3.2 }],
    stars: [[6.6, 5.0], [6.6, 9.2], [6.6, 12.6]], goal: [6.6, 2.6],
    items: [{ type: 'balloon', pos: [6.6, 7.2] }] },
  { name: 'Jet stream', hint: 'Tap the jet to push the capsule', par: 2,
    hooks: [[2.4, 13.6]], capsule: [2.4, 10.2], ropes: [{ hook: 0, len: 3.4 }],
    stars: [[2.4, 8.2], [4.6, 7.4], [6.2, 5.1]], goal: [6.9, 2.6],
    items: [{ type: 'jet', pos: [1.3, 6.4], dir: [1, 0.35] }] },
  { name: 'Danger zone', hint: 'Spikes shatter the capsule · lasers blink', par: 2,
    hooks: [[2.2, 13.6], [6.8, 13.6]], capsule: [4.5, 10.6], ropes: [{ hook: 0, len: 3.9 }, { hook: 1, len: 3.9 }],
    stars: [[4.5, 8.6], [4.5, 6.6], [4.5, 3.9]], goal: [4.5, 2.6],
    items: [{ type: 'spike', pos: [2.6, 6.0] }, { type: 'spike', pos: [6.4, 6.0] }, { type: 'laser', a: [1.4, 4.8], b: [7.6, 4.8], on: 1.2, off: 1.4 }] },
  { name: 'Magnet lock', hint: 'The pad holds the capsule — tap it to let go', par: 2,
    hooks: [[4.5, 13.6]], capsule: [4.5, 10.4], ropes: [{ hook: 0, len: 3.2 }],
    stars: [[4.5, 9.4], [4.5, 8.4], [4.5, 3.5]], goal: [4.5, 2.6],
    items: [{ type: 'magnet', pos: [4.5, 7.6] }, { type: 'laser', a: [1.4, 4.2], b: [7.6, 4.2], on: 1.2, off: 1.4 }] },
  { name: 'Gravity well', hint: 'The planet bends the fall — but never touch it',
    hooks: [[2.5, 13.4]], capsule: [2.5, 10.6], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[2.55, 8.8], [3.3, 5.6], [4.45, 3.3]], goal: [4.9, 2.6],
    items: [{ type: 'planet', pos: [6.0, 6.0], pull: 40, range: 5.0 }] },
  { name: 'Wormhole', hint: 'Portals move the capsule — speed is kept',
    hooks: [[2.2, 13.2]], capsule: [2.2, 10.4], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[2.2, 8.6], [6.8, 7.8], [6.8, 5.0]], goal: [6.8, 2.6],
    items: [{ type: 'portal', a: [2.2, 6.4], b: [6.8, 9.2] }] },
  { name: 'Thief drone', hint: 'The thief snatches loose capsules \u2014 tap it to let go',
    hooks: [[4.5, 13.2]], capsule: [4.5, 10.4], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[4.5, 9.0], [4.5, 5.2], [4.5, 3.6]], goal: [4.5, 2.6],
    items: [{ type: 'drone', a: [1.6, 7.0], b: [7.4, 7.0] }] },
  { name: 'Grand tour', hint: 'Hold, drop when the thief is away, then ride the portal', par: 2,
    hooks: [[4.5, 13.6]], capsule: [4.5, 11.4], ropes: [{ hook: 0, len: 2.2 }],
    stars: [[4.5, 10.2], [1.6, 6.2], [1.6, 3.6]], goal: [1.6, 2.6],
    items: [{ type: 'magnet', pos: [4.5, 8.2] },
      { type: 'portal', a: [4.5, 5.6], b: [1.6, 7.6] },
      { type: 'drone', a: [0.9, 4.2], b: [4.2, 4.2], speed: 1.9 }] },

  // ---------- Bölüm 11-20: mevcut mekanikleri harmanlayan seviyeler ----------
  { name: 'Sky ferry', hint: 'Ride the balloon, steer with the jet, pop it over Bex', par: 3,
    hooks: [[2.2, 13.6]], capsule: [2.2, 10.6], ropes: [{ hook: 0, len: 3.0 }],
    stars: [[2.2, 9.4], [3.6, 12.0], [6.4, 10.0]], goal: [6.6, 2.6],
    items: [{ type: 'balloon', pos: [2.2, 8.4] }, { type: 'jet', pos: [0.8, 11.6], dir: [1, 0] }] },
  { name: 'Cross draft', hint: 'The jet throws the capsule into the pad — release it when the beam sleeps', par: 3,
    hooks: [[1.8, 13.6]], capsule: [1.8, 10.6], ropes: [{ hook: 0, len: 3.0 }],
    stars: [[1.8, 9.0], [3.6, 7.95], [5.4, 4.0]], goal: [5.4, 2.6],
    items: [{ type: 'jet', pos: [0.7, 7.8], dir: [1, 0.15] }, { type: 'magnet', pos: [5.4, 6.8] },
      { type: 'laser', a: [2.6, 4.6], b: [8.2, 4.6], on: 1.1, off: 1.5 }] },
  { name: 'Slingshot', hint: 'Let the planet bend your fall — mind the asteroid',
    hooks: [[2.4, 13.4]], capsule: [2.4, 10.6], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[2.5, 8.8], [3.6, 6.2], [5.1, 3.6]], goal: [6.2, 2.6],
    items: [{ type: 'planet', pos: [6.0, 7.4], pull: 34, range: 4.6 }, { type: 'spike', pos: [2.9, 4.6] }] },
  { name: 'Blink gate', hint: 'The wormhole drops you on the beam — cut on the dark beat',
    hooks: [[2.2, 13.2]], capsule: [2.2, 10.4], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[2.2, 8.6], [6.8, 8.0], [6.8, 5.2]], goal: [6.8, 2.6],
    items: [{ type: 'portal', a: [2.2, 6.6], b: [6.8, 9.4] },
      { type: 'laser', a: [4.4, 4.4], b: [8.6, 4.4], on: 1.0, off: 1.6 }] },
  { name: 'Homecoming', hint: 'Drop while the thief looks away, then thread the asteroids',
    hooks: [[4.5, 13.2]], capsule: [4.5, 10.4], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[4.5, 9.0], [4.5, 6.6], [4.5, 3.8]], goal: [4.5, 2.6],
    items: [{ type: 'spike', pos: [2.9, 5.4] }, { type: 'spike', pos: [6.1, 5.4] },
      { type: 'drone', a: [1.6, 7.6], b: [7.4, 7.6], speed: 2.4 }] },
  // ---------- Dünya: TUTUNMA ALANI (grab) — tanışma üçlüsü (18 Eyl 2026, eski 16-18'in yerine) ----------
  // 16 tanışma: tek kesim, halka yakalar, salınım kendiliğinden Bex'e götürür
  { name: 'Grapple', hint: 'The gold ring grabs the capsule — let the swing carry it to Bex',
    hooks: [[1.85, 13.2]], capsule: [1.85, 10.6], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[1.85, 9.7], [3.7, 6.85], [4.95, 7.35]], goal: [6.25, 8.6],
    items: [{ type: 'grab', pos: [3.7, 8.8], r: 2.0 }] },
  // 17 aktarma: A'da sagdayken kes -> B yakalar ve Bex'e indirir. 3 yildiz = yukselirken birak (x 3.2-3.9)
  { name: 'Relay swing', hint: 'Cut as you swing right — the next ring will catch you', par: 2,
    hooks: [[0.95, 14.6]], capsule: [0.95, 12.2], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[2.7, 9.8], [4.9, 10.45], [6.05, 8.9]], goal: [6.6, 6.9],
    items: [{ type: 'grab', pos: [2.7, 11.6], r: 1.8 }, { type: 'grab', pos: [6.6, 9.0], r: 2.0 }] },
  // 18 merdiven: A -> B (saga) -> C (sola) -> Bex. Kaya: A'dan erken/alcak ya da B'den cok gec birakisi cezalandirir
  { name: 'Ring ladder', hint: 'Ring to ring — let go on the swing, keep clear of the rock', par: 3,
    hooks: [[0.6, 14.9]], capsule: [0.6, 12.5], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[2.2, 10.1], [4.4, 10.45], [4.8, 7.35]], goal: [1.75, 5.25],
    items: [{ type: 'grab', pos: [2.2, 11.7], r: 1.7 }, { type: 'grab', pos: [6.7, 10.1], r: 1.8 },
      { type: 'grab', pos: [3.5, 6.4], r: 2.2 }, { type: 'spike', pos: [4.2, 9.0] }] },
  // ---------- Dünya: SABIRSIZ PED (`hold`) — tanışma (19 Eyl 2026, eski 19 Escape route'un yerine) ----------
  // 19: ped 4 sn tutup kendisi bırakır; oyuncu jeti ateşleyip kapsülü Bex'e iter. Jet y 9,4-6,6 arası hepsi 3 yıldız.
  { name: 'Impatient pad', hint: 'This pad lets go by itself — watch its clock and have the jet ready', par: 2,
    hooks: [[2.2, 14.2]], capsule: [2.2, 12.4], ropes: [{ hook: 0, len: 1.8 }],
    stars: [[2.2, 11.4], [2.2, 8.9], [6.6, 3.5]], goal: [6.7, 2.6],
    items: [{ type: 'magnet', pos: [2.2, 10.4], hold: 4 }, { type: 'jet', pos: [0.9, 6.6], dir: [1, 0.25] }] },
  { name: 'Double beat', hint: 'Hold, dodge the thief, thread the wormhole, beat both beams', par: 2,
    hooks: [[2.2, 13.6]], capsule: [2.2, 11.0], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[2.2, 9.8], [6.8, 8.4], [6.8, 4.3]], goal: [6.8, 2.6],
    items: [{ type: 'magnet', pos: [2.2, 8.8] },
      { type: 'portal', a: [2.2, 5.8], b: [6.8, 9.6] },
      { type: 'drone', a: [0.8, 4.4], b: [4.6, 4.4], speed: 2.8 },
      { type: 'laser', a: [4.6, 5.2], b: [8.6, 5.2], on: 1.2, off: 1.3 },
      { type: 'laser', a: [4.4, 3.4], b: [8.6, 3.4], on: 0.9, off: 1.2 },
      { type: 'spike', pos: [0.95, 5.8] }, { type: 'spike', pos: [3.45, 5.8] }] },

  // ---------- 21: FINAL — pedden pede tutunarak; portal, balon ve lazerler ----------
  // Rota: sag sutunda pedden pede in -> balon seni ayni sutundan yukari tasir (lazeri
  // iki kez gecersin) -> tepedeki portal sol sutunun dibine birakir, hala yukselirsin
  // -> yandaki pedin altinda balonu patlat, ped seni yana cekip yakalar -> son dusus.
  { name: 'Step down', hint: 'Pad to pad, beam to beam — every drop on the dark beat', par: 5,
    hooks: [[6.3, 13.0]], capsule: [6.3, 12.0], ropes: [{ hook: 0, len: 1.0 }],
    stars: [[6.3, 8.3], [2.0, 5.2], [3.0, 4.6]], goal: [3.0, 2.6],
    items: [{ type: 'portal', a: [6.3, 14.4], b: [2.0, 3.8] },
      { type: 'magnet', pos: [6.3, 10.7] },
      { type: 'laser', a: [3.7, 9.2], b: [8.8, 9.2], on: 0.7, off: 1.5 },
      { type: 'magnet', pos: [6.3, 7.3] },
      { type: 'balloon', pos: [6.3, 5.1] },
      { type: 'laser', a: [0.4, 6.4], b: [4.4, 6.4], on: 0.9, off: 1.4 },
      { type: 'magnet', pos: [3.0, 8.8] }] },

  // ---------- EVREN 2 "Ember reach" · Bölüm 22-: kizil gokte harmanlanmis mekanikler ----------
  // 22, 28, 30: pedler SABIRSIZ (hold 5, 19 Eyl 2026) — isin dongusu 2,6-2,8 sn + oturma ~1 sn; oyuncuya 1-2 firsat
  { name: 'First light', hint: 'Two beams, rocks between — the pad will not wait forever', par: 2,
    hooks: [[4.5, 13.4]], capsule: [4.5, 11.0], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[4.5, 10.8], [4.5, 7.4], [4.5, 5.2]], goal: [4.5, 2.6],
    items: [{ type: 'magnet', pos: [4.5, 10.4], hold: 5 },
      { type: 'laser', a: [0.4, 6.4], b: [8.6, 6.4], on: 1.0, off: 1.8 },
      { type: 'spike', pos: [3.0, 4.8] }, { type: 'spike', pos: [6.0, 4.8] },
      { type: 'laser', a: [0.4, 3.6], b: [8.6, 3.6], on: 1.2, off: 1.6 }] },
  { name: 'Sky gate', hint: 'The gate works both ways — take the far star and ride back down', par: 2,
    hooks: [[2.4, 9.4]], capsule: [2.4, 7.4], ropes: [{ hook: 0, len: 2.0 }],
    stars: [[2.4, 8.6], [2.4, 11.0], [6.8, 12.4]], goal: [2.4, 2.6],
    items: [{ type: 'balloon', pos: [2.4, 6.2] },
      { type: 'portal', a: [2.4, 12.4], b: [6.8, 11.0] }] },
  { name: 'Twin gates', hint: 'Hold on the pad — drop so the gates spit you through the dark beat', par: 2,
    hooks: [[2.0, 13.4]], capsule: [2.0, 10.6], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[2.0, 8.9], [7.0, 9.8], [2.8, 4.2]], goal: [2.8, 2.6],
    items: [{ type: 'magnet', pos: [2.0, 9.8] },
      { type: 'portal', a: [2.0, 7.0], b: [7.0, 11.4] },
      { type: 'laser', a: [4.6, 8.2], b: [8.6, 8.2], on: 1.4, off: 1.2 },
      { type: 'portal', a: [7.0, 6.6], b: [2.8, 5.6] }] },
  { name: "Thief's alley", hint: 'Let go while the thief is at the far wall', par: 2,
    hooks: [[6.4, 13.4]], capsule: [6.4, 11.0], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[6.4, 10.4], [6.4, 7.0], [6.4, 3.6]], goal: [6.4, 2.6],
    items: [{ type: 'magnet', pos: [6.4, 9.8] },
      { type: 'drone', a: [1.6, 6.0], b: [6.0, 6.0], speed: 2.6 },
      { type: 'spike', pos: [4.8, 4.4] }, { type: 'spike', pos: [8.0, 4.4] }] },
  { name: 'Slow burn', hint: 'Ride up through the beam, pop high, fall between the rocks', par: 2,
    hooks: [[3.0, 11.4]], capsule: [3.0, 9.0], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[3.0, 8.0], [3.0, 10.4], [3.0, 12.9]], goal: [3.0, 2.6],
    items: [{ type: 'balloon', pos: [3.0, 7.6] },
      { type: 'laser', a: [0.4, 12.4], b: [8.6, 12.4], on: 0.9, off: 3.1 },
      { type: 'spike', pos: [1.3, 5.0] }, { type: 'spike', pos: [4.7, 5.0] }] },
  { name: 'Long way down', hint: 'The little world steers — the rock is waiting where you fall',
    hooks: [[6.6, 13.4]], capsule: [6.6, 10.6], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[6.5, 8.8], [5.4, 6.2], [3.9, 3.6]], goal: [2.8, 2.6],
    items: [{ type: 'planet', pos: [3.0, 7.4], pull: 34, range: 4.6 },
      { type: 'spike', pos: [6.1, 4.6] }] },
  { name: 'Ember gate', hint: 'Drop on the dark beat before the pad lets go — the gate does the rest', par: 2,
    hooks: [[2.2, 13.6]], capsule: [2.2, 11.0], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[2.2, 9.8], [7.0, 8.0], [7.0, 4.2]], goal: [7.0, 2.6],
    items: [{ type: 'magnet', pos: [2.2, 8.8], hold: 4.6 },   // 4,6: hemen kesip bekleyen isina duser (5'te tesadufen karanlik fazda birakiyordu)
      { type: 'portal', a: [2.2, 5.8], b: [7.0, 9.4] },
      { type: 'laser', a: [4.4, 5.6], b: [8.8, 5.6], on: 1.0, off: 1.6 }] },

  { name: 'Dead drop', hint: 'The gate moves you — cut while the thief is far',
    hooks: [[4.5, 13.4]], capsule: [4.5, 10.8], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[4.5, 9.4], [1.8, 8.6], [1.8, 4.4]], goal: [1.8, 2.6],
    items: [{ type: 'portal', a: [4.5, 8.0], b: [1.8, 10.4] },
      { type: 'spike', pos: [0.6, 5.6] }, { type: 'spike', pos: [3.0, 5.6] },
      { type: 'drone', a: [3.2, 3.6], b: [6.6, 3.6], speed: 2.6 }] },
  { name: 'Pad ladder', hint: 'Pad to pad — both clocks are ticking, and a beam waits between them', par: 3,
    hooks: [[2.4, 13.6]], capsule: [2.4, 12.4], ropes: [{ hook: 0, len: 1.2 }],
    stars: [[2.4, 12.0], [2.4, 9.0], [2.4, 3.4]], goal: [2.4, 2.6],
    items: [{ type: 'magnet', pos: [2.4, 11.8], hold: 5 },
      { type: 'laser', a: [0.4, 10.4], b: [8.6, 10.4], on: 1.0, off: 1.6 },
      { type: 'magnet', pos: [2.4, 7.2], hold: 5 },
      { type: 'laser', a: [0.4, 4.0], b: [8.6, 4.0], on: 1.0, off: 1.8 }] },
  // ---------- Mars: METEOR — tanışma üçlüsü (19 Eyl 2026, eski 31-33'ün yerine) ----------
  // 31 tanışma: meteor hattı düşüş yolunu keser. Geçtikten sonra kes ya da uçarken dokunup parçala.
  { name: 'Meteor lane', hint: 'Meteors cross your path — cut after one flies by, or tap it to smash it', par: 2,
    hooks: [[4.5, 13.6]], capsule: [4.5, 10.8], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[4.5, 9.4], [4.5, 6.0], [4.5, 4.2]], goal: [4.5, 2.6],
    items: [{ type: 'meteor', a: [-1, 7.3], b: [10, 7.9], speed: 4.5, every: 2.6, delay: 0.6 }] },
  // 32: iki ip (Bölüm 2'nin aynası) + salınım yayını çapraz kesen meteor, ilki hemen gelir.
  //     Acele eden vurulur: salınımı meteor GEÇİNCE başlat ya da meteoru parçala.
  { name: 'Incoming', hint: 'A meteor sweeps your swing — start after it passes, or smash it', par: 3,
    hooks: [[5.6, 13.4], [1.7, 12.7]], capsule: [3.4, 9.6], ropes: [{ hook: 0, len: 4.3 }, { hook: 1, len: 3.4 }],
    stars: [[7.5, 9.5], [7.1, 7.0], [6.8, 4.8]], goal: [6.7, 2.6],
    items: [{ type: 'meteor', a: [10, 10.7], b: [-1, 6.7], speed: 5, every: 2.2, delay: 0 }] },
  // 33: Dünya'nın halkası + Mars'ın meteoru. Halka Bex'e sallar ama yayın dibinden meteor geçer:
  //     meteor halkanın ortasını geçince kes (ölçülen güvenli pay: 2,6 sn'nin ~1,6'sı) ya da parçala.
  { name: 'Ring of fire', hint: 'The ring swings you through the meteor lane — wait for it to pass', par: 2,
    hooks: [[7.15, 13.2]], capsule: [7.15, 10.6], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[7.15, 9.7], [5.3, 6.85], [4.05, 7.35]], goal: [2.75, 8.6],
    items: [{ type: 'grab', pos: [5.3, 8.8], r: 2.0 },
      { type: 'meteor', a: [-1, 6.6], b: [10, 7.2], speed: 5.5, every: 2.6, delay: 0.4 }] },
  { name: 'Storm climb', hint: 'Up on the balloon, steer left, pop it over Bex', par: 3,
    hooks: [[6.8, 13.6]], capsule: [6.8, 10.6], ropes: [{ hook: 0, len: 3.0 }],
    stars: [[6.8, 9.4], [5.4, 12.0], [2.6, 10.0]], goal: [2.4, 2.6],
    items: [{ type: 'balloon', pos: [6.8, 8.4] },
      { type: 'jet', pos: [8.2, 11.6], dir: [-1, 0] },
      { type: 'spike', pos: [5.0, 5.6] }] },
  // 35 ve 38: Mars'ta lazerler GIZLI (stealth, 19 Eyl 2026) — yayicilar da gorunmez, isin yalniz uyarida/acikken
  { name: 'Dust lock', hint: 'The dust hides the beam — watch where it flashes, then cut on the dark beat',
    hooks: [[7.0, 13.4]], capsule: [7.0, 10.6], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[6.9, 8.8], [5.8, 6.2], [4.3, 3.6]], goal: [3.2, 2.6],
    items: [{ type: 'planet', pos: [3.4, 7.4], pull: 34, range: 4.6 },
      { type: 'laser', a: [0.4, 4.6], b: [8.6, 4.6], on: 0.9, off: 2.5, stealth: true }] },

  { name: 'Relay', hint: 'Two gates, two beams — one drop has to clear both',
    hooks: [[2.0, 13.4]], capsule: [2.0, 11.2], ropes: [{ hook: 0, len: 2.2 }], par: 2,
    stars: [[2.0, 10.6], [7.2, 8.2], [4.5, 5.0]], goal: [4.5, 2.6],
    items: [{ type: 'magnet', pos: [2.0, 10.0] },
      { type: 'portal', a: [2.0, 6.8], b: [7.2, 10.4] },
      { type: 'laser', a: [5.8, 9.3], b: [8.6, 9.3], on: 1.0, off: 2.0 },
      { type: 'portal', a: [7.2, 6.2], b: [4.5, 8.6] },
      { type: 'laser', a: [2.8, 6.6], b: [6.4, 6.6], on: 1.0, off: 1.6 }] },
  { name: 'Red run', hint: 'Jet to the pad — the thief patrols right under Bex', par: 3,
    hooks: [[1.8, 13.6]], capsule: [1.8, 10.6], ropes: [{ hook: 0, len: 3.0 }],
    stars: [[1.8, 9.0], [3.6, 7.95], [5.4, 5.6]], goal: [5.4, 2.6],
    items: [{ type: 'jet', pos: [0.7, 7.8], dir: [1, 0.3] },
      { type: 'magnet', pos: [5.4, 7.4] },
      { type: 'drone', a: [2.2, 3.7], b: [5.4, 3.7], speed: 2.0 }] },
  { name: 'Dark beat', hint: 'Three hidden beams, one rhythm — remember where they flash',
    hooks: [[4.5, 13.8]], capsule: [4.5, 11.4], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[4.5, 10.4], [4.5, 7.6], [4.5, 5.0]], goal: [4.5, 2.6],
    items: [{ type: 'laser', a: [0.4, 9.0], b: [8.6, 9.0], on: 0.8, off: 2.2, stealth: true },
      { type: 'laser', a: [0.4, 6.4], b: [8.6, 6.4], on: 1.0, off: 2.0, stealth: true },
      { type: 'laser', a: [0.4, 3.8], b: [8.6, 3.8], on: 1.2, off: 1.8, stealth: true }] },
  { name: 'Deep well', hint: 'The well swings you past the thief — go when he turns',
    hooks: [[6.8, 13.4]], capsule: [6.8, 10.6], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[6.5, 8.8], [5.4, 6.2], [3.9, 3.6]], goal: [2.8, 2.6],
    items: [{ type: 'planet', pos: [3.2, 7.4], pull: 34, range: 4.6 },
      { type: 'drone', a: [0.6, 4.8], b: [3.0, 4.8], speed: 2.2 }] },
  { name: 'Ferry line', hint: 'Ride up through the beam, steer, pop it over Bex', par: 3,
    hooks: [[2.2, 13.6]], capsule: [2.2, 10.6], ropes: [{ hook: 0, len: 3.0 }],
    stars: [[2.2, 9.4], [3.6, 12.0], [6.4, 10.0]], goal: [6.6, 2.6],
    items: [{ type: 'balloon', pos: [2.2, 8.4] },
      { type: 'jet', pos: [0.8, 11.6], dir: [1, 0] },
      { type: 'laser', a: [0.4, 13.2], b: [8.6, 13.2], on: 0.9, off: 3.1 }] },
  { name: 'Gate keeper', hint: 'Drop on the dark beat — the gate spits you out the far side', par: 2,
    hooks: [[7.2, 13.4]], capsule: [7.2, 11.2], ropes: [{ hook: 0, len: 2.2 }],
    stars: [[7.2, 10.6], [2.4, 8.0], [2.4, 3.8]], goal: [2.4, 2.6],
    items: [{ type: 'magnet', pos: [7.2, 10.0] },
      { type: 'portal', a: [7.2, 6.4], b: [2.4, 9.6] },
      { type: 'laser', a: [0.4, 5.4], b: [8.6, 5.4], on: 1.0, off: 2.0 }] },
  { name: 'Rock garden', hint: 'Thread the rocks twice — the gate moves the lane',
    hooks: [[4.5, 13.4]], capsule: [4.5, 11.0], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[4.5, 9.8], [2.0, 8.4], [2.0, 4.2]], goal: [2.0, 2.6],
    items: [{ type: 'portal', a: [4.5, 6.0], b: [2.0, 9.6] },
      { type: 'spike', pos: [3.0, 8.6] }, { type: 'spike', pos: [6.0, 8.6] },
      { type: 'spike', pos: [0.6, 6.4] }, { type: 'spike', pos: [3.4, 6.4] },
      { type: 'drone', a: [3.2, 4.2], b: [6.8, 4.2], speed: 2.6 }] },

  { name: 'Gauntlet', hint: 'One beam, two rows of rock — and a thief in the middle',
    hooks: [[4.5, 13.6]], capsule: [4.5, 11.2], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[4.5, 10.2], [4.5, 7.2], [4.5, 5.9]], goal: [4.5, 2.6],
    items: [{ type: 'laser', a: [0.4, 8.8], b: [8.6, 8.8], on: 1.0, off: 2.0 },
      { type: 'spike', pos: [3.0, 6.0] }, { type: 'spike', pos: [6.0, 6.0] },
      { type: 'spike', pos: [2.2, 4.0] }, { type: 'spike', pos: [6.8, 4.0] },
      { type: 'drone', a: [1.6, 4.9], b: [4.5, 4.9], speed: 2.2 }] },
  { name: 'Split second', hint: 'The first star hands you a balloon — ride it past the thief', par: 2,
    hooks: [[6.6, 13.2]], capsule: [6.6, 10.8], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[6.6, 9.4], [6.6, 11.2], [6.6, 12.8]], goal: [6.6, 2.6],
    items: [{ type: 'balloon', pos: [6.6, 9.4] },
      { type: 'drone', a: [1.4, 12.2], b: [3.6, 12.2], speed: 2.2 },
      { type: 'laser', a: [0.4, 5.0], b: [8.6, 5.0], on: 0.8, off: 1.2 },
      { type: 'spike', pos: [5.0, 3.4] }, { type: 'spike', pos: [8.2, 3.4] }] },
  { name: 'Storm chain', hint: 'Three gates, one cut',
    hooks: [[1.6, 13.4]], capsule: [1.6, 11.0], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[1.6, 9.6], [4.8, 9.6], [7.6, 9.0]], goal: [4.2, 2.6],
    items: [{ type: 'portal', a: [1.6, 8.4], b: [4.8, 11.4] },
      { type: 'portal', a: [4.8, 8.0], b: [7.6, 11.0] },
      { type: 'portal', a: [7.6, 7.2], b: [4.2, 5.6] },
      { type: 'laser', a: [0.4, 4.0], b: [8.6, 4.0], on: 1.2, off: 2.0 }] },
  // ---------- Jüpiter: RÜZGÂR KUŞAĞI (`wind`) — tanışma üçlüsü (19 Eyl 2026, eski High wire / Blind spot / Crosswind'in yerine) ----------
  // 46 tanışma: kapsül rüzgârın içinde asılı, ip yana yatar. Ne zaman kesilirse kesilsin rüzgâr Bex'e taşır (ölçüldü).
  { name: 'Trade winds', hint: 'The wind leans on the rope — cut, and let it carry the capsule to Bex', par: 1,
    hooks: [[2.0, 14.2]], capsule: [2.0, 11.4], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[3.9, 10.5], [4.9, 7.7], [5.67, 4.5]], goal: [6.05, 2.6],
    items: [{ type: 'wind', y: 11.0, h: 3.0, speed: 4 }] },
  // 47: balonla iki zıt rüzgârdan yüksel; iki kuşak ARASINDAKİ sakin boşlukta patlat (y 9,2-10,7 hepsi 3 yıldız),
  //     alttaki kuşak düşüşü Bex'e düzeltir. Geç patlatan üst rüzgârla sola savrulur.
  { name: 'Sky current', hint: 'Ride the balloon up — pop it in the calm gap between the winds', par: 2,
    hooks: [[1.6, 7.4]], capsule: [1.6, 5.0], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[2.1, 7.6], [3.3, 9.9], [3.9, 6.2]], goal: [4.4, 2.6],
    items: [{ type: 'balloon', pos: [1.6, 2.4] }, { type: 'wind', y: 7.6, h: 2.4, speed: 2 }, { type: 'wind', y: 12.2, h: 2.4, speed: -2 }] },
  // 48: fırtına (rüzgâr + Dünya'nın halkası). Rüzgâr durulunca kes -> halkaya savrul -> SOLA giderken bırak
  //     (x 7,0-5,5 arası) -> alttaki ters rüzgâr Bex'e getirir. Durulmadan kesen halkayı ıskalar.
  { name: 'Gale', hint: 'Let the gale settle, ride it to the ring — let go swinging left, the low wind brings you home', par: 2,
    hooks: [[2.0, 14.2]], capsule: [2.0, 11.4], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[4.1, 10.0], [6.3, 5.95], [4.1, 4.5]], goal: [3.4, 2.6],
    items: [{ type: 'wind', y: 11.0, h: 3.0, speed: 4 }, { type: 'grab', pos: [6.3, 7.6], r: 1.7 },
      { type: 'wind', y: 4.2, h: 2.2, speed: -3 }] },
  // ---------- Jüpiter: TESLİM SAYACI (`time`) — tanışma (19 Eyl 2026, eski 49 Last gate'in yerine) ----------
  // 49 tanışma: tehlikesiz iki ped; kusursuz çözüm ~3,2 sn, süre 12 sn. Pedden bırakınca sürünme süreyi yer.
  { name: 'Countdown', hint: 'The clock is running — tap each pad the moment the capsule settles', par: 3, time: 12,
    hooks: [[5.6, 14.2]], capsule: [5.6, 12.4], ropes: [{ hook: 0, len: 1.8 }],
    stars: [[5.6, 9.2], [5.6, 5.6], [5.6, 4.2]], goal: [5.6, 2.6],
    items: [{ type: 'magnet', pos: [5.6, 10.6] }, { type: 'magnet', pos: [5.6, 7.0] }] },
  // 50 ve 51'e sayac eklendi (19 Eyl 2026): kusursuz cozum 1,9 / 3,5 sn -> sure 14 / 12 sn
  { name: 'Gate thief', hint: 'Two beams, then a thief holding the gate — tap it to stun it', par: 2, time: 14,
    teach: { item: 5 },   // hirsiz dron: cozum ona DOKUNMAK, ogretici el uzerinde durur (bolum ilk kez bitene dek)
    hooks: [[3.0, 14.0]], capsule: [3.0, 12.2], ropes: [{ hook: 0, len: 1.8 }],
    stars: [[3.0, 11.0], [7.4, 8.2], [7.4, 4.4]], goal: [7.4, 2.6],
    items: [{ type: 'laser', a: [0.4, 9.8], b: [6.0, 9.8], on: 1.2, off: 1.8 },
      { type: 'laser', a: [0.4, 6.6], b: [6.0, 6.6], on: 1.4, off: 1.6 },
      { type: 'portal', a: [3.0, 4.4], b: [7.4, 11.6] },
      { type: 'spike', pos: [6.0, 9.2] }, { type: 'spike', pos: [8.8, 9.2] },
      { type: 'drone', a: [7.4, 6.2], b: [7.4, 7.2], speed: 1.0 }] },

  // ---------- Evren 3 · Bölüm 51+ (kaotik) ----------
  // 51: Bex artık aşağıda değil — yanda. Balon yukarı taşır, jet akıntısı yana savurur,
  // balonu Bex'in üstünde patlatırsın. Yeni mekanik yok, alışkanlık kırılıyor.
  { name: 'Wrong way up', hint: 'Bex waits to the side — ride the jet stream, pop the balloon over him', par: 3, time: 12,
    hooks: [[3.4, 13.4]], capsule: [3.4, 10.6], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[3.4, 8.6], [5.6, 8.1], [7.5, 8.6]], goal: [7.5, 6.8],
    items: [{ type: 'balloon', pos: [3.4, 5.6] }, { type: 'jet', pos: [2.2, 6.9], dir: [1, 0] }] },

  // 52: FITIL. Balon artik sonsuza kadar tasimiyor - takildigi anda geri sayiyor.
  // Ogretici kurgu: etrafta baska tehlike yok, tek is "balon patlamadan jeti atesle".
  // Fitili bilerek comert (5 sn); dunya balon hiziyla ~5 sn yuksekliginde, yani
  // daha uzun bir fitil hic ateslenmezdi (kapsul once tepeden cikardi).
  { name: 'Short fuse', hint: 'The fuse decides when you fall — and a beam guards the floor', par: 2,
    hooks: [[7.0, 13.6]], capsule: [7.0, 11.2], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[7.0, 8.0], [5.2, 7.38], [2.8, 8.0]], goal: [2.8, 2.6],
    items: [{ type: 'balloon', pos: [7.0, 1.6], fuse: 3.6 },
      { type: 'jet', pos: [8.1, 6.2], dir: [-1, 0] },
      { type: 'laser', a: [0.4, 5.0], b: [5.2, 5.0], on: 0.9, off: 1.5 }] },

  // 53: SURUKLENEN MOLOZ. Dusus hatti tanidik ve dumduz; is, iki tasin da yoldan
  // cekildigi ani beklemek. Taslar yavas (0,9-1,3 birim/sn) - pencere comert.
  { name: 'Debris drift', hint: 'The rocks drift across your line — wait for the gap', par: 1,
    hooks: [[4.5, 13.6]], capsule: [4.5, 11.0], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[4.5, 9.8], [4.5, 7.0], [4.5, 4.2]], goal: [4.5, 2.6],
    items: [{ type: 'spike', a: [1.4, 8.6], b: [7.6, 8.6], speed: 1.0 },
      { type: 'spike', a: [7.6, 5.4], b: [1.4, 5.4], speed: 1.3 }] },

  // 54: uc yeni sey bir arada - fitil + suruklenen moloz + hirsiz dron. Bex solda, ortada.
  { name: 'Crossfire', hint: 'Rock, thief and a burning fuse — Bex waits on the left', par: 3,
    hooks: [[6.8, 13.6]], capsule: [6.8, 11.2], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[6.8, 8.0], [5.0, 7.6], [2.82, 9.0]], goal: [2.8, 7.5],
    items: [{ type: 'balloon', pos: [6.8, 1.6], fuse: 5 },
      { type: 'jet', pos: [8.1, 6.0], dir: [-1, 0] },
      { type: 'spike', a: [3.8, 8.4], b: [7.4, 8.4], speed: 1.2 },
      { type: 'drone', a: [1.2, 14.0], b: [4.6, 14.0], speed: 2.2 }] },

  // 55: EVREN 3'UN KAPANISI - dort dersin hepsi arka arkaya:
  // tas (53) -> fitil (52) -> jet akintisi (51) -> hirsiz (54) -> gezegen cekimi son dususu buker.
  { name: "Storm's eye", hint: 'Everything at once — thread the rocks, ride, escape, let the planet bend you home', par: 3,
    hooks: [[3.0, 13.8]], capsule: [3.0, 11.4], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[3.0, 9.0], [5.25, 4.94], [6.5, 6.3]], goal: [6.95, 4.6],
    items: [{ type: 'balloon', pos: [3.0, 1.8], fuse: 5 },
      { type: 'jet', pos: [1.6, 3.4], dir: [1, 0] },
      { type: 'spike', a: [3.0, 9.4], b: [6.6, 9.4], speed: 1.1 },
      { type: 'drone', a: [3.6, 13.4], b: [7.4, 13.4], speed: 2.2 },
      { type: 'planet', pos: [8.6, 4.0], pull: 11, range: 3.0 }] },

  // ---------- 56-60: JUPITER GOREVI'nin son bes bolumu ----------
  // DERS (Bolum 44'te yasandi): ayni bolumdeki iki isina AYNI dongu ver (on+off esit olsun).
  // Farkli dongu verirsen fazlar birbirine gore kayar ve tek bir birakis ani ikisini birden yakalayamaz.
  // ---------- Jüpiter: SÜPÜREN LAZER (pivot) — 19 Eyl 2026, eski Belt runner / Belt thief'in yerine ----------
  // 56 tanışma: deniz feneri gibi tam tur atan ışın. Ölçülen güvenli kesim: ışın açısı 90°-240° (yolunu geçmiş).
  { name: 'Lighthouse', hint: 'The beam sweeps like a lighthouse — cut once it has passed your line', par: 1,
    hooks: [[4.5, 13.8]], capsule: [4.5, 11.2], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[4.5, 9.5], [4.5, 7.0], [4.5, 4.8]], goal: [4.5, 2.6],
    items: [{ type: 'laser', pivot: [2.1, 7.0], len: 4.2, spin: 50, angle: 90 }] },
  // 57: silecek gibi salınan ışın + ped + teslim sayacı (14 sn). Güvenli bırakma: salınımın %40-%80'i.
  { name: 'Clockwork', hint: 'Hold on the pad — drop while the wiper swings away, before the clock runs out', par: 2, time: 14,
    hooks: [[2.6, 14.2]], capsule: [2.6, 12.2], ropes: [{ hook: 0, len: 2.0 }],
    stars: [[2.6, 9.0], [2.6, 6.8], [2.6, 4.4]], goal: [2.6, 2.6],
    items: [{ type: 'magnet', pos: [2.6, 10.6] }, { type: 'laser', pivot: [4.6, 5.2], len: 3.8, swing: [15, 165], period: 3.2 }] },
  { name: 'Deep pull', hint: 'The giant bends your fall — the belt below blinks', 
    hooks: [[2.2, 13.4]], capsule: [2.2, 10.6], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[2.2, 9.0], [2.6, 5.6], [3.05, 3.6]], goal: [3.3, 2.6],
    items: [{ type: 'planet', pos: [6.0, 6.6], pull: 30, range: 4.4 },
      { type: 'laser', a: [0.4, 4.8], b: [4.6, 4.8], on: 1.0, off: 2.0 }] },
  { name: 'Updraft', hint: 'Fire the updraft early — the climb threads between the rocks', par: 2,
    hooks: [[2.0, 13.6]], capsule: [2.0, 11.2], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[2.0, 8.6], [3.75, 8.0], [5.85, 6.0]], goal: [5.87, 2.6],
    items: [{ type: 'balloon', pos: [2.0, 2.0], fuse: 4 },
      { type: 'jet', pos: [0.6, 7.0], dir: [1, 0.2] },
      { type: 'spike', pos: [3.2, 9.4] }, { type: 'spike', pos: [7.2, 9.4] }] },
  // 60: JUPITER FINALI — ped (zamanlama) -> isin -> gecit -> gecidi tutan hirsiz (sersemletme)
  { name: 'Eye of the giant', hint: 'Drop on the dark beat, ride the gate, then stun what waits below', par: 3,
    teach: { item: 4 },
    hooks: [[2.4, 13.8]], capsule: [2.4, 12.6], ropes: [{ hook: 0, len: 1.2 }],
    stars: [[2.4, 12.2], [7.2, 9.0], [7.2, 3.6]], goal: [7.2, 2.6],
    items: [{ type: 'magnet', pos: [2.4, 11.8] },
      { type: 'laser', a: [0.4, 10.4], b: [5.0, 10.4], on: 1.2, off: 1.8 },
      { type: 'portal', a: [2.4, 7.4], b: [7.2, 11.4] },
      { type: 'spike', pos: [5.2, 8.2] },
      { type: 'drone', a: [7.2, 6.0], b: [7.2, 7.0], speed: 1.0 }] },

  // ---------- SATÜRN · RAYLI KANCA (`rail`) — tanışma üçlüsü (19 Eyl 2026) ----------
  // 61 tanışma: kanca halka üstünde döner (45°/sn), kapsül ona asılı çember çizer. Kanca 105°-210°'deyken
  //    (Bex'in üstü) kesilirse hepsi 3 yıldız (ölçüldü; turun ~üçte biri).
  //    + meteor (19 Eyl 2026, "Satürn sıkıcı"): sağdaki meteor pencere açılmadan kapsülü bulur -> patlatmak şart;
  //    sonra 105°-150°'de kes. Geç kalanı soldaki ikinci meteor bulur; onu da patlatan 215°'ye kadar kesebilir (ölçüldü).
  { name: 'Ring rider', hint: 'Smash the meteors, then cut when the hook carries you over Bex', par: 2,
    hooks: [[6.3, 11.0]], capsule: [6.3, 8.8], ropes: [{ hook: 0, len: 2.2 }],
    stars: [[5.7, 10.27], [4.4, 10.58], [2.7, 6.0]], goal: [2.6, 2.6],
    items: [{ type: 'rail', hook: 0, center: [4.5, 11.0], spin: 45 },
      { type: 'meteor', a: [10, 10.5], b: [-1, 10.5], speed: 4, every: 8, delay: 0 },
      { type: 'meteor', a: [-1, 9.2], b: [10, 9.2], speed: 4, every: 8, delay: 2.1 }] },
  // 62: düz ray (teleferik), yavaş (0,9 birim/sn) ki kapsül sallanmadan taşınsın. Sağa giderken kanca x 4,4-5,6'dayken
  //    kes -> iki kayanın arasından Bex'e. Dönüş yolunda kesen kayaya çarpar.
  { name: 'Cable car', hint: 'Ride the cable — cut as the car reaches the gap above Bex', par: 1,
    hooks: [[1.4, 13.6]], capsule: [1.4, 10.8], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[3.5, 10.75], [5.55, 7.4], [5.75, 4.2]], goal: [5.9, 2.6],
    items: [{ type: 'rail', hook: 0, to: [7.6, 13.6], speed: 0.9 }, { type: 'spike', pos: [3.9, 5.4] }, { type: 'spike', pos: [7.9, 5.4] }] },
  // 63 sapan: hızlı dönen kanca (95°/sn) kapsülü fırlatır; 315°-15° arasında bırakan altın halkaya uçar,
  //    halka onu Bex'e sallar (Dünya'nın halkası + Satürn'ün rayı).
  { name: 'Slingshot ring', hint: 'The ring hook whips you around — let go as it swings toward the gold ring', par: 2,
    hooks: [[4.2, 11.4]], capsule: [4.2, 9.6], ropes: [{ hook: 0, len: 1.8 }],
    stars: [[2.6, 11.15], [4.75, 8.55], [5.9, 5.55]], goal: [7.2, 6.3],
    items: [{ type: 'rail', hook: 0, center: [2.6, 11.4], spin: 95 }, { type: 'grab', pos: [5.9, 7.3], r: 1.8 }] },

  // ---------- SATÜRN · İP KEMİRGENİ (`crawler`) — 19 Eyl 2026 ----------
  // 64 tanışma: uzun yanan lazer (2,4 açık / 1,6 kapalı) bekletir, kemirgen ~5. sn'de kapsüle varır.
  //    İlk karanlıkta kes ya da kemirgene dokunup ikinci karanlığı bekle. El kemirgenin üstünde.
  { name: 'Crawler', hint: 'Something is climbing down your rope — tap it off, and cut on the dark beat', par: 2,
    teach: { item: 1, time: 3 },
    hooks: [[4.5, 13.8]], capsule: [4.5, 10.8], ropes: [{ hook: 0, len: 3.0 }],
    stars: [[4.5, 9.0], [4.5, 5.0], [4.5, 3.8]], goal: [4.5, 2.6],
    items: [{ type: 'laser', a: [0.4, 6.4], b: [8.6, 6.4], on: 2.4, off: 1.6 }, { type: 'crawler', rope: 0, delay: 1, speed: 0.6 }] },
  // 65: teleferik (62'nin aynası) + kemirgen. Kemirgen teleferik geçide varmadan kapsüle ulaşır -> ATMAK şart.
  { name: 'Night ferry', hint: 'The crawler is faster than the car — tap it off, then cut at the gap', par: 2,
    hooks: [[7.6, 13.6]], capsule: [7.6, 10.8], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[5.5, 10.75], [3.45, 7.4], [3.25, 4.2]], goal: [3.1, 2.6],
    items: [{ type: 'rail', hook: 0, to: [1.4, 13.6], speed: 0.9 }, { type: 'spike', pos: [5.1, 5.4] }, { type: 'spike', pos: [1.1, 5.4] },
      { type: 'crawler', rope: 0, delay: 0.4, speed: 1.3 }] },
  // 66 usta: 61'in aynası, ters yönde ve yavaş yörünge; aynı ipte iki kemirgen (2,5 ve 3,5. sn'de varır).
  //    İkisini de at, kanca 340°-60° (Bex'in üstü) iken kes.
  { name: 'Crawler ring', hint: 'Two crawlers ride the ring with you — knock both off, then cut over Bex', par: 3,
    hooks: [[2.7, 11.0]], capsule: [2.7, 8.8], ropes: [{ hook: 0, len: 2.2 }],
    stars: [[3.3, 10.27], [4.6, 10.58], [6.3, 6.0]], goal: [6.4, 2.6],
    items: [{ type: 'rail', hook: 0, center: [4.5, 11.0], spin: -35 },
      { type: 'crawler', rope: 0, delay: 0.3, speed: 1.0 }, { type: 'crawler', rope: 0, delay: 1.3, speed: 1.0 }] },

  // ---------- SATÜRN · YÖRÜNGEDE DÖNEN ENGELLER (diken/dron `center`+`r`+`orbit`) — 19 Eyl 2026 ----------
  // 67 tanışma: düşüş hattı, üstünde iki kayanın döndüğü çarkın ortasından geçer. Kayalar 105°-15° iken kes (yarı tur).
  //    Bekleme boş geçmesin (19 Eyl 2026, "Satürn sıkıcı" geri bildirimi): asılı kapsüle iki yandan sırayla meteor gelir,
  //    meteor dönemi = çarkın yarım turu (3,6 sn, kilitli). Çark 170°'den: ilk pencere (2,3-3,5 sn) soldaki meteor
  //    çarpmadan AÇILMAZ -> onu patlatmak şart. Geç kalanı sağdaki meteor bulur (ölçüldü).
  { name: 'Rock wheel', hint: 'Smash the meteors while you wait — cut once the rocks swing clear of your line', par: 2,
    hooks: [[4.5, 13.8]], capsule: [4.5, 11.2], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[4.5, 9.8], [4.5, 7.0], [4.5, 4.0]], goal: [4.5, 2.6],
    items: [{ type: 'spike', center: [4.5, 7.0], r: 1.7, orbit: 50, angle: 170 }, { type: 'spike', center: [4.5, 7.0], r: 1.7, orbit: 50, angle: 350 },
      { type: 'meteor', a: [-1, 11.2], b: [10, 11.2], speed: 4, every: 3.6, delay: 0 },
      { type: 'meteor', a: [10, 11.0], b: [-1, 11.4], speed: 4, every: 3.6, delay: 1.8 }] },
  // 68: hırsız dron çemberde devriye gezer; sol ucu düşüş hattına değer, sağ ucu görüş dışında.
  //     Dron 240°-90° (uzak yarı) iken kes; yanlış anda kestiysen drona dokunup sersemlet.
  //     + meteor (19 Eyl 2026, "fazla kolay"): dron 105°'den başlar -> hemen kesen kaybeder, pencere ~2,4 sn'de açılır.
  //     Sağdaki alçak meteor ondan önce çarpar (patlatmak şart); patlatan 2,4-4,1 sn'de keser, geç kalanı çapraz
  //     meteor bulur, onu da patlatan 6 sn'ye kadar keser (dönem 4 sn = dronun yarım turu, ölçüldü).
  { name: 'Moon thief', hint: 'Smash the meteors — drop while the thief is on the far side, or tap it to stun it', par: 2,
    hooks: [[3.0, 13.8]], capsule: [3.0, 11.2], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[3.0, 9.6], [3.0, 7.0], [3.0, 4.2]], goal: [3.0, 2.6],
    items: [{ type: 'drone', center: [5.6, 7.0], r: 2.2, orbit: 45, angle: 105 },
      { type: 'meteor', a: [10, 11.2], b: [-1, 11.2], speed: 4.5, every: 4, delay: 0 },
      { type: 'meteor', a: [10, 13.6], b: [-1, 9.7], speed: 4.5, every: 4, delay: 2 }] },
  // 69 usta (dişliler): 61'in dönen kancası + kaya çarkı, İKİSİ AYNI HIZDA (45°/sn) kilitli — çark her kanca turunda
  //     iki kez hizalanır, faz kaymaz. Çark 0°'dan başlar (90°'de pencere HİÇ açılmıyordu). Kanca 135°-180° iken kes.
  { name: 'Gears', hint: 'Two wheels turn together — wait until the hook and the rocks line up over Bex', par: 1,
    hooks: [[6.3, 11.0]], capsule: [6.3, 8.8], ropes: [{ hook: 0, len: 2.2 }],
    stars: [[5.7, 10.27], [4.4, 10.58], [2.7, 3.9]], goal: [2.6, 2.6],
    items: [{ type: 'rail', hook: 0, center: [4.5, 11.0], spin: 45 },
      { type: 'spike', center: [2.6, 6.0], r: 1.3, orbit: 45, angle: 0 }, { type: 'spike', center: [2.6, 6.0], r: 1.3, orbit: 45, angle: 180 }] },

  // ---------- SATÜRN · 70-75: karışımlar + final (19 Eyl 2026) ----------
  // 70: teleferik (62) + çapraz meteor; teleferik kaçamaz -> meteoru PARÇALA, sonra geçitte kes. (Mars + Satürn)
  //     + alçak ikinci meteor (19 Eyl 2026): kapsülün asılı hattında sağdan gelir. Çapraz ~2,2 sn'de, alçak ~3,0 sn'de
  //     çarpar (pencere x 4,2'de açılmadan) -> ikisi de şart; kesim x 4,2-5,6 (ölçüldü).
  { name: 'Meteor ferry', hint: 'Two meteors cross the cable — smash both, then cut at the gap', par: 3,
    hooks: [[1.4, 13.6]], capsule: [1.4, 10.8], ropes: [{ hook: 0, len: 2.8 }],
    stars: [[3.5, 10.75], [5.55, 7.4], [5.75, 4.2]], goal: [5.9, 2.6],
    items: [{ type: 'rail', hook: 0, to: [7.6, 13.6], speed: 0.9 }, { type: 'spike', pos: [3.9, 5.4] }, { type: 'spike', pos: [7.9, 5.4] },
      { type: 'meteor', a: [10, 14], b: [-1, 8.5], speed: 5, every: 4, delay: 0 },
      { type: 'meteor', a: [10, 10.8], b: [-1, 10.8], speed: 4.5, every: 4, delay: 0.9 }] },
  // 71: 61'in yörüngesi + sağa esen rüzgâr (Jüpiter). "Kanca Bex'in üstündeyken" kuralı artık tutmaz:
  //     kanca 270°-330° (Bex'e varmadan) iken bırak, rüzgâr taşır.
  //     Zorlaştırıldı (19 Eyl 2026, "fazla kolay"): yörünge 45 -> 60°/sn (6 sn'lik bekleme 4,4'e iner), ~3,2 sn'de
  //     kapsüle varan kemirgen (atmak şart), geç bırakılanın rüzgârla kaydığı yere kaya (7,95; 4,0).
  //     Ölçüldü: 3 yıldız 260°-290°, kazanç 255°-305°. Hemen kesen rüzgârla Bex'e taşınıyordu -> ikinci kaya (6,9; 7,3)
  //     o yolu keser (ilk 0,65 sn kayıp). Daha sola/alta koyma: geç ama iyi bırakışla yolu y<6'da birleşiyor, ikinci turu da keser.
  //     Kalan açık: ~0,66-0,72 sn'de kesen 2 yıldızla geçer (0,05 sn, elle yakalanmaz).
  { name: 'Ring gale', hint: 'Knock off the crawler — the wind below pushes right, so let go before the hook reaches Bex', par: 2,
    hooks: [[6.3, 11.0]], capsule: [6.3, 8.8], ropes: [{ hook: 0, len: 2.2 }],
    stars: [[5.7, 10.27], [4.4, 10.58], [6.0, 4.4]], goal: [6.8, 2.6],
    items: [{ type: 'rail', hook: 0, center: [4.5, 11.0], spin: 60 }, { type: 'wind', y: 5.6, h: 2.4, speed: 4 },
      { type: 'spike', pos: [7.95, 4.0] }, { type: 'crawler', rope: 0, delay: 0.5, speed: 0.8 }, { type: 'spike', pos: [6.9, 7.3] }] },
  // 72: deniz feneri lazeri (56) ~4 sn bekletir, kemirgen ~2,5 sn'de gelir -> at, ışın geçince kes. (Jüpiter + Satürn)
  //     Üç kemirgen (19 Eyl 2026, geri bildirim): 0,6 sn arayla yola çıkar, ~2,9 / 3,5 / 4,1 sn'de varır — hepsi
  //     pencere (~4,1 sn) açılmadan -> üçünü de atmak şart (biri atlanınca kayıp, ölçüldü). Kesim 90°-140°.
  { name: 'Beacon crawler', hint: 'Wait for the beam to pass — but crawlers keep coming down while you wait', par: 4,
    hooks: [[4.5, 13.8]], capsule: [4.5, 11.2], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[4.5, 9.5], [4.5, 7.0], [4.5, 4.8]], goal: [4.5, 2.6],
    items: [{ type: 'laser', pivot: [2.1, 7.0], len: 4.2, spin: 50, angle: 250 }, { type: 'crawler', rope: 0, delay: 0.5, speed: 1.1 },
      { type: 'crawler', rope: 0, delay: 1.1, speed: 1.1 }, { type: 'crawler', rope: 0, delay: 1.7, speed: 1.1 }] },
  // 73 usta: üst üste iki kaya çarkı, ters yönde AYNI hızda (kilitli). Alt çark 0°'dan (tarandı: 90° ve 135°'te
  //     pencere yok denecek kadar dar). Üst çark 120°-160° iken kes (3 sn'nin ~1 sn'si).
  //    + meteor (19 Eyl 2026): güvenli kesim 1,8-2,9 sn (+3 sn'de bir). Soldaki meteor (dönem 3 sn, uyarı 0,8) pencere
  //    açılmadan çarpar -> patlatmak şart (patlatmadan kesen her anda kaybeder, ölçüldü). Sağdaki kapalı fazda gelir.
  { name: 'Twin wheels', hint: 'Smash the meteors — then cut when both wheels swing clear of your line', par: 2,
    hooks: [[4.5, 14.2]], capsule: [4.5, 11.8], ropes: [{ hook: 0, len: 2.4 }],
    stars: [[4.5, 10.4], [4.5, 7.2], [4.5, 3.8]], goal: [4.5, 2.6],
    items: [{ type: 'spike', center: [4.5, 9.0], r: 1.4, orbit: 60, angle: 0 }, { type: 'spike', center: [4.5, 9.0], r: 1.4, orbit: 60, angle: 180 },
      { type: 'spike', center: [4.5, 5.4], r: 1.4, orbit: -60, angle: 0 }, { type: 'spike', center: [4.5, 5.4], r: 1.4, orbit: -60, angle: 180 },
      { type: 'meteor', a: [-0.4, 11.8], b: [10, 11.8], speed: 4.2, warn: 0.8, every: 3, delay: 0 },
      { type: 'meteor', a: [10, 11.6], b: [-1, 12.0], speed: 4, every: 3, delay: 1.5 }] },
  // 74 usta: 16'nın altın halkası kendiliğinden Bex'e sallar, yayın dibinde kaya çarkı döner. Çark 120°-165° iken kes.
  { name: 'Ring and wheel', hint: 'The ring swings you through the wheel — cut when the rocks turn away', par: 1,
    hooks: [[1.85, 13.2]], capsule: [1.85, 10.6], ropes: [{ hook: 0, len: 2.6 }],
    stars: [[1.85, 9.7], [3.7, 6.85], [4.95, 7.35]], goal: [6.25, 8.6],
    items: [{ type: 'grab', pos: [3.7, 8.8], r: 2.0 },
      { type: 'spike', center: [3.7, 5.3], r: 1.1, orbit: 45, angle: 0 }, { type: 'spike', center: [3.7, 5.3], r: 1.1, orbit: 45, angle: 180 }] },
  // 75 FİNAL: 63'ün sapanı + kemirgen (önce at) + halkanın yayında kaya çarkı. Çark kancaya KİLİTLİ (95 -> 47,5°/sn,
  //     desen her kanca turunda aynı). Çark 150°'den (tarandı: 0/45/90'da pencere yok). Kanca 320°-10° iken bırak.
  { name: 'Ring road', hint: 'Everything Saturn taught you — knock off the crawler, sling to the ring, mind the wheel', par: 2,
    hooks: [[4.2, 11.4]], capsule: [4.2, 9.6], ropes: [{ hook: 0, len: 1.8 }],
    stars: [[2.6, 11.15], [4.75, 8.55], [5.9, 5.55]], goal: [7.2, 6.3],
    items: [{ type: 'rail', hook: 0, center: [2.6, 11.4], spin: 95 }, { type: 'grab', pos: [5.9, 7.3], r: 1.8 },
      { type: 'crawler', rope: 0, delay: 0.5, speed: 1.0 },
      { type: 'spike', center: [5.9, 4.3], r: 1.0, orbit: 47.5, angle: 150 }, { type: 'spike', center: [5.9, 4.3], r: 1.0, orbit: 47.5, angle: 330 }] },
];

// ---------- EVRENLER (bölüm kümeleri) ----------
// Her evrenin kendi göğü ve kapanış sahnesi var. Son bölümü biten oyuncu kapanışı
// görür; arkadan başka evren geliyorsa "Next chapter" ile oraya geçer.
// Bölüm eklerken yalnızca `to` değerini büyüt — gerisi kendiliğinden uyar.
// Gok (Sleek Sci-Fi, 1 Oca 2027): alt ton hep ayni derin uzay (#070a1f); gorevin rengi yalniz tepeden iner.
// neb = bulutsu rengi (js/scene.js · nebula), toz = [beyaz, gorev tonu, mor].
export const CHAPTERS = [
  // Gezegen gorevleri: her biri TAM 15 bolum. Sinirlari degistirmek bolumleri yeniden "boyar" —
  // gok/sis/toz/firtina bolume degil GOREVE bagli (js/main.js · setBackdrop(chapterOf(i))).
  { name: 'Moon mission', sub: 'Home orbit', from: 0, to: 14, medal: { name: 'Moon', cls: 'moon' }, music: 'moon',   // kendi parçası (js/audio.js · TRACKS)
    sky: ['#1c1648', '#0d1340', '#070a1f'], fog: 0x0b1030, dust: [0xffffff, 0x9fd8ff, 0xc9b6ff], neb: 0x8a7cff,
    end: { kicker: 'Moon mission · final delivery', title: 'MOON', title2: 'CLEARED', sub: 'YOU BROUGHT BEX HOME',
      note: t => `Every capsule delivered — ${t}. Bex's core is full and the quiet orbit is yours. But the light he leaves behind tears a seam in the dark, and a faint signal answers from the far side.`,
      btn: 'Next mission' } },
  { name: 'Earth mission', sub: 'Ember reach', from: 15, to: 29, medal: { name: 'Earth', cls: 'earth' }, music: 'earth',   // kendi parçası (js/audio.js · TRACKS)
    sky: ['#3a1238', '#1c0c34', '#070a1f'], fog: 0x120a26, dust: [0xffffff, 0xffc9a6, 0xff9ad0], neb: 0xff4fa3,
    end: { kicker: 'Earth mission · final delivery', title: 'EMBER', title2: 'CLEARED', sub: 'BEX FLIES ON',
      note: t => `${t}. The ember sky closes behind Bex — but the seam he tore open is still there, and the signal from the far side is louder now. Something is waiting in the static.`,
      btn: 'Next mission' } },
  { name: 'Mars mission', sub: 'Storm reach', from: 30, to: 44, medal: { name: 'Mars', cls: 'mars' }, music: 'mars',   // kendi parçası (js/audio.js · TRACKS)
    sky: ['#1d4a3c', '#1c1a44', '#070a1f'], fog: 0x0a0c1c, dust: [0xffffff, 0x9dffc8, 0xc9b6ff], neb: 0x39e6a0,
    storm: true,   // sürüklenen moloz + uzak şimşek (js/scene.js · updateStorm) — yalnızca dekor, çarpışma yok
    // Görev açılmadan önce bir kez gösterilir (js/gate.js · progress.gate2)
    gate: { kicker: 'Signal lost', btn: 'Proceed',
      lines: ['The easy runs are over.',
        'Beyond this seam the sky is broken — the rocks drift, the light flickers.',
        'And something out there wants the capsule more than Bex does.'] },
    end: { kicker: 'Mars mission · final delivery', title: 'STORM', title2: 'CLEARED', sub: 'THE RED DUST SETTLES',
      note: t => `${t}. Bex rides out the broken sky and the static finally falls quiet — but only because something much larger is listening now, far out where the giant turns.`,
      btn: 'Next mission' } },
  { name: 'Jupiter mission', sub: 'Belt of the giant', from: 45, to: 59, medal: { name: 'Jupiter', cls: 'jupiter' }, music: 'jupiter',   // kendi parçası (js/audio.js · TRACKS)
    sky: ['#4a2c18', '#241a3c', '#070a1f'], fog: 0x0c0a1c, dust: [0xffffff, 0xffd9a0, 0xc9b6ff], neb: 0xff8a4a,
    // Dev gezegenin kuşaklarına iniş: bu görev açılmadan önce bir kez (progress.gate3)
    gate: { kicker: 'The giant turns', btn: 'Descend',
      lines: ['The storm was only the doorstep.',
        'Ahead the giant turns — belts of wind wide enough to swallow a moon.',
        'Bex has never flown this deep. Neither have you.'] },
    end: { kicker: 'Jupiter mission · final delivery', title: 'GIANT', title2: 'CLEARED', sub: 'THE BELTS HOLD',
      note: t => `${t}. Bex climbs out of the giant's shadow with the capsule intact. Saturn's rings are already on the horizon — and they are moving.`,
      btn: 'Next mission' } },
  // Satürn (19 Eyl 2026): raylı kanca (`rail`), ip kemirgeni (`crawler`), yörüngede dönen diken/dron. 15 bölüm TAMAM.
  { name: 'Saturn mission', sub: 'The ring road', from: 60, to: 74, medal: { name: 'Saturn', cls: 'saturn' }, music: 'saturn',
    sky: ['#4a4030', '#22244a', '#070a1f'], fog: 0x0c0c1e, dust: [0xffffff, 0xffe6b0, 0xc8dcff], neb: 0xe3c07a,
    gate: { kicker: 'Rings ahead', btn: 'Fly in',
      lines: ['Nothing here stays where you left it.',
        'The hooks ride the rings, round and round — the rope goes wherever they go.',
        'Let go at the right moment and the ring throws you home.'] },
    end: { kicker: 'Saturn mission · final delivery', title: 'RINGS', title2: 'CLEARED', sub: 'THE RING ROAD IS BEHIND YOU',
      note: t => `${t}. Bex rode every ring and slipped every crawler. Out past the ice, a pale planet spins on its side — Uranus is waiting, and it plays by different rules.`,
      btn: 'Continue' } },
];
// Sonraki gezegen görevleri — henüz bölümü yok, rozet ekranında kilitli durur.
// Bölüm eklendikçe buradan CHAPTERS'a taşınır (from/to + sky/fog/dust/end ile).
export const FUTURE_CHAPTERS = [
  { name: 'Uranus mission',  medal: { name: 'Uranus',  cls: 'uranus'  } },
  { name: 'Neptune mission', medal: { name: 'Neptune', cls: 'neptune' } },
];
// Bir bölüm hangi evrene ait? (liste kısayken sonraki evren boş olabilir — o zaman ilkine düşer)
export function chapterOf(i) {
  for (const c of CHAPTERS) if (i >= c.from && i <= Math.min(c.to, LEVELS.length - 1)) return c;
  return CHAPTERS[0];
}
// Bu bölüm bir evrenin sonu mu? (kart yerine kapanış sahnesi gelir)
export function chapterEndAt(i) {
  const c = chapterOf(i);
  return i === Math.min(c.to, LEVELS.length - 1) ? c : null;
}
// Kapanıştaki "Next chapter" nereye gider? Sıradaki evrenin ilk bölümü, yoksa null.
export function nextChapterStart(c) {
  const n = CHAPTERS[CHAPTERS.indexOf(c) + 1];
  return n && n.from <= LEVELS.length - 1 ? n.from : null;
}
