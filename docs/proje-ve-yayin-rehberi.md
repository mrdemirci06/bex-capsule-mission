# Capsule — Proje Künyesi ve Yayın Rehberi

Bu dosya iki işe yarar:
1. **Oyun nedir, neyle yapıldı** — projeyi ilk kez görene tek dosyada anlatır.
2. **Google Play'e nasıl yüklenir** — daha önce hiç uygulama yayınlamamış birine, madde madde.

İlgili diğer belgeler: [`tasarim-dokumani.md`](tasarim-dokumani.md) (tasarım kararları), [`ilerleme.md`](ilerleme.md) (ne zaman ne yapıldığının günlüğü), [`../README.md`](../README.md) (komutlar), [`../CLAUDE.md`](../CLAUDE.md) (çalışma kuralları).

---

# BÖLÜM 1 — OYUN

## Tek cümlelik tanıtım
**BEX: Capsule Mission**, ipleri keserek enerji kapsülünü robot Bex'ya ulaştırdığın, uzayda geçen bir fizik-bulmaca oyunudur.

## Mağaza için kısa tanıtım (taslak, İngilizce)
> Cut the ropes and bring the energy capsule home to Bex. Swing it past lasers, smash meteors, ride wind belts and outsmart a thief drone across 75 handcrafted levels in five planet missions — plus a new challenge every day.
>
> Mağazaya kopyalanacak metinlerin tamamı: [`store/magaza-metinleri.md`](store/magaza-metinleri.md)

## Oynanış
Kapsül bir ya da birkaç ipe asılıdır. Parmağını ipin üzerinden kaydırarak keserim; kapsül serbest kalır ve yerçekimiyle düşer, salınır, savrulur. Amaç kapsülü Bex'nun kafasındaki cam kubbeye ulaştırmak, yolda 3 yıldız toplamaktır.

- **Kesmek** = parmağı ipin üzerinden kaydırmak.
- **Dokunmak** = balon, jet, mıknatıs gibi nesneleri tetiklemek.
- **Basılı tutmak** = zamanı yavaşlatmak (nişan almak için; enerjisi sınırlı).

**Kaybetme koşulları:** kapsülün ekrandan çıkması, dikene/lazere/gezegen yüzeyine çarpması, hırsız dronun kapsülü kaçırması.

## Nesneler ve mekanikler
| Nesne | Ne yapar |
|---|---|
| **İp / kanca** | Kapsülü taşır; gerildikçe renk değiştirir, aşırı gerilirse sapan gibi geri çeker |
| **Anti-gravite balonu** | Kapsüle yapışıp yukarı taşır; dokununca patlar |
| **Jet nozulu** | Dokununca 0,8 sn akım üfler; akıma giren kapsül o yöne sürüklenir |
| **Manyetik ped** | Menzilindeki kapsülü çekip havada tutar; dokununca açılıp kapanır |
| **Mini gezegen** | Çevresinde yerçekimi kuyusu; yolu büker, yüzeyine çarpmak kayıptır |
| **Portal** | İki ağız arası ışınlanma; kapsül hızını koruyarak öbür taraftan çıkar |
| **Asteroit dikeni** | Değdiği anda kapsülü parçalar |
| **Lazer kapısı** | Ritimli yanıp söner; açıkken değmek kayıptır (kapanmadan önce uyarı verir) |
| **Hırsız dron** | Devriye gezer; ipi kesilmiş kapsülü görürse kaçırır, dokunursan bırakır |

## İçerik
- **75 el yapımı bölüm**, sırayla açılır (bir öncekini en az 1 yıldızla bitirince sonraki açılır).
  Beş gezegen görevi, her biri TAM 15 bölüm: **Ay** (1-15) · **Dünya** (16-30) · **Mars** (31-45) · **Jüpiter** (46-60) · **Satürn** (61-75).
  Güncel bölüm adları `js/levels.js` içindedir; burada tekrar edilmez (eskiyor).
- **225 yıldız** toplam (bölüm başına 3).
- **Rozet ekranı**: her görevin bütün bölümleri bitince o gezegenin rozeti açılır (menüde **Badges**). Uranüs ve Neptün kilitli durur.
- **"Flawless run" rozeti**: 3 yıldızı alıp bölümün `par` hamle sayısını aşmamak (hamle = kesim + nesneye dokunuş).
- **Günlük bölüm**: tarihten türeyen sabit rastgele üretim — aynı gün herkeste aynı bölüm çıkar.
- **Seviye editörü**: kendi bölümünü kurup oynayabilirsin (cihazda saklanır).
- **Kapanış sahnesi**: her görevin son bölümü (15/30/45/60/75) bitince Bex enerjiyle dolup uzaya süzülür, ardından rozet ve sıradaki gezegen ekranı gelir.

## Görsel ve ses dili
Koyu lacivert uzay; turkuaz, mor, pembe ve altın vurgular. Kapsül magenta çekirdekli cam kapsül, yıldızlar altın, ip turkuaz (gerilince turuncu). Bex yıpranmış altın-amber paletli bir kargo robotu; gözleri duruma göre şekil değiştirir (bekliyor / mutlu / üzgün / şaşkın).

**Ses dosyası yoktur** — bütün sesler ve müzik tarayıcıda Web Audio ile anlık sentezlenir. Müzik Am–F–C–G ilerlemesinde, 104 BPM dijital uzay synth'i; menüde parlak ve vuruşlu, oyunda bir oktav aşağıda ve daha boğuk çalar. Tek ses düğmesi hepsini birden kapatır.

---

# BÖLÜM 2 — TEKNİK KÜNYE

## Özet
| | |
|---|---|
| **Tür** | Fizik-bulmaca (Cut the Rope tarzı) |
| **Yönelim** | Dikey (9:16), mobil öncelikli |
| **Diller** | JavaScript (ES modülleri), HTML, CSS · Android sarmalayıcı için Java |
| **Grafik** | [Three.js](https://threejs.org) 0.160 (WebGL) — gerçek 3B sahne |
| **Ses** | Web Audio API (sentez; hiç ses dosyası yok) |
| **Derleme** | [Vite](https://vitejs.dev) 5 |
| **Mobil paketleme** | [Capacitor](https://capacitorjs.com) 8.5.2 (web uygulamasını Android uygulamasına sarar) |
| **Test** | Playwright (başsız Chromium) — bölümleri otomatik oynayıp çözülebilirliği doğrular |
| **Çerçeve (framework)** | **Yok.** React vb. kullanılmadı; sade HTML/CSS/JS |
| **Kod boyutu** | ~2.600 satır (JS 1.556 · CSS 396 · HTML 73) |
| **Web sürümü** | PWA (çevrimdışı çalışır: manifest + service worker) |
| **Android paket adı** | `com.emre.capsule` |
| **Android sürüm** | versionCode 1 · versionName 1.0 |
| **Desteklenen Android** | minSdk 24 (Android 7.0) → targetSdk 36 (Android 16) |
| **Çıktı boyutu** | APK 8,6 MB · AAB 8,4 MB |

## Mimari notlar
- **Fizik**: Verlet entegrasyonu, sabit adım 1/120 sn, render arada interpolasyon yapar → yavaş telefonda da fizik aynı davranır.
- **Dünya**: 9×16 birimlik sanal alan; kamera her ekran oranına kendini sığdırır.
- **İp**: 14 noktalı zincir, adım başına 8 mesafe düzeltmesi; kapsül ucu ağır.
- **Kesme algısı**: parmağın önceki→şimdiki konumu arasındaki doğru parçası ile ip parçalarının kesişimi + 22 px tolerans; 4 px altı titreme sayılmaz.
- **Kalite otomatiği**: ilk 3 saniyede FPS 45'in altındaysa piksel oranı düşer, efektler seyreltilir.
- **Kayıt**: `localStorage` (cihazın içinde; hesaba bağlı değil, cihazlar arası taşınmaz).

## Klasör haritası
```
capsule/
  index.html            iskelet + HUD/kart/menü işaretlemesi
  css/ui.css            arayüz, 3B neon yazı, animasyonlar
  css/fonts/            Baloo 2 / Fredoka (kendi sunumumuz — CDN yok, çevrimdışı çalışır)
  js/config.js          bütün sabitler (yerçekimi, ip, nesne, tolerans)
  js/levels.js          SEVİYE VERİSİ — bölüm eklemek = bu listeye satır eklemek
  js/daily.js           günlük bölüm üreteci
  js/editor.js          seviye editörü
  js/physics.js         Verlet nokta, ip, kesişim
  js/scene.js           Three.js sahnesi (kapsül, Bex, ipler, efektler)
  js/items.js           balon, jet, diken, lazer, mıknatıs, gezegen, portal, dron
  js/input.js           dokunma/fare girdisi
  js/ui.js              kart, ipucu, menü, seviye ekranı
  js/audio.js           sentez sesler + müzik
  js/save.js            ilerleme kaydı
  js/main.js            oyun döngüsü ve durum makinesi
  public/               manifest, service worker, PWA ikonları
  tests/                bölüm çözülebilirlik testleri
  android/              Capacitor Android projesi
  docs/                 belgeler + kaynak görseller
```

## Komutlar
```bash
npm install                 # bir kez
npm run dev                 # geliştirme sunucusu (telefondan da açılır)
npm run build               # dist/ üretir
npm test                    # 21 bölüm + 21 günlük bölüm otomatik oynanır, 3 yıldız beklenir

# Android
npm run build && npx cap copy android      # her web değişikliğinden sonra
cd android && ./gradlew assembleDebug      # denemelik APK
cd android && ./gradlew assembleRelease    # imzalı APK (telefona kurulur)
cd android && ./gradlew bundleRelease      # imzalı AAB (Play Store'a yüklenir)
```
> Android derlemesi **Temurin JDK 21** ister; Android Studio'nun kendi JDK 25'i Gradle 8.14 ile çalışmaz. Yol `android/gradle.properties` içinde sabitlenmiştir.

---

# BÖLÜM 3 — GOOGLE PLAY'E YÜKLEME

Bu bölüm, **daha önce hiç uygulama yayınlamamış** biri için yazıldı. Sırayla git; atlanan adım ilerleyen adımı bloke eder.

> **Uyarı:** Google bu kuralları sık değiştiriyor (özellikle test zorunluluğunu ve hedef API sürümünü). Aşağıdaki sayılar bu belgenin yazıldığı tarihe (12 Eylül 2026) göredir. Play Console sana her adımda güncel şartı zaten gösterir; **çelişki olursa Console'daki bilgi geçerlidir.**

## Adım 0 — Neye ihtiyacın var
- Bir **Google hesabı** (bu hesap geliştirici hesabın olur, sonradan değiştirmek zordur — kalıcı olarak kullanacağın bir hesap seç).
- **25 ABD doları**, tek seferlik kayıt ücreti (yıllık değil, bir kez).
- **Kimlik doğrulama**: ad-soyad, adres, telefon. Bireysel hesapta kimlik belgesi ve adres kanıtı istenir. Şirket hesabında ayrıca **D-U-N-S numarası** gerekir (ücretsiz alınır ama günler sürebilir).
- Elinde hazır olacak dosya: **`BEX-2.8.aab`** (APK değil — Play yeni uygulamalarda AAB ister). Depo klasörünün bir üstünde duruyor.

## Adım 1 — Geliştirici hesabı aç
1. https://play.google.com/console adresine Google hesabınla gir.
2. **Kendim (bireysel)** mi **Kuruluş** mu seçeceksin. Şahsen yayınlıyorsan **bireysel** seç — kuruluş seçersen D-U-N-S zorunlu olur.
3. Bilgileri doldur, 25 doları öde.
4. **Kimlik doğrulamasını tamamla.** Bu bitmeden uygulama yayınlayamazsın; onay birkaç saat ile birkaç gün arasında sürebilir.

> **Bireysel hesaplarda test zorunluluğu:** Yeni açılan bireysel geliştirici hesapları, üretime (production) çıkmadan önce **en az 12 test kullanıcısıyla 14 gün kesintisiz kapalı test** yapmak zorundadır. Yani "bugün yükleyip yarın yayınlarım" mümkün değil; en iyi ihtimalle **iki hafta** sürer. 12 kişiyi şimdiden ayarla (arkadaş/aile yeter, her birinin Gmail adresi lazım). Bu sayı daha önce 20'ydi, Google düşürdü — Console'da güncel sayıyı teyit et.

## Adım 2 — Yayın öncesi hazırlanacak malzemeler
Bunları önceden hazırla, yükleme sırasında istenecek:

**Metinler**
| Alan | Sınır | Bizim taslak |
|---|---|---|
| Uygulama adı | 30 karakter | `BEX: Capsule Mission` (alınmışsa `BEX — Capsule Mission` gibi bir varyant dene) |
| Kısa açıklama | 80 karakter | `Cut the ropes and bring the energy capsule home to Bex.` |
| Tam açıklama | 4.000 karakter | ✅ Hazır: `docs/store/magaza-metinleri.md` (75 bölüm, beş gezegen görevi, rozetler, günlük bölüm, editör) |

**Görseller**
| Ne | Ölçü | Durum |
|---|---|---|
| Uygulama ikonu | **512×512 PNG** (şeffaflık olabilir, en fazla 1 MB) | ✅ Hazır: `public/icon-512.png` |
| Öne çıkan görsel (feature graphic) | **1024×500 PNG/JPG** | ✅ Hazır: `docs/store/feature-graphic.png` (üretim: `node tools/feature.mjs`) |
| Telefon ekran görüntüleri | En az 2, en fazla 8. Kenar 320–3840 px, oran 16:9 ile 9:16 arası | ✅ Hazır: `docs/store/01..08-*.png`, 1080×1920, 20 Eyl 2026'da tazelendi (üretim: `npm run shots`) |
| Tanıtım videosu | YouTube bağlantısı | İsteğe bağlı |

> Bütün mağaza metinleri ve kontrol listesi kopyala-yapıştır halinde:
> **`docs/store/magaza-metinleri.md`**

Ekran görüntüsünü telefonda **ses kısma + güç** tuşlarına birlikte basarak alabilirsin. Bilgisayardan almak istersen, telefon USB ile bağlıyken:
```bash
adb exec-out screencap -p > ekran1.png
```
İyi kareler: menü ekranı, ipin kesildiği an, lazerli bir bölüm, "PERFECT!" kartı, final sahnesi.

**Gizlilik politikası (zorunlu)**
Play, uygulama hiçbir veri toplamasa bile bir **gizlilik politikası bağlantısı** ister. Capsule hiçbir veri toplamıyor (ilerleme sadece telefonun içinde duruyor, sunucu yok, reklam yok, izleme yok). Bir sayfa oluşturup bunu yazman yeterli. Ücretsiz seçenekler: GitHub Pages, Google Sites, Notion (herkese açık sayfa). Örnek metin:

> **Capsule — Privacy Policy.** Capsule does not collect, store, or share any personal data. The game saves your level progress only on your own device (local storage). It contains no ads, no analytics, no third-party services, and requires no account. Contact: <e-posta adresin>

## Adım 3 — Play Console'da uygulamayı oluştur
1. Play Console → **Uygulama oluştur**.
2. **Uygulama adı**: `BEX: Capsule Mission`
3. **Varsayılan dil**: İngilizce (oyun içi metinler İngilizce). Türkçe'yi sonradan ek dil olarak ekleyebilirsin.
4. **Uygulama mı, oyun mu**: **Oyun**.
5. **Ücretsiz mi, ücretli mi**: **Ücretsiz**.
   > ⚠️ **Ücretsiz seçersen sonradan ücretliye çeviremezsin.** (Tersi mümkün.)
6. Bildirimleri onayla, oluştur.

> **Paket adı kalıcıdır:** `com.emre.capsule` bir kez yüklendikten sonra asla değiştirilemez. Değiştirmek istersen mağazada bambaşka bir uygulama olur, mevcut kullanıcılar taşınmaz.

## Adım 4 — "Uygulamanızı ayarlayın" listesini doldur
Console sana bir kontrol listesi verir. Hepsi yeşil olmadan yayınlayamazsın:

1. **Uygulama erişimi** → "Tüm işlevler kısıtlama olmadan kullanılabilir" (oyunda giriş/şifre yok).
2. **Reklamlar** → "Hayır, reklam içermiyor".
3. **İçerik derecelendirmesi** → IARC anketini doldur (ücretsiz, birkaç dakika). Capsule'de şiddet, korku, kumar, kullanıcı etkileşimi yok → en düşük yaş grubunu alır.
4. **Hedef kitle ve içerik** → yaş aralığı seç. **13 yaş altını seçersen** çocuklara yönelik uygulama kuralları (Families Policy) devreye girer ve şartlar ağırlaşır; oyun herkese uygun olsa da **13+** seçmek işini kolaylaştırır.
5. **Veri güvenliği (Data safety)** → "Bu uygulama kullanıcı verisi toplamıyor / paylaşmıyor" de. İlerlemenin cihazda tutulması "veri toplama" sayılmaz.
6. **Haber uygulaması / Devlet uygulaması / Finans / Sağlık** → hepsine hayır.
7. **Gizlilik politikası** → Adım 2'de oluşturduğun bağlantıyı yapıştır.
8. **Mağaza kaydı (Store listing)** → ad, kısa/tam açıklama, ikon, öne çıkan görsel, ekran görüntüleri.
9. **Ülkeler** → nereye dağıtılacağını seç (hepsini seçebilirsin).

## Adım 5 — Uygulama imzalamayı anla (önemli)
Bu kısım kafa karıştırır, bir kez okuyup geç:

- Bizim ürettiğimiz `android/capsule-release.jks` senin **yükleme anahtarın (upload key)**. AAB'yi bununla imzalıyoruz; Play "bu gerçekten Emre mi" diye buna bakar.
- Play'e ilk yüklemede **Play App Signing** devreye girer: Google kendi **uygulama imzalama anahtarını** üretir ve saklar. Kullanıcıların telefonuna giden imza odur.
- Sonuç: **uygulama imzalama anahtarını kaybetme riskin yok**, çünkü Google'da duruyor. Yükleme anahtarını kaybedersen Google Play destek üzerinden sıfırlayabilirsin (uygulaman ölmez).
- **Ama** Play dışında (doğrudan APK dağıtımı) aynı şey geçerli değil: orada anahtarı kaybedersen, kullanıcılar güncelleme alamaz, uygulamayı silip yeniden kurmaları gerekir.
- Yine de `capsule-release.jks` + parolasını yedekle; sıfırlama uğraştırıcıdır.

## Adım 6 — İlk sürümü yükle (kapalı test)
1. Console → **Test ve yayınla → Test → Kapalı test**.
2. **Yeni sürüm oluştur**.
3. `BEX-2.8.aab` dosyasını sürükleyip bırak.
   - Dosyanın yeri: `PROJELER\PAKETLER\bex\BEX-2.8.aab`
   - Ya da doğrudan: `bex-capsule-mission\android\app\build\outputs\bundle\release\app-release.aab`
4. **Sürüm notları** yaz (kullanıcının gördüğü "Yenilikler" metni). İlk sürüm için: `First release. 75 levels across five planet missions, a daily challenge, a level editor and seven mission badges.`
5. **Test kullanıcıları**: e-posta listesi oluştur, 12+ Gmail adresi ekle.
6. Kaydet → **İncele** → **Yayınla**.
7. Console sana bir **katılım bağlantısı** verir. Bunu testçilere gönder; her biri bağlantıdan katılıp oyunu Play üzerinden kurmalı.
   > Sayaç, testçilerin gerçekten **katılması ve uygulamayı kurması** ile ilerler. 14 gün boyunca en az 12 kişinin kayıtlı kalması gerekir — araya kimse çıkmasın.

## Adım 7 — Üretime çıkar
1. 14 gün ve 12 testçi şartı dolunca Console'da **üretime başvurma** seçeneği açılır.
2. Başvur; Google hesabını ve uygulamayı inceler (birkaç gün sürebilir).
3. Onaylanınca **Üretim → Yeni sürüm oluştur** → aynı AAB'yi yükle → yayınla.
4. İlk yayında mağazada görünmesi birkaç saat sürebilir.

## Adım 8 — Sonraki güncellemeler
Her yeni sürümde:
1. `capsule/android/app/build.gradle` içinde **`versionCode`'u bir artır** (1 → 2 → 3...). Bu zorunlu; aynı numarayla ikinci kez yükleyemezsin.
2. `versionName`'i insanların göreceği şekilde güncelle ("1.1", "1.2"...).
3. Derle:
   ```bash
   npm run build && npx cap copy android
   cd android && ./gradlew bundleRelease
   ```
4. Yeni AAB'yi üretim sürümü olarak yükle, "Yenilikler" metnini yaz, yayınla.

## Sık yapılan hatalar
- ❌ **APK yüklemeye çalışmak** — yeni uygulamalarda Play sadece **AAB** kabul eder.
- ❌ **`versionCode`'u artırmayı unutmak** — "bu sürüm zaten var" hatası.
- ❌ **Debug APK yüklemek** — imzasızdır, reddedilir. `assembleDebug` değil `bundleRelease`.
- ❌ **Gizlilik politikası bağlantısını boş bırakmak** — kontrol listesi yeşile dönmez.
- ❌ **Testçilerin bağlantıdan katılmaması** — sayaç ilerlemez, 14 gün baştan başlar.
- ❌ **Ücretsiz/ücretli seçimini yanlış yapmak** — ücretsizden ücretliye dönüş yok.
- ❌ **13 yaş altını hedef seçmek** — Families Policy ek şartlar getirir, gereksiz uğraş.
- ❌ **Anahtar dosyasını yedeklememek** — Play'de telafisi var ama zaman kaybettirir.

---

# BÖLÜM 4 — PLAY OLMADAN DAĞITIM

Mağazaya girmek istemiyorsan ya da beklemeden paylaşmak istiyorsan:

- **Doğrudan APK**: `BEX-2.8.apk` dosyasını WhatsApp/Drive/USB ile gönder. Karşı taraf dosyaya dokunup "bilinmeyen kaynaklardan yüklemeye" izin verirse kurulur. Google Play kalitesinde bir güncelleme mekanizması yoktur — yeni sürümü tekrar göndermen gerekir.
- **Web (PWA)**: `dist/` klasörünü herhangi bir statik sunucuya (GitHub Pages, Netlify, Vercel) koy. Oyun tarayıcıda çalışır; telefonda "Ana ekrana ekle" denince uygulama gibi tam ekran açılır ve çevrimdışı çalışır. Mağaza, ücret ve onay süreci yok.

---

*Son güncelleme: 20 Eylül 2026 — 75 bölüme göre tazelendi (mağaza metinleri, ekran görüntüleri, paket adı).*
