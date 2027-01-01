# CLAUDE.md — BEX: Capsule Mission (Oyun Proje 2)

Bu dosya Claude Code'un projeye girerken okuyacağı kurallar ve bağlamdır.

> **Kaldığımız yer ve sıradaki işler: `docs/BURADAN-DEVAM.md`** — yeni oturumda önce oraya bak.
> **Evren 3 (Bölüm 51+) yol haritası: `docs/evren-3-plani.md`** — kaotik evren, rozetler, uyarı sahnesi, zorluk dalgaları.

**Oyun şu an: 75 bölüm (beş gezegen görevi, her biri 15: Ay · Dünya · Mars · Jüpiter · Satürn) + günlük bölüm + seviye editörü + rozet ekranı. `npm test` = 96 test. Paketlenmiş sürüm: 2.9 (versionCode 20, 1 Oca 2027; telefona henüz kurulmadı, telefonda 2.8 var).**
> **Satın alma kilidi planı: `docs/satin-alma-plani.md`** — Ay görevi bedava, kalan 60 bölüm tek seferlik satın almayla; reklam YOK. Kilit ilk yayından önce girmeli.
> **Gezegen mekanik yol haritası: `docs/gezegen-mekanik-plani.md`** — Dünya/Mars/Jüpiter'in yeni mekanikleri (adım 1-8 TAMAM), sırada Satürn.

## Proje nedir
Cut the Rope mantığında, Three.js ile yazılmış, mobil öncelikli (dikey 9:16) bir fizik-bulmaca oyunu.
Oyuncu ipleri keserek enerji kapsülünü robot **Bex**'ya teslim eder, yolda 3 yıldız toplar.
Referans ve tasarım kararları: `docs/tasarim-dokumani.md`. Yapılanların günlüğü: `docs/ilerleme.md`.
Oyunun tanıtımı, teknik künye ve Play Store yayın rehberi: `docs/proje-ve-yayin-rehberi.md`.

## Sahibi ve çalışma biçimi (önemli)
- Proje sahibi Emre; kod bilmeyen bir başlangıç seviyesi. **Bütün iletişim Türkçe**, sade ve adım adım.
- Oyun içi metinler **İngilizce** (UI, kart, ipucu). Kod yorumları Türkçe.
- Her değişiklikte **tek bir şeyi** değiştir, çalışan halini göster, onay almadan sonraki adıma geçme.
- "**Yapıldı ≠ kaydedildi**": her çalışan adımdan sonra `git commit` at ve `docs/ilerleme.md`'ye bir satır ekle.
- Depo GitHub'da **özel** olarak duruyor: `https://github.com/mrdemirci06/bex-capsule-mission` (uzak ad `origin`, dal `master`). Emre 20 Eyl 2026'da "sormadan yükleyebilirsin" dedi — **her commit'ten sonra `git push` yap**, ayrıca izin isteme. İmza anahtarı (`android/capsule-release.jks`, `android/keystore.properties`) .gitignore'da; özel depoya bile koyma.
- Fiziğe (`js/physics.js`), kesme/dokunma girdisine (`js/input.js`) veya nesne davranışına (`js/items.js`) dokunduysan **mutlaka** `npm run build && npm test` çalıştır; tüm seviyelerin hâlâ 3 yıldızla çözüldüğünü doğrula.
- Görsel dil: koyu lacivert uzay + turkuaz / mor / pembe / altın. Soluk ve sıkıcı olmasın. Kapsül magenta çekirdekli cam kapsül; yıldızlar altın; ip turkuaz, gerilince turuncu.

## Komutlar
```
npm install          # bir kez
npm run dev          # geliştirme sunucusu (telefonda da açılır: --host, LAN adresini terminalde gösterir)
npm run build        # dist/ üretir (PWA dosyaları dahil)
npm run preview      # dist/'i sunar
npm test             # dist/ üzerinde 10 seviye + 21 günlük seviye çözülebilirlik testi (önce build)
                     # tek tek: npm run test:levels / npm run test:daily
```
Testler Playwright'ın kendi Chromium'unu ister: ilk kez `npx playwright install chromium`.

## Dosya haritası
```
index.html          iskelet + HUD/kart/seviye ekranı işaretlemesi + #dock (Bex'nun altındaki kumanda çubuğu)
css/ui.css          arayüz stilleri, 3B neon yazı (.t3d), animasyonlar, seviye ekranı
css/fonts.css       Baloo 2 / Fredoka (kendi sunumumuz, çevrimdışı çalışır)
js/config.js        tüm sabitler (dünya boyutu, yerçekimi, ip, nesne, dokunma toleransları)
js/levels.js        SEVİYE VERİSİ — seviye eklemek = bu listeye satır eklemek
js/daily.js         günlük seviye üreteci (tarihten türeyen sabit rastgele; üç kalıp + çözüm planı)
js/editor.js        seviye editörü (araç çubuğu, yerleştir/sürükle/sil, test, localStorage kaydı)
js/palette.js       ORTAK RENK PALETİ (PAL / LIGHT / GLOW) — css/ui.css `:root` ile aynı değerler; renk değişirse ikisini birlikte değiştir
js/state.js         modüllerin paylaştığı oynanış durumu (S.capsulePt, S.ropes, S.game ...)
js/physics.js       Verlet nokta, Rope (kes/sapan), doğru-doğru kesişim
js/scene.js         Three.js sahne: renderer, kamera sığdırma, arka plan, kapsül+efektler, kancalar, Bex, ip görseli, parçacıklar
js/stars.js         yıldızlar (kur/topla/animasyon)
js/items.js         ip kemirgeni (`crawler`), raylı kanca (`rail`), rüzgâr kuşağı (`wind`), lazer (düz / gizli `stealth` / süpüren `pivot`), meteor (`meteor`, uyarı + dokununca parçalanır), tutunma alanı (`grab`, yeni ipi `S.newRopes` ile ister), balon (fitilli olabilir: `fuse`, sayaçlı), jet nozulu, diken (sabit `pos` ya da sürüklenen `a`-`b`), lazer kapısı, manyetik ped (sabırsız olabilir: `hold`), mini gezegen, portal, hırsız dron (buildItems / stepItems / tapItem / renderItems)
js/input.js         Pointer Events: kaydırarak kesme, tap; ekran→dünya dönüşümü
js/ui.js            kart/toast/ipucu/seviye ekranı metin efektleri + rozet ekranı (showBadges) + kapanışta rozet animasyonu
js/audio.js         Web Audio ile sentez sesler (dosya yok) + titreşim
js/store.js         tam sürüm hakkı (satın alma): isFull/setFull, FREE_LEVELS=15 (Ay bedava). Kilit yalnızca menü/bölüm ekranı yolunda; test kancası `load()` dinlemez
js/save.js          localStorage ilerleme + gezegen rozeti (chapterMedal — ilerlemeden hesaplanır, ayrı kayıt anahtarı yok)
js/transition.js    bölüm geçişi: Bex'in üstünde kapanıp açılan daire (irisTo). Yeniden başlatmada ve test kancasında YOK
js/gate.js          görevler arası uyarı sahnesi (siyah ekran + sis + satır satır yazı + sıradaki gezegenin küresi; video değil)
js/stats.js         oynanış istatistikleri (yalnızca cihazda; menüde yıldız sayacına 5 dokunuş)
js/main.js          seviye yükleme, durum makinesi (play/win/lose), sabit adımlı döngü, kalite otomatiği, test kancaları, SW kaydı
public/             manifest.webmanifest, sw.js, ikonlar
tests/levels.test.mjs   seviye çözüm planları; yeni seviye eklersen buraya plan ekle
tests/daily.test.mjs    günlük üretecin her gün çözülebilir seviye ürettiğini doğrular (DAILY_DAYS=90 ile geniş tarama)
tools/screenshots.mjs   Play Store kareleri (npm run shots) -> docs/store/
tools/probe.mjs         bölüm ayıklama: bölümü planla oynayıp kapsülün yolunu + dron/ışın durumunu yazar
tools/design.mjs        bölüm TASLAĞI deneme: levels.js'e koymadan { level, plan } JSON'unu oynar, yol + ip/halka olaylarını yazar
```

## Mimari notlar
- Fizik sabit adım (1/120 s), render interpolasyonlu. Dünya 9×16 birim, kamera her ekrana sığdırır.
- Ip: 14 nokta, 8 tur mesafe kısıtı; kapsül ucu ağır (0.25 ağırlık). Sapan etkisi yalnızca 0.3 birim üstü gerilmede (aksi halde sarkaç enerji kazanır — yaşandı, düzeltildi).
- Kesme: parmağın önceki→şimdiki doğru parçası ile ip parçaları kesişimi + 22 px tolerans; 4 px altı titreme sayılmaz; ikinci parmak yok sayılır.
- Tap: 10 px'den az hareket = tap; balon/jet dokunma alanı en az 48 px.
- Kalite otomatiği: oynarken 3 sn'lik pencerelerde FPS < 45 → DPR 1.25, iz yarı, uzak yıldız katmanı kapalı (tek yönlü; menü/duraklatma sayılmaz).
- İp / kaydırma izi / balon ipi geometrisi **bir kez kurulur** (`makeTubeGeo`), her kare `writeTube` ile yalnız konum yazılır. Yeni `BufferGeometry()` açıp her kare değiştirme — GPU tamponu sızdırır gibi çalkalar (ölçüldü: 7,8 tampon/kare).
- Kesme: tek kaydırma yolundaki her ipi (ip başına bir kez) keser.
- Test kancaları `window.__capsule` (dbg/load/daily/cut/waitCut/waitTap) — oyuna etkisi yok, silme.
- Oyun durumu `S.game.state`: play | win | lose | **edit** (editörde fizik durur, dokunuşlar editöre gider) | **menu** (ana menü açık, fizik durur, sahne arkada donuk durur).

## Yol haritası (docs/tasarim-dokumani.md Bölüm 10)
- Adım 13: TAMAM — manyetik ped, mini gezegen (yerçekimi kuyusu), portal, hırsız dron (Seviye 6–9)
- Adım 14: TAMAM — 10 seviye + "Kusursuz" rozeti (3 yıldız + seviyenin `par` hamlesini aşmamak; hamle = kesim + nesneye dokunuş)
- Adım 15: TAMAM — zaman yavaşlatma (basılı tut), günlük seviye, seviye editörü

### SIRADAKİ İŞLER (Emre'nin 11 Eyl 2026'da verdiği sıra — bu sırayla yapılacak)
1. **Adım 16 — Bölüm 11–20**: mevcut mekanikleri harmanlayan 10 yeni seviye (`js/levels.js` + `tests/levels.test.mjs`'e plan).
2. **Adım 17 — Menü ekranı + müzik**: TAMAM — ana menü (PLAY/CONTINUE · Daily · Levels · Editor, arkada donmuş sahne) + `js/audio.js` içinde sentez döngü müziği (menü/oyun dokusu).
3. **Adım 19 — Evren 2**: TAMAM — **50 bölüm, iki evren**. 1-21 "Home orbit" (lacivert), 22-50 "Ember reach" (kızıl). 21'in sonu bölüm sonu ("Next chapter"), 50'nin sonu "TO BE CONTINUED".
   - **18 Eyl 2026: evrenler gezegen görevi oldu.** `CHAPTERS` adları **Moon (1-15) · Earth (16-30) · Mars (31-45) · Jupiter (46-60)** — her görev TAM 15 bölüm; eski atmosfer adları `sub` alanında. Sonraki gezegenler `FUTURE_CHAPTERS`'ta (Saturn, Uranus, Neptune) — bölümü yok, rozet ekranında kilitli durur.
   - **Rozet ekranı**: menüde **Badges**. Kazanılan rozet kendi rengiyle, kazanılmayan sönük + kilitli. `chapterMedal` ile ilerlemeden hesaplanır — yeni kayıt anahtarı yok, eski oyuncular güncellemede rozetlerini hazır bulur.
   - **`#mission` ekranı**: kapanış sahnesinden sonra gelen ayrı ekran — rozet + sıradaki gezegen. Her görev sonunda çıkar (geçiş sahnesi `js/gate.js` ise `progress.gate<n>` ile **ömürde bir kez**; karıştırma).
   - **Öğretici dokunma eli**: bölüme `teach: { item: n }` ekle — o nesnenin üstünde el durur, bölüm ilk kez bitince kaybolur (Bölüm 50'de hırsız dron).
   - Kapanış sahnesinde **"Badge earned" animasyonu** (küre halkadan doğar) ve **"Next mission" + sıradaki gezegenin küresi**; geçiş sahnesinde (`js/gate.js`) de aynı küre çıkar.
   - Evrenler `js/levels.js` içindeki `CHAPTERS`'ta; bölüm ekleyince o evrenin `to` değerini büyüt.
   - Yeni bölüm = `js/levels.js`'e satır + `tests/levels.test.mjs`'e çözüm planı. **Plan olmadan bölüm eklenmiş sayılmaz.**
   - Bölüm neden kaybediliyor görmek için: `node tools/probe.mjs <bolumNo> '<plan>'`
   - Tasarım tuzakları (yaşandı): gezegen düşüş hattına 3,5 birimden yakın olmasın; ped 1,5 birimden uzun düşüşü yakalayamaz; gezegen çekimi pedi yener; iki kez geçilen lazerin karanlık aralığı bol olsun; dron uçuş hattına yakınsa kapsülü kaçırır; portal çift yönlüdür, çıkış ağzını düşüş hattının üstüne koyma; pedden bırakma anında tolerans dar olsun (`< 0.08`), yoksa yol kayar; dron pedde **bekleyen** kapsülü de fark eder, devriye çizgisi pedden 3,6 birimden uzak olsun.
4. **Adım 18 — Android uygulaması**: TAMAM — Capacitor ile paketlendi, gerçek telefonda doğrulandı, imzalı APK/AAB üretildi (bkz. README "Android uygulaması").
- Paketler (APK/AAB) depo dışında: `PROJELER\PAKETLER\bex\` (eskiler zip'te). Yeni paket oraya.
- Mobil: PWA hazır (manifest + sw). Android uygulaması `android/` klasöründe; her web değişikliğinden sonra `npm run build && npx cap copy android`.
- Android derlemesi **Temurin JDK 21** ister (Android Studio'nun JDK 25'i Gradle 8.14 ile çalışmaz); yol `android/gradle.properties`'te sabit.
- İmzalama anahtarı ve parolası depoda **yok** (`android/capsule-release.jks`, `android/keystore.properties` — .gitignore'da). Yeni bir bilgisayarda `android/make-keystore.ps1` ile üretilir; mevcut anahtar kaybolursa mağazadaki uygulama güncellenemez.

## Bölüm tasarımında ışın/ped/dron kuralları (hepsi yaşandı)
- **Ped bırakıldıktan sonra** kapsül, pedin 2,8 birimlik alanının kenarına kadar SÜRÜNÜR (`magnetDrag`). O alana yakın ışın, kapsülü yavaş geçirir ve zamanlama ne olursa olsun yakar. Işın pedin **en az 3,6 birim** altında olsun; daha da iyisi pedden sonra ışın koyma.
- **Işınlar kısmi genişlikte olabilir** (`a`–`b` uçları): bir şeridi kesip diğerine dokunmayan ışın, ped/geçit çakışmalarını tamamen çözer (Bölüm 50'de böyle yapıldı).
- **Işına varış anı karanlık fazın ortasına denk gelmeli**, sınırına değil. Önce `tools/probe.mjs` ile "bırakma/kesim → ışın" süresini ÖLÇ, sonra pencereyi ona göre seç. Sınırda bırakılan pencere testte bazen geçip bazen kalıyor.
- **Balonla çıkılıp aynı ışından inilen** kurgudan kaçın (iki geçiş): ya ışını yalnızca son düşüşe koy, ya karanlık fazı iki geçişin toplamından bol tut.
- **Patlatma/bırakma penceresi**, ışın döngüsünden kısa olmamalı; yoksa oyuncu karanlık vuruşu hiç yakalayamadan kapsül tavandan çıkıp kaybolur (Bölüm 46'da yaşandı).
- **Hırsız dron** serbest kapsülü kovalar (kovalama 3,2 birim/sn) ve balondan (2,6) hızlıdır: balonla yükselen kapsülü mutlaka yakalar. Karşı hamle **dronun üstüne dokunup sersemletmek** (1,1 sn). Pedde bekleyen kapsülü de görür — devriye pedden 3,6 birimden uzak olsun.
- Test planında pedden bırakma **kapsül tam durduktan sonra** olmalı: `Math.abs(c.y - Y) < 0.05 && Math.abs(c.y - c.py) < 0.004`. Gevşek koşul yolu kaydırıp yıldız ıskalatıyor.
- Yıldız ve Bex'yu **ölçülen yola** koy (probe çıktısı), göz kararıyla değil.
- **Test planında kesim/bırakma iki ayrı koşula bağlıysa (dron yeri VE ışın fazı) pencereleri geniş tut.** `waitCut`/`waitTap` 12 sn'de vazgeçiyor; dar iki pencere örtüşmezse test yük altında düşer (Bölüm 44 ve 47'de yaşandı — 47'de kesim 9,4 sn sürüyordu). Önce `probe.mjs` ile **güvenli faz aralığının tamamını** ölç, pencereyi ona göre aç.
- **Aynı bölümdeki iki ışına AYNI döngüyü ver** (on+off toplamı eşit). Farklı döngü verirsen fazlar kayar ve tek bir bırakış ikisini birden yakalayamaz.
- **Dron periyodu ile ışın döngüsü birbirine göre kayarsa bölüm kumara döner** (Bölüm 44'te yaşandı): hırsız bazı turlarda hiç kovalamıyor, sersemletme adımı boşa düşüyor. İkisini aynı periyoda oturt (44'te ışık 2.0 sn = devriye 2.0 sn) ya da kesimi her ikisine birden bağla.

## Tutunma alanı (`grab`) kuralları (hepsi ölçüldü, 19 Eyl 2026)
- Mekanik yol haritası: **`docs/gezegen-mekanik-plani.md`** (her gezegene 2 yeni mekanik; Karar A: bölüm sırası sabit, yeni bölümler tekrar edenlerin YERİNE).
- Test planında halka iplerini `'live'` ile kes (`['cut', 'live', koşul]`): halkanın ipi sonradan eklenir, sıra numarası kayar. Koşulda `items[k].used` = o halka yakaladı mı.
- **Salınımdan Bex'e fırlatma kırılgandır**: bırakma 0,1 sn kayınca iniş 2 birim kayar. Affedici kurgu: bir sonraki hedef **büyük bir halka** olsun ya da Bex **salınım yayının üstünde** dursun.
- Kapsül halkaya **yandan** (merkezle aynı yükseklikte) girerse ip hemen gerilir, sarsıntı olmaz. Üstten girerse önce gevşek düşer, sonra sert gerilir.
- Kapsülün başlangıç yeri halkanın içinde olmasın (anında yakalar). Halka kenarına tam eşit uzaklık da yakalamaz (`d < r`).
- Kaya/tehlikeyi iyi yola **en az 1,1 birim** uzak koy (çarpma sınırı 0,92). 0,93'te iyi bırakış bile ara ara kayaya değdi.

## Meteor kuralları (ölçüldü, 19 Eyl 2026)
- Düşen kapsül hattı çok hızlı geçer, meteor ona nadiren çarpar. Meteoru anlamlı kılmak için hattı kapsülün **oyalandığı** yere koy: asılı durduğu nokta, salınım yayı, halka yayı.
- Test planında kesimi meteorun konumuna bağla: `items[k].phase === 'fly' && items[k].x > X` (phase: idle | warn | fly). Önce `tools/design.mjs` ile kesim anını tarayıp güvenli aralığı ölç.
- Aynı hatta iki meteor güvenli aralığı çok daraltır (1,5 sn'de ~0,3 sn). Tanışma üçlüsünde tek meteor kullan.
- `every`, `fly + warn + 0,2`'den kısa olamaz (kod zorlar). İlk geçiş zamanı `delay + warn`.
- **Bekleme bölümünü meteorla canlandırma** (61/67/68/70/73, 19 Eyl 2026): meteoru asılı kapsülün hattına koy, ilk meteor kesim penceresi AÇILMADAN çarpsın (yoksa patlatmadan kesen kurtulur — iki kez yaşandı, pencerenin ilk 0,1 sn'si bile yeter). `every` = engelin döngüsü (çark yarım turu, dron yarım turu). Meteorun ekranda görünüp çarpana kadar geçen süresi ~0,8 sn'den kısa olmasın (hız 4-4,5). Doğrulama üçlüsü: patlatmadan kesen kaybeder / patlatan pencerede kazanır / bekleyen patlatmaya devam edip sonraki pencerede kazanır.

## Raylı kanca (`rail`) ve yapım aşamasındaki görev (19 Eyl 2026)
- Yörünge: `{ type: 'rail', hook, center, spin }` — yarıçap/başlangıç açısı kancanın `hooks` yerinden hesaplanır. Ray: `{ type: 'rail', hook, to, speed }` gidip gelir.
- Test koşulunu kancanın açısına/yerine bağla: `items[k].x/y` kancanın o anki yeri.
- Ray hızlıysa kapsül sarkaç gibi sallanır, iniş hem yere hem salınım evresine bağlanır → öğrenilemez. Taşıma için yavaş ray (~0,9), fırlatma için hızlı yörünge.
- Görev `to`'suna kadar bölümü yoksa (`chapterWip`) rozet verilmez; kapanışı "TO BE CONTINUED" yaz. Bölüm ekledikçe `to` değişmez, rozet kendiliğinden açılır.

## İnsan tepki süresi (19 Eyl 2026)
- Test planı iki hamleyi 0,1 sn arayla yapabilir, parmak yapamaz. İki hamle arasında **0,5 sn'den az** pay kalan kurgu kurma (teleferik + dron taslağı bu yüzden çıkarıldı).

## Yörüngede dönen engeller (19 Eyl 2026)
- Diken/dron: `center`, `r`, `orbit` (derece/sn), `angle` (başlangıç). Test koşulunu engelin açısına bağla.
- İki dönen şey (kanca + çark) varsa **aynı hıza kilitle**, sonra başlangıç açısını TARA: yanlış faz pencereyi tamamen kapatabilir (69'da 90° çözülemezdi).

## İp kemirgeni (`crawler`) kuralları (19 Eyl 2026)
- `rope` bölümün `ropes` dizisindeki sıradır (halkanın sonradan açtığı iplere kemirgen konamaz).
- Tek başına anlamsızdır (hemen kesen kurtulur): oyuncuyu bekleten bir şeyle birleştir. Varış süresi = `delay + ip boyu / speed`; bunu bekleme penceresinin açılışından KISA tut ki atmak gereksin.
- Test adımı: `['tap', 'items[k].x', 'items[k].y', 'items[k].u > 0.4']` (u: 0 kanca, 1 kapsül).
- Raylı kanca ve kemirgen editörde yok (ip/kanca bağı editörde seçilemiyor).

## Sabırsız ped (`hold`) kuralları (19 Eyl 2026)
- `hold`, test planının en uzun bekleyişinden uzun olmalı (oturma ~1 sn + bir ışın döngüsü). Kısa kalırsa ped testten önce bırakır.
- **Hiç dokunmadan bekleyen oyuncunun kaybettiğini ölç** (`probe.mjs <n> '[["cut",0,"true"]]'`). Kendiliğinden bırakış tesadüfen güvenli ana denk gelirse sabırsızlık süs olur (28'de yaşandı, 5 → 4,6).

## Rüzgâr kuşağı (`wind`) kuralları (19 Eyl 2026)
- Düşen kapsül kuşağı ~0,2 sn'de geçer, az sapar. Rüzgârı kapsülün oyalandığı yere koy: asılı kapsül (ip yatar), balon yolculuğu.
- Alttaki kuşak düşüşü "düzeltir": farklı anlarda bırakılan kapsüller aynı yere iner (47'de ölçüldü). Affedici bölüm için iyi araç.
- Hareketli balona dokunan test adımı: `['tap', 'items[0].x', 'items[0].y', koşul]`.

## Lazer davranışları (19 Eyl 2026)
- `stealth: true` = gizli lazer (yalnız görünüm; fizik aynı). Mevcut bölüme eklemek test planını bozmaz.
- Süpüren lazer: `{ type: 'laser', pivot: [x,y], len, spin }` ya da `swing: [a1,a2], period`. Test koşulunu açıya bağla: `items[k].ang` (radyan). Döneri ekran kenarına koyma, ışın turun yarısını ekran dışında geçirir.
- **Testleri tek başına çalıştır.** Aynı anda ekran görüntüsü, ölçüm ya da ikinci test turu koşarken dokunulmamış bölümler rastgele düşüyor (yük kararsızlığı; yük yokken 81/81).

## Teslim sayacı (`time`) kuralları (19 Eyl 2026)
- Süreyi göz kararıyla verme: `tools/probe.mjs` / `tools/design.mjs` ile kusursuz çözüm süresini ölç, **3-4 katını** ver (tanışmada daha bol). Test planı süre içinde bitmeli.
- Sayaç fizik zamanıyla işler, yani zaman yavaşlatma onu da yavaşlatır. Gerçek zamana çevirme: testler yük altında gerçek zamanın gerisinde kalır ve kırılır.
- Pedden bırakılan kapsül alanın kenarına kadar yavaş sürünür (`magnetDrag`) — bu süre sayaçtan yer, pedli sayaçlı bölümlerde hesaba kat.

## Arayüz katmanları (z-index)
`#clock` 3 (teslim sayacı, üst orta) · `#dock` 4 (kartın üstünde kalmalı: kart tüm ekranı yutuyor, butonlar erişilebilir olsun) · `#hint` 5 · `#select` 5 · `#badges` 6 · `#pause` 7 · `#menu` 8 · `#rotate` 9 · `#unlock` 10 · `#finale` 12 · `#mission` 14 · `#iris`/`#irisRing` 15 (bölüm geçişi, geçerken dokunuşu yutar) · `#editor` 30.
**`#badges` menünün ALTINDA (6 < 8)** — bu yüzden rozet ekranı açılırken menü kapatılır, kapanınca geri açılır (`Levels` ekranıyla aynı desen). Z-index'leri büyütüp menünün üstüne çıkarma.
Bitiş kartı (`#panel`) konumlandırılmış ama z-index'siz — dock'un z-index'ini düşürme, butonlar yine basılamaz olur.

## Duraklatma, geri tuşu, kilit, editör (1 Oca 2027)
- Duraklatma (`#pause`) fiziği ve teslim sayacını durdurur; uygulama arka plana geçince kendiliğinden açılır. Android geri tuşunu testte `__capsule.back()` taklit eder.
- Kilitli bölüm/görev `#unlock` kartını açar. Play Billing henüz bağlı değil: satın alma düğmesi "kullanılamıyor" der (`docs/satin-alma-plani.md` Adım 3-4).
- Editör açıkken `body.editing` sınıfı vardır; `#dock` gizlenir (yoksa editör araçlarının üstüne biner).
- Nebula dokusu kenarlara doğru sönen maske taşır (`js/scene.js`); maskeyi kaldırma, düzlemin düz kenarları gökyüzünde görünür.

## Service worker (dikkat)
- `public/sw.js` **yalnızca web/PWA** içindir. Capacitor uygulamasında `js/main.js` onu kaydetmez, hatta eski kaydı siler — dosyalar zaten cihazda.
- Sayfanın kendisi **önce ağdan** alınır. Bunu cache-first'e çevirme: eskiden öyleydi ve yeni sürüm telefonda hiç görünmüyordu (yaşandı, Sürüm 1.2'de düzeltildi).
- Önbellek adına damgayı `vite.config.js`'teki `sw-build-stamp` eklentisi basar. Elle sürüm yazma adımı yok, ekleme.

## Yapma
- Framework ekleme (React vb.). Sade HTML/CSS/JS + Three.js.
- Ses dosyası ekleme; sesler `js/audio.js`'de sentezleniyor.
- Google Fonts CDN'e dönme; yazı tipleri `css/fonts/` içinde.
