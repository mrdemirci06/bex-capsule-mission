# Buradan devam

> **13 Ara 2026 — KLASÖR DÜZENİ.** Proje taşındı: `PROJELER\AKTIF\bex-capsule-mission` (eskiden
> `cuttherope\capsule-devir-paketi\capsule`). APK/AAB'ler: `PROJELER\PAKETLER\bex\` (2.7, 2.8 açıkta;
> 1.0-2.6 `eski-surumler-1.0-2.6.zip` içinde). Yeni paket üretince oraya koy. Kod değişmedi.
> VS Code: masaüstündeki `BEX.code-workspace` ile aç. Sıradaki iş aşağıda, değişmedi (Adım 2).

> **15 Eki 2026 — MAĞAZA ÖNCESİ KONTROL, sonra birkaç günlük MOLA.**
> **Yeni oturumda Claude bu bölümü Emre'ye OKUTMALI ve "Adım 2 ile başlayalım mı?" diye sormalı.**
>
> ## Kontrol sonucu (15 Eki)
> - ✅ Kod GitHub ile aynı, kaydedilmemiş değişiklik yok.
> - ✅ `npm run build` temiz; testler 75/75 bölüm + 21/21 günlük geçiyor (ilk turda bir bölüm bir kez
>   düştü, ikinci turda hepsi geçti — bilinen yük kararsızlığı, oyun hatası değil).
> - ✅ Gizlilik sayfası yayında: `https://mrdemirci06.github.io/bex-privacy/` (200 döndü). Pages işi bitti.
> - ✅ Android: targetSdk/compileSdk 36, minSdk 24, `com.emre.capsule`, versionCode 19 / 2.8. İmza anahtarı yerinde.
>
> ## ⛔ Mağazaya konamaz — iki engel
> 1. **Kilit yarım: tehlikeli durum.** Kodda kilit var (Adım 1, `isUnlocked`), ama açma ekranı ve satın alma
>    YOK. Şu anki kodla paket yapılırsa yeni oyuncu 15'ten sonrasını açamaz. (Telefondaki 2.8 kilitten ÖNCE
>    yapıldı, onda her şey açık.) Gerekli: Adım 2 (kilit arayüzü + Unlock kartı + Restore purchase),
>    Adım 3 (Play Billing), Adım 4 (gerçek cihazda test satın alma). Plan: `docs/satin-alma-plani.md`.
> 2. **Play Console'da hiçbir şey yok.** Geliştirici hesabı (25 $) açılmadı. Yeni kişisel hesap üretime
>    çıkmadan **12 testçi × 14 gün kapalı test** zorunlu. Satın alma denemesi de ancak test kanalında olur.
>
> ## Küçük eksikler
> - Mağaza metni hâlâ "75 LEVELS" diyor → "15 bedava + 60 tek seferlik açma" diye dürüst yazılmalı (Adım 5).
> - **Fiyatı Emre seçecek** (2-4 $ bandı).
> - Console'da: veri güvenliği beyanı, yaş derecelendirme anketi, hedef yaş grubu (çocuk seçilirse ek kurallar).
> - Eski APK'lı testçiler hediye kuralı yüzünden kilidi görmez; silip yeniden kurmaları gerekir.
>
> ## Önerilen sıra
> 1. **Satın alma Adım 2 — kilit ekranı** (mağaza hesabı gerekmez, telefonda denenir). ← SIRADAKİ İŞ
> 2. Bu arada Emre Play geliştirici hesabını açar (hangi Google hesabı — son karar anı).
> 3. Kapalı teste yükle, 12 testçiyle 14 günü başlat; bu sürede Adım 3-4 (satın alma bağla + dene).
> 4. Metinler + fiyat son hal → üretime başvuru.

---

> **20 Eyl 2026 (gece) — MOLA. Telefonda sürüm 2.8 (versionCode 19) kurulu · 75 bölüm · `npm test` 96/96.**
>
> ## Play Store durumu: HENÜZ HİÇBİR ŞEY YOK
> Geliştirici hesabı açılmadı, 25 dolar ödenmedi, uygulama yüklenmedi, ürün tanımlanmadı, testçi yok.
> Emre'nin mağaza hesabı için kullanacağı Google hesabı **hâlâ seçilebilir** (hesap sonradan değişmiyor,
> paket adı `com.emre.capsule` de ilk yüklemeden sonra kalıcı). Emre "mail hesabımı değiştirebilirim" dedi —
> değişirse: gizlilik sayfasındaki adres (`docs/privacy/index.html`, iki yerde) + `bex-privacy` deposu güncellenecek.
>
> ## Bu oturumda yapılanlar
> - **Satürn canlandırma** (geri bildirim: "Satürn sıkıcı"): 61/67/68/70/73 meteorlu, 71 kemirgen+kaya+dar pencere,
>   72 üç kemirgen. Ortak kalıp ve ölçüm yöntemi `CLAUDE.md` > Meteor kuralları'nda.
> - **Bölüm adları** görevlere uyduruldu (15 Homecoming · 20 Double beat · 21 Step down · 34/35/37/45 · 50 Gate thief).
> - **GitHub**: kod özel depoda `https://github.com/mrdemirci06/bex-capsule-mission` (dal `master`).
>   **Her commit'ten sonra push yapılacak, izin sorulmayacak** (Emre'nin talimatı, `CLAUDE.md`'de yazılı).
> - **Gelir modeli kararı**: reklam YOK. Ay görevi (1-15) bedava, kalan 60 bölüm tek seferlik satın almayla.
>   Plan: `docs/satin-alma-plani.md` (5 adım). Fiyatı Emre seçecek (2-4 dolar bandı konuşuldu).
> - **Gizlilik politikası**: `docs/privacy/index.html`, herkese açık `bex-privacy` deposuna yüklendi.
>   İletişim: `bexgamecapsule@gmail.com`. **Emre'de kalan tek iş: depo → Settings → Pages → main/(root) → Save.**
>   Yayınlanınca adres `https://mrdemirci06.github.io/bex-privacy/` olacak; açılıp açılmadığı kontrol edilecek.
> - **Mağaza malzemeleri** 75 bölüme göre tazelendi: `docs/store/magaza-metinleri.md` + 8 ekran görüntüsü
>   (yeni: `06-saturn-wheel`, `08-badges`).
> - **Satın alma Adım 1 TAMAM**: `js/store.js` hak katmanı + `isUnlocked` kilidi + **eski oyunculara hediye**
>   (kilit gelmeden 15'ten ileride bölüm bitirmiş kayıtlar tam sürüm sayılır → Emre'nin telefonundaki 66 bölüm korunur).
>
> ## Sırada (Emre'nin sırası)
> 1. **Satın alma Adım 2 — kilit arayüzü**: kilitli görev kartları, Ay finalinden sonra "tam sürümü aç" kartı,
>    "Restore purchase" düğmesi. Mağaza bağlantısı olmadan çalışır, telefonda denenebilir.
> 2. Adım 3 (Play Billing eklentisi) ve Adım 4 (Console ürünü + lisans testçisiyle gerçek cihaz denemesi)
>    ancak geliştirici hesabı açılıp uygulama bir test kanalına yüklendikten sonra anlamlı.
> 3. Emre'nin soruları not: 12 testçi 14 gün **kayıtlı kalmalı** (oynama şartı değil), ama üretime başvururken
>    Google "nasıl test ettiniz" diye soruyor — testçilerin oyunu bir kez açıp iki cümle geri bildirim vermesi önerildi.
>    Testçiler daha önce APK aldıysa **hediye kuralı yüzünden kilidi görmezler** (silip yeniden kurmaları gerekir).
>
> ## Denerken bak (sürüm 2.8)
> 61 · 67 · 68 · 70 · 73 meteorlu bölümlerde parmak yetişiyor mu · 71'in yeni dar penceresi adil mi ·
> 72'de üç kemirgen çok mu · bölüm adları listede doğru duruyor mu.

> **19 Eyl 2026 (akşam) — MOLA. Satürn bitti: 75 bölüm, `npm test` 96/96. Telefonda 2.4 (75 bölüm, versionCode 15) kurulu.**
>
> Bu oturumda yapılanlar (ayrıntı `docs/gezegen-mekanik-plani.md` + `docs/ilerleme.md`):
> gezegen başına müzik · fitil sayacı · Dünya: tutunma halkası + sabırsız ped · Mars: meteor + gizli lazer ·
> Jüpiter: rüzgâr kuşağı + teslim sayacı + süpüren lazer · **Satürn (61-75)**: raylı kanca, ip kemirgeni,
> yörüngede dönen diken/dron, final "Ring road", Satürn rozeti.
>
> **Moladan dönünce sıradaki seçenekler:**
> 1. ~~Sürüm 2.4~~ YAPILDI: `BEX-2.4.apk/.aab`, telefonda + İndirilenler'de. Sonraki paket versionCode 16.
> 2. 2.3/2.4 test geri bildirimine göre ince ayar (bkz. aşağıdaki "Denerken bak" listesi).
> 3. Test kararsızlığı: dokunulmamış eski bölümler ara sıra düşüyor (yük altında sık, tek başına nadir).
> 4. Uranüs (76-90): yerçekimi düğmesi + itici kuyu (plan: `docs/gezegen-mekanik-plani.md` §3).
>
> **Denerken bak:** 17-18 / 48 bırakma anı · 32-33 meteor · 35, 38 gizli lazer · 49-51 sayaç süreleri ·
> 63, 66, 69, 73, 75 (usta bölümler) pencereleri insan eline uygun mu · müzik tonları.

> **19 Eyl 2026 güncellemesi — Sürüm 2.3 telefonda (versionCode 14) · 60 bölüm · `npm test` 81/81**
>
> Gezegen mekanik planı (`docs/gezegen-mekanik-plani.md`) adım 1-8 bitti: her gezegenin kendi müziği,
> Dünya'da tutunma halkası + sabırsız ped, Mars'ta meteor + gizli lazer, Jüpiter'de rüzgâr kuşağı +
> teslim sayacı + süpüren lazer, fitilli balonda sayaç. Yeni bölümler tekrar eden eskilerin YERİNE kondu
> (Karar A: sıra sabit, kayıt bozulmaz).
>
> **Sırada:** 2.3'ün test geri bildirimi (özellikle 17-18 ve 48'deki bırakma anı, 32-33 meteor zamanlaması,
> müziklerin tonu) → sonra Satürn (61-75: raylı kanca, ip kemirgeni) ya da test kararsızlığı
> (testler başka iş çalışırken düşüyor; tek başına 81/81).
> Aşağıdaki eski notlar 13 Eyl'e ait, tarihçe olarak duruyor.

**Son durum: 13 Eyl 2026 · Sürüm 1.9 telefonda kurulu (versionCode 10) · 55 bölüm, üç evren · `npm test` 76/76**

Oyun çalışıyor ve telefonda. Mağazaya yükleme için acele yok — Emre önce oyunu
geliştirmeye devam ediyor. **Evren 3'ün Dalga 1'i bitti**, şimdi gerçek oyuncu
geri bildirimi bekleniyor.

---

## Oyun ne durumda

- **55 bölüm, üç evren.** 1–21 lacivert "Home orbit" · 22–50 kızıl "Ember reach" ·
  **51–55 kaotik "Storm reach"** (sürüklenen moloz + uzak şimşek).
- 21'in sonunda kapanış → Bölüm 22. **50'nin sonunda "EMBER CLEARED / Next chapter"
  → tam ekran uyarı sahnesi → Bölüm 51.** 55'in sonunda "TO BE CONTINUED".
- **Gök cismi rozetleri:** Ay (1–21) · Dünya (22–50) · Mars (51–55); sıradaki evren için
  Jüpiter kilitli duruyor. Sönük = bitmedi · renkli = bitti · altın halkalı = kusursuz.
  Bölüm listesi evrenlere bölündü, en altta "Chapter four · Coming soon" kartı var.
- Evren 3'ün yeni mekanikleri: **balon fitili** (`fuse`), **sürüklenen diken** (`a`-`b`-`speed`),
  Bex'in yeri artık serbest (51'de sağda, 54'te solda).
- Günlük bölüm, seviye editörü, Bölüm 1 öğreticisi, gizli istatistik ekranı.
- Kahraman **BEX**, oyun adı **BEX: Capsule Mission**.

## Elde hazır olanlar

| Ne | Nerede |
|---|---|
| Paketler | `BEX-1.9.apk`, `BEX-1.9.aab` (depo klasörünün bir üstünde; 1.8 de duruyor) |
| Telefondaki test kopyası | Telefonun **İndirilenler** klasöründe `BEX-1.9.apk` (başka cihazlara dağıtmak için) |
| Mağaza kareleri | `docs/store/01..07-*.png` (1080×1920) — **evren 3 eklendiği için tazelenmeli** (`npm run shots`) |
| Öne çıkan görsel | `docs/store/feature-graphic.png` (1024×500) |
| Mağaza metinleri | `docs/store/magaza-metinleri.md` — "50 bölüm" yazan yerler 55 olmalı |
| Evren 3 yol haritası | `docs/evren-3-plani.md` |
| Ara film malzemesi (film oyundan kaldırıldı, malzeme duruyor) | `docs/anim-kit/` |

## Sırada ne var

1. **Test geri bildirimi (öncelik).** APK dağıtıldı. Kızı ve testçiler oynarken bakılacaklar:
   - 52'de **fitil anlaşılıyor mu?** Balonun kızarıp titrediğini görüp acele ediyor mu?
   - Arka plandaki **moloz tehlike sanılıyor mu?** Kaçınmaya çalışıyorsa rengi/opaklığı düşür.
   - **54 fazla zor mu?** (hırsız oyalananı kapıyor) İlk denemede kaç kez kaybediyor?
   - 51'de **Bex'in yanda olması** şaşırtıyor mu?
   - **Şimşek** yeterince görünüyor mu, yoksa fazla mı silik?
   - Not: uyarı sahnesini görmek için Bölüm 50'yi yeniden bitirmek gerekiyor
     (bir kez gösteriliyor, bayrak `progress.gate2`).
2. **Günlük seri sayacı** — plandaki en etkili elde tutma işi, altyapısı hazır
   (`progress['dly' + tarih]`). Dalga 2'den önce yapılması öneriliyor.
3. **Dalga 2 (Bölüm 56–60)** — dünya hızı 1,15 · zaman yavaşlatma %75 · sabırsız ped (4 sn) ·
   daralmış lazer aralıkları · iki dron · fitil 4 sn. Tam liste: `docs/evren-3-plani.md`.
4. **Emre'den bekleyen tek zorunlu mağaza işi: gizlilik politikası bağlantısı.**
   Metin `docs/store/magaza-metinleri.md` içinde hazır; herkese açık bir sayfaya yapıştırıp
   linki vermek yeterli.
5. İsteğe bağlı: Play Console **iç test** kanalı; kapalı test için 12 testçi × 14 gün zorunluluğu.

## Çalışırken hatırlanacaklar

- Bölüm tasarım kuralları ve testteki tuzaklar **CLAUDE.md**'de derli toplu duruyor.
- Bölüm eklerken `tools/probe.mjs` ile kapsülün yolunu **ÖLÇ**, göz kararı verme.
  Yıldızları ve Bex'i ölçülen yola koy.
- **Sürüklenen taş/dron kurarken:** düşüş hattını devriyenin tam ortasına koyma — o zaman
  taş asla yeterince uzaklaşmıyor ve "yol açık" koşulu hiç gerçekleşmiyor (51 ve 55'te yaşandı).
- Dron/taş içeren bölümlerde test **birkaç tur** çalıştırılmalı; her tur farklı fazda başlıyor.
- Balon 2,6 birim/sn çıkıyor, dünya 16 birim: bir balon yolculuğu en fazla ~5 sn.
  Daha uzun fitil hiç ateşlenmez.
- Her web değişikliğinden sonra: `npm run build && npx cap copy android`.
- Telefona kurmak: `android/gradlew assembleRelease` + `adb install -r`.
  `adb` PATH'te değil: `C:/Users/emre/AppData/Local/Android/Sdk/platform-tools/adb.exe`.
  Git Bash cihaz yollarını bozuyor, `MSYS_NO_PATHCONV=1` ile çalıştır.

## Kapanan konular

- İlerleme kaydı sorunu yokmuş (Emre kendisi sıfırlamış).
- Service worker önbelleği yüzünden güncellemelerin görünmemesi sorunu çözüldü (Sürüm 1.2).
- **Ara film (21 → 22 videosu) oyundan kaldırıldı** (12 Eyl 2026). Yerine evrenler arası
  **uyarı sahnesi** geldi: video değil, oyunun kendi araçlarıyla çiziliyor.
  Paket bu sayede 10,74 MB'dan **8,59 MB**'a düştü. Malzeme `docs/anim-kit/` içinde duruyor.
