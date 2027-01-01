// ============================================================================
// PALET — oyunun TEK renk kaynagi (Sleek Sci-Fi, Emre onayladi 1 Oca 2027).
// 3B sahne (scene.js, items.js, stars.js) bu dosyayi kullanir; ayni degerler css/ui.css'in
// :root degiskenlerinde de durur (--cyan, --violet ...). Bir rengi degistirirsen IKISINI de degistir.
//
// Kurallar:
//   ana (etkilesim)  turkuaz  : ip, basilabilir seyler, birincil dugme
//   ikincil (yapi)   mor      : kancalar, raylar, govdeler, halkalar
//   vurgu (enerji)   magenta  : kapsul cekirdegi, kenar isigi, portal cikisi
//   odul             altin    : YALNIZCA yildiz, rozet, odul (baska hicbir nesnede degil)
//   tehlike          mercan / lazer kirmizisi : diken, lazer, meteor, dusman gozu
//   Bex              amber    : karakterin kendi rengi (kimlik), paletin disinda tutulur
// ============================================================================
export const PAL = {
  // zemin
  space: 0x070a1f, navy: 0x0b1030, surface: 0x141a4a,
  // roller
  cyan: 0x39e6ff, violet: 0x8a7cff, magenta: 0xff4fa3, gold: 0xffd54a,
  coral: 0xff6b6b, laser: 0xff3b3b, ember: 0xff7a3d,          // ember: isinan sey (gerilen ip, meteor alevi)
  // acik tonlar (kenar cizgisi, parlama, yazi)
  ink: 0xdff6ff, inkSoft: 0x9fd8ff, muted: 0x5b6a9a, white: 0xffffff,
  cyanSoft: 0x9fe8ff, violetSoft: 0xc9b6ff, magentaSoft: 0xff9ad0,
  // koyu tonlar (metal govde, golge tarafi)
  violetDeep: 0x3a2ab0, violetDark: 0x4a3a8a, hazardDark: 0x5a3a4a,
  // karakter
  amber: 0xe0a040,
};

// Isik kurali: tek ana isik sol ustten (golge sag alta), turkuaz dolgu sagdan, magenta kenar isigi arkadan-alttan.
export const LIGHT = {
  ambient: { color: 0x6a7dff, intensity: 0.35 },
  key:     { color: 0xfff1d6, intensity: 1.6, pos: [-4, 12, 10] },
  fill:    { color: PAL.cyan, intensity: 0.7, pos: [8, 2, 6] },
  rim:     { color: PAL.magenta, intensity: 0.6, pos: [0, -6, -4] },
};

// Kendi isigi olan yuzeyler icin ucer sabit seviye (rastgele deger yok):
//   dim = yapinin ici, base = normal nesne, hot = enerji / etkilesim / tehlike
export const GLOW = { dim: 0.45, base: 0.9, hot: 1.4 };
