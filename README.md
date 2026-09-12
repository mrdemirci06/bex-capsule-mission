# BEX: Capsule Mission

Cut the Rope mantığında, Three.js ile yazılmış, mobil öncelikli neon uzay bulmacası. İpleri kes, enerji kapsülünü Bex'ya teslim et, üç yıldızı topla.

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

## Belgeler
- [`docs/proje-ve-yayin-rehberi.md`](docs/proje-ve-yayin-rehberi.md) — oyunun tanıtımı, teknik künye ve **Google Play'e yükleme rehberi** (ilk kez yayınlayan için adım adım)
- [`docs/tasarim-dokumani.md`](docs/tasarim-dokumani.md) — tasarım kararları · [`docs/ilerleme.md`](docs/ilerleme.md) — günlük

## Android uygulaması (Capacitor)
Aynı web derlemesi Android uygulamasına sarılır; yeniden yazmak gerekmez. Kurulum **yapıldı**, `android/` klasörü depoda.

### Gerekenler (bir kez, bu bilgisayarda kurulu)
- Android Studio — telefonda çalıştırmak / arayüzden derlemek için.
- **Temurin JDK 21** — Android Studio'nun kendi JDK'sı (25) Gradle 8.14 ile çalışmıyor. Yolu `android/gradle.properties` içinde `org.gradle.java.home` ile sabitlendi.
- Android SDK (platform 36, build-tools 36.0.0, platform-tools). Yolu `android/local.properties` (git'e girmez).

### Her web değişikliğinden sonra
```
npm run build
npx cap copy android
```

### Telefonda deneme (hata ayıklama sürümü)
```
cd android && ./gradlew assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
```
Telefonda önce Geliştirici seçenekleri → **USB hata ayıklama** açık olmalı.

### Yayın sürümü (imzalı)
Anahtar bir kez oluşturulur: `powershell -File android/make-keystore.ps1` (parolayı sorar).
Ürettiği `android/capsule-release.jks` ve `android/keystore.properties` **git'e girmez** — ikisini de yedekle, kaybedersen uygulamayı bir daha güncelleyemezsin.
```
cd android
./gradlew assembleRelease    # app/build/outputs/apk/release/app-release.apk  (telefona doğrudan kurulur)
./gradlew bundleRelease      # app/build/outputs/bundle/release/app-release.aab (Play Store'a yüklenir)
```
Sürüm numarası: `android/app/build.gradle` içinde `versionCode` / `versionName`. Mağazaya her yeni yüklemede `versionCode` bir artmalı.

Uygulama dikeye kilitli ve tam ekran (sistem çubukları gizli, kenardan kaydırınca gelir).

## Klasör yapısı
`CLAUDE.md` içindeki dosya haritasına bak. Seviye eklemek için `js/levels.js`, ayarlar için `js/config.js`.

## Belgeler
- `docs/tasarim-dokumani.md` — araştırma + tasarım (mekanikler, görsel dil, mobil kurallar, adım planı)
- `docs/ilerleme.md` — yapılanların günlüğü (Adım 1–12 tamam)
