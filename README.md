# Capsule

Cut the Rope mantığında, Three.js ile yazılmış, mobil öncelikli neon uzay bulmacası. İpleri kes, enerji kapsülünü Roko'ya teslim et, üç yıldızı topla.

## Kurulum (Windows, VS Code)
1. Node.js kurulu olsun (LTS).
2. Bu klasörü VS Code ile aç, terminalde:
   ```
   npm install
   npm run dev
   ```
3. Terminaldeki `Local:` adresini tarayıcıda aç. Telefonda denemek için aynı Wi-Fi'de `Network:` adresini aç.

Claude Code ile çalışırken: klasörde `claude` yaz; `CLAUDE.md` kuralları otomatik okunur.

## Komutlar
| Komut | Ne yapar |
|---|---|
| `npm run dev` | Geliştirme sunucusu (anında yenilenir) |
| `npm run build` | `dist/` klasörüne üretim derlemesi (PWA dahil) |
| `npm run preview` | `dist/`'i sunar (telefon testi için) |
| `npm test` | 5 seviyeyi otomatik çözer, 3 yıldız bekler (önce `npm run build`; ilk kez `npx playwright install chromium`) |

## Yayınlama (web / PWA)
`npm run build` sonrası `dist/` klasörünü herhangi bir statik barındırmaya (GitHub Pages, Netlify, Vercel, okul sitesi) yükle. Telefonda tarayıcıdan "Ana ekrana ekle" → tam ekran, çevrimdışı çalışan uygulama.
Yeni sürüm çıkarınca `public/sw.js` içindeki `CACHE` adını değiştir (`capsule-v2`), eski önbellek temizlenir.

## Android uygulaması (Capacitor)
Aynı web derlemesi Android uygulamasına sarılır; yeniden yazmak gerekmez.
1. Android Studio kur (Windows'ta yeterli; iOS için Mac + Xcode gerekir).
2. Projede:
   ```
   npm install @capacitor/core @capacitor/cli @capacitor/android
   npx cap init Capsule com.emre.capsule --web-dir=dist
   npm run build
   npx cap add android
   npx cap copy
   npx cap open android
   ```
3. Android Studio'da telefonu bağla → Run. Mağaza için: Build → Generate Signed Bundle (AAB).
Her web değişikliğinden sonra: `npm run build && npx cap copy`.
Hazır `capacitor.config.json` klasörde; `appId`'yi kendi adınla değiştir.

## Klasör yapısı
`CLAUDE.md` içindeki dosya haritasına bak. Seviye eklemek için `js/levels.js`, ayarlar için `js/config.js`.

## Belgeler
- `docs/tasarim-dokumani.md` — araştırma + tasarım (mekanikler, görsel dil, mobil kurallar, adım planı)
- `docs/ilerleme.md` — yapılanların günlüğü (Adım 1–12 tamam)
