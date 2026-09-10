# Oyun Proje 2 — Araştırma ve Tasarım Dokümanı
**Referans:** Cut the Rope (Famobi HTML5 sürümü) · **Hedef:** Aynı "kes–salla–yakala" mantığıyla, farklı bileşenlerle, Three.js ile, mobil öncelikli, daha şık yeni bir oyun
**Tarih:** 10 Eylül 2026 · **Durum:** Taslak — Emre'nin onayı bekleniyor

---

## 0. Bu dokümanı nasıl okumalısın

Kod bilmen gerekmiyor. Her bölüm önce "ne" ve "neden"i sade dille anlatır; teknik ayrıntılar kutu içinde ve atlanabilir. Sonunda senden 4 karar isteyeceğim (Bölüm 9). Onları verince inşaya başlıyoruz.

---

## 1. Referans oyun nasıl çalışıyor? (Sade anlatım)

### 1.1 Tek cümlelik özet
Bir şeker, iplerle tavana asılı. Parmağınla ipi kesince şeker sallanır/düşer; onu yıldızlardan geçirip küçük canavar Om Nom'un ağzına düşürmeye çalışırsın. Bütün oyun "**doğru ipi, doğru anda kes**" kararından ibaret.

### 1.2 Oyunun beş yapı taşı
1. **Yük (şeker):** Yerçekimine tabi tek nesne. Oyuncu ona doğrudan dokunmaz; sadece dolaylı etkiler.
2. **Bağlar (ipler):** Şekeri sabit noktalara (kancalara) bağlar. Kesilince o bağ yok olur; kalan ipler sarkaç gibi salınım yapar. Gerilince kırmızıya döner ve sapan gibi fırlatır.
3. **Yardımcılar:** Baloncuk (yükü yukarı taşır, dokununca patlar), hava yastığı (dokununca üfler, iter), teleport şapkaları, tekerlekli ip (uzunluk ayarı), otomatik ip (yük menzile girince kendini bağlar).
4. **Tehlikeler:** Diken (yük parçalanır), örümcek (ipten tırmanıp yükü çalar → zamanlama baskısı), elektrik (açılıp kapanır), testere.
5. **Hedef + ödül:** Om Nom'un ağzı (hedef bölge), 3 yıldız (isteğe bağlı zorluk katmanı, bazıları zamanlı).

### 1.3 Neden bu kadar eğlenceli? (Tasarım ilkeleri)
- **Şans yok, sadece beceri:** Sonuç tamamen oyuncunun zamanlamasına bağlı; kayıp "benim hatam" hissi verir, tekrar oynatır.
- **Tek parmak, tek fiil:** "Kes" ve "dokun". Öğrenme süresi sıfır.
- **Anında geri bildirim:** Her kesim görünür bir sonuç doğurur (salınım, düşüş, patlama). 2 saniyelik döngü.
- **İki oyuncu katmanı:** Sadece bitirmek isteyen (1 yıldız yeter) ve mükemmeliyetçi (3 yıldız). Aynı seviye iki hedefe hizmet eder.
- **Kutu sistemi:** Her "kutu" tek bir yeni mekanik tanıtır, ilk seviyeleri kolay, sonlara doğru o mekaniği eski mekaniklerle birleştirir. Bu, zorluk eğrisinin sırrıdır.
- **Hızlı tekrar:** Seviye 3–15 saniye; kaybedince yeniden başlatma bir dokunuş uzaklıkta.

### 1.4 Teknik olarak nasıl yapılmış? (HTML5 sürümü)
- Grafik: 2B Canvas (WebGL değil), sprite'lar önceden çizilmiş resimler.
- **İp fiziği:** İp, bir dizi küçük noktadan oluşur; her nokta bir öncekine "sabit mesafe" kuralıyla bağlıdır. Her karede yerçekimi uygulanır, sonra bu mesafe kuralları birkaç tur "düzeltilir". Buna **Verlet entegrasyonu + mesafe kısıtı** denir. Mobil koddan birebir taşınmış; kısıt çözücü özyinelemeden döngüye çevrilince 10 kat hızlanmış.
- Kesme tespiti: Parmağın bir önceki ve şimdiki konumu arasındaki çizgi, ipin herhangi bir parçasıyla kesişiyorsa ip kesilir.
- Oyun döngüsü: 60 FPS hedef, 30 FPS altına düşünce uyarı.
- Seviyeler: Veri dosyası olarak tutulur (kod değil), motor bu veriyi okuyup sahneyi kurar.

> **Bizim için ders:** Oyunun kalbi ~200 satırlık ip fiziği + seviye verisi. Grafik teknolojisi (Canvas vs Three.js) bağımsız bir katman. Bu yüzden aynı mantığı Three.js ile 3B görünümlü kurabiliriz.

---

## 2. Neyi, nasıl değiştireceğiz? (Strateji)

Referansı kopyalamıyoruz; **mantığını** alıp bileşenleri, temayı ve hissi değiştiriyoruz.

| Referans | Bizim karşılığımız | Neden daha iyi |
|---|---|---|
| 2B sprite | Three.js 3B sahne, sabit "yandan" kamera + hafif parallax | Derinlik, ışık, gölge, bloom; el çizimi asset gerekmez |
| Şeker | Işık/enerji kapsülü (temaya göre) | Kendi kendine parlar, iz bırakır → görsel "juice" |
| Ip | Enerji bağı / kablo / sarmaşık (temaya göre), gerilince renk değiştirir + titreşim | Aynı fizik, daha şık |
| Om Nom | Uyuyan/bekleyen sevimli karakter (3B, gözleri kapsülü takip eder) | Karakter bağı |
| Baloncuk, hava yastığı | Anti-gravite balonu, jet nozulu | Aynı işlev, yeni görsel |
| Şapka teleport | Solucan deliği / portal (dönen halka) | |
| Diken, örümcek | Asteroit dikeni, "hırsız dron" (ipten süzülür) | |
| — (yok) | **Manyetik ped** (dokununca kapsülü çeker/iter) | Yeni karar boyutu |
| — (yok) | **Yerçekimi kuyusu** (mini gezegen, yörünge hareketi) | Referansta yok, 3B'de çok güzel görünür |
| — (yok) | **Zaman yavaşlatma** (parmağı basılı tut → %30 hız) | Mobilde hassasiyeti artırır, "usta" hissi |
| Yıldız (3) | Yıldız (3) + "Kusursuz" rozeti (tek kesimle bitir) | İki katmanlı zorluk korunur, üçüncü eklenir |
| Kutu | "Sektör" (10 seviye, her sektör 1 yeni mekanik) | Aynı öğrenme eğrisi |

---

## 3. Yeni oyun konsepti — 3 seçenek

### Seçenek A (önerim): **"Kapsül"** — Uzay kargo teslimatı
- **Kurgu:** Küçük bir enerji kapsülü, istasyonda bekleyen tatlı bir robot **Roko**'ya teslim edilmeli. Kapsül çekim kirişleriyle (ip) asılı; kirişleri keserek Roko'nun bölmesine düşürürsün.
- **Atmosfer:** Koyu lacivert uzay + neon turkuaz/magenta/sarı. Yıldız tozu parçacıkları, hafif bloom.
- **Bileşenler:** Çekim kirişi (ip), jet nozulu (hava yastığı), anti-gravite balonu, solucan deliği (portal), manyetik ped, mini gezegen (yerçekimi kuyusu), asteroit dikeni, lazer kapısı (açılıp kapanır), hırsız dron.
- **Neden:** Robot/uzay teması Proje 1 ve AI Galaxy ile aynı evrende; canlı renkler ve ışık için en uygun tema; 3B'de "yerçekimi kuyusu" çok etkileyici.

### Seçenek B: **"Kıvılcım"** — Biyolüminesan mağara
- Işık tohumunu uyuyan mağara canlısına ulaştır. İp = sarmaşık, balon = spor kesesi, nozul = mantar üfleci, tehlike = kristal diken, hırsız = yarasa. Yeşil/mor/cyan neon.

### Seçenek C: **"Bal Postası"** — Kovan teslimatı
- Bal damlasını bebek arıya ulaştır. İp = bal teli (esner), balon = polen baloncuğu, tehlike = eşek arısı. Sıcak sarı/turuncu/pembe; en "sevimli" ton.

Üçü de aynı motoru kullanır; sadece tema, renk ve 3B şekiller değişir. Tema kararını Bölüm 9'da vereceksin.

---

## 4. Çekirdek oyun döngüsü (yeni oyun)

1. Seviye açılır (0,4 sn kamera zoom-in, kapsül hafifçe salınır → "canlı" hissi).
2. Oyuncu bakar, plan yapar (zaman baskısı yok; dron varsa var).
3. **Kes** (kaydır) / **Dokun** (balon patlat, nozul tetikle, manyetik ped aç) / **Basılı tut** (zaman yavaşlat).
4. Fizik sonucu: salınım, düşüş, yörünge.
5. Sonuç: **Teslim** (kutlama, yıldız sayımı, sonraki seviye) veya **Kayıp** (kapsül ekrandan çıktı/parçalandı → 0,6 sn içinde yeniden başlat).
Hedef süre: seviye başına 5–20 sn; yeniden deneme tek dokunuş.

---

## 5. Bileşen kataloğu (ne yapar, nasıl kontrol edilir, mobil hassasiyeti)

| Bileşen | Davranış | Girdi | Mobil dokunma alanı |
|---|---|---|---|
| Kapsül | Yerçekimi, çarpışma, iz efekti; 2 sn ekran dışı = kayıp | — | — |
| Kanca | Sabit veya hareketli (ray/yörünge) bağlantı noktası | — | — |
| Çekim kirişi (ip) | Verlet ip, gerilince renk+kalınlık artar, "sapan" etkisi | Kaydırarak kes | Kesme toleransı 22 px (parmak genişliği) |
| Otomatik kiriş | Kapsül menzile girince kendini bağlar (menzil halkası görünür) | Kesilebilir | 22 px |
| Anti-gravite balonu | Kapsülü sabit hızla yukarı taşır | Dokun → patlar | ≥ 48×48 px |
| Jet nozulu | Dokununca 0,5 sn yönlü itme; ok işareti | Dokun | ≥ 48×48 px |
| Manyetik ped | Dokununca açılır/kapanır; açıkken kapsülü çeker | Dokun (toggle) | ≥ 48×48 px |
| Mini gezegen | Yarıçap içinde çekim; kapsül yörüngeye girebilir | — | — |
| Solucan deliği | Çift; hızı koruyarak ışınlar | — | — |
| Lazer kapısı | 1,5 sn açık / 1 sn kapalı; kapalıyken parçalar | — | — |
| Asteroit dikeni | Temas = kayıp | — | — |
| Hırsız dron | Kesilmemiş kirişten kapsüle 3 sn'de ulaşır | — | — |
| Yıldız | 3 adet; bazıları zamanlı (halka küçülür) | Kapsül temas | — |
| Roko (hedef) | Ağız açık bölge; gözleri kapsülü izler; teslimde zıplar | — | — |
| Zaman yavaşlatma | Boş alana basılı tut → oyun %30 hıza iner (seviye başına 3 sn "şarj") | Basılı tut | Boş alan |

---

## 6. Görsel dil ve "juice" (canlı, soluk olmayan atmosfer)

- **Renk paleti (Seçenek A):** Arka plan #0b1030 → #1a0f3d gradyan; kapsül #ffd54a (sıcak sarı, emissive); kiriş #39e6ff (turkuaz), gerilince #ff4fa3; tehlike #ff3b3b; yıldız #ffffff + sarı halo; Roko #7c5cff (mor) + #ffffff gözler.
- **Işık:** 1 ana yönlü ışık (hafif sıcak), 1 dolgu (soğuk, karşı taraftan), kapsülde nokta ışık (etrafını aydınlatır → "kapsül ışık taşıyor" hissi). Tone mapping: ACES; **UnrealBloomPass** (düşük yoğunluk, mobilde kapatılabilir).
- **Malzeme:** MeshStandardMaterial, hafif metalik; kapsülde emissive; kirişte gerilmeye göre emissive yoğunluğu.
- **Kamera:** Perspektif, sahneye tam karşıdan; fizik z=0 düzleminde (aslında 2B), arka planda 3B yıldız/asteroit katmanları parallax yapar. Seviye "dünya birimi" olarak 9 × 16 (dikey) tasarlanır; kamera mesafesi ekrana göre otomatik hesaplanır → her telefonda aynı oynanış.
- **Animasyon "juice":**
  - Kesim: kısa beyaz flaş + kıvılcım parçacıkları + 40 ms titreşim (navigator.vibrate).
  - Kapsül: hız izine göre uzayan parlak iz (trail), ekrana çarpınca "squash".
  - Teslim: Roko zıplar, konfeti patlaması, kamera 0,2 sn hafif zoom, yıldızlar tek tek "ding" ile sayılır.
  - Kayıp: ekran 0,15 sn kırmızıya çalar, kamera 4 px sallanır.
  - Bekleme (idle): kancalar hafif nefes alır, Roko göz kırpar.
- **Ses:** Dosya yüklemeden, Web Audio ile sentez (kesim "tık", yıldız "ding", teslim "arpej"). Böylece tek HTML dosyası kalır.
- **UI:** Minimal, dokunmaya uygun: sol üst yeniden başlat (56 px), sağ üst duraklat, üstte 3 yıldız yuvası, yumuşak köşeli yarı saydam paneller, büyük yazı tipi (min 16 px, başlık 28 px).

---

## 7. Mobil oynanabilirlik — hesaplanmış kurallar

### 7.1 Dokunma ve hassasiyet
- `touch-action: none` + `user-scalable=no` + `overscroll-behavior: none`: kaydırma, zoom, "geri" jesti engellenir.
- **Pointer Events** kullanılır (fare + dokunma tek kod). Çoklu parmak: ilk parmak "kes", ikinci parmak yok sayılır (ilerde: ikinci parmak zaman yavaşlatma).
- **Kesme algılama:** Parmağın önceki ve şimdiki konumu arasındaki doğru parçası, ipin her parçasıyla **doğru–doğru kesişimi** ile test edilir. Ek olarak 22 px "kalınlık" toleransı (parmak ipi görünürde ıskalasa da 22 px içindeyse keser). Titreme filtresi: 4 px altındaki hareketler kesim sayılmaz (yanlışlıkla kesmeyi önler).
- **Dokunma hedefleri:** Balon/nozul/ped görsel 36 px olsa bile **dokunma alanı 48×48 px** (Apple 44, Google 48 kılavuzu). Yakın hedeflerde en yakına öncelik.
- **Gecikme:** İlk `pointerdown`'da ses bağlamı açılır (iOS ses kilidi). Tepki <16 ms; dokunma → görsel geri bildirim aynı karede.
- **Titreşim:** `navigator.vibrate` (Android); destek yoksa sessizce atlanır.

### 7.2 Ekran ve performans
- Dikey (9:16) ana tasarım; yatayda letterbox. `env(safe-area-inset-*)` ile çentik/alt çubuk boşluğu.
- `devicePixelRatio` en fazla **2** (retina'da 3 yerine 2 → %55 daha az piksel).
- Fizik **sabit adım 1/120 sn** (kararlılık), render `requestAnimationFrame`; kare arası **interpolasyon** → 60 Hz'de de 120 Hz ekranda da akıcı.
- Gölge kapalı veya düşük çözünürlüklü; bloom mobilde yarım çözünürlük; parçacık sayısı cihaz sınıfına göre (iyi/orta/düşük otomatik, ilk 3 sn FPS ölçümüyle).
- Sekme arka plana geçince duraklat (`visibilitychange`); pil için 60 FPS üstüne çıkma.
- Tek HTML dosyası, Three.js CDN'den; toplam < 1 MB, 3G'de < 3 sn açılış.
- Kayıt: `localStorage` (açılan seviye, yıldızlar, ayarlar).

### 7.3 Test listesi (her adımda)
Chrome cihaz emülasyonu (iPhone 14, Pixel 7) → gerçek telefonda test (aynı Wi-Fi, `npx serve`) → kesme toleransı, yanlış dokunma, sesin çalışması, çentik boşluğu.

---

## 8. Mimari (sade HTML/CSS/JS + Three.js, framework yok)

Tek `index.html` içinde, `<script type="module">` altında mantıksal bölümler (ilerde dosyalara ayrılabilir):

```
index.html
├── CSS: tam ekran canvas, UI katmanı, safe-area
├── Sabitler & ayarlar (renkler, fizik katsayıları, dokunma toleransları)
├── Fizik (physics)     : VerletNokta, Kısıt, İp (kes, gerilme), Çarpışma
├── Varlıklar (entities): Kapsül, Kanca, Balon, Nozul, Ped, Gezegen, Portal, Tehlike, Yıldız, Hedef
├── Seviyeler (levels)  : JSON dizisi → { hooks, ropes, items, stars, goal }
├── Girdi (input)       : Pointer → dünya koordinatı (raycast z=0), kesme, dokunma, basılı tutma
├── Sahne (render)      : Three.js scene, kamera, ışık, malzeme, bloom, parçacıklar, iz
├── Oyun durumu (state) : MENU → PLAY → WIN/LOSE, yıldız sayacı, kayıt
├── Ses (audio)         : Web Audio sentez
└── Döngü (loop)        : sabit adım fizik + interpolasyonlu render
```

**Seviye formatı örneği** (kod değil, veri — seviye eklemek = bu listeye satır eklemek):
```json
{ "id": 3, "hooks": [[2,14],[7,14]], "capsule": [4.5,11],
  "ropes": [{"hook":0,"len":4},{"hook":1,"len":4}],
  "items": [{"type":"balloon","pos":[6,6]},{"type":"nozzle","pos":[1,4],"dir":[1,0.3]}],
  "stars": [[4.5,8],[7,5],[3,3]], "goal": [4.5,1.5] }
```

> **İp fiziği (teknik kutu):** Her ip 12–16 noktadan oluşur. Her adımda: `yeni = şimdiki + (şimdiki − eski)·sönüm + yerçekimi·dt²`. Sonra 6–8 tur mesafe kısıtı düzeltmesi (daha çok tur = daha sert ip). Kesim: kesişen parçanın kısıtı silinir; kalan iki parça serbest kalır (biri kancada asılı kalır, diğeri kapsülle düşer ve 1 sn'de solar). Gerilme oranı > 1,15 ise "sapan" görseli ve ek geri çekme kuvveti.

---

## 9. Senden istediğim 4 karar

1. **Tema:** A (Kapsül/uzay – önerim), B (Kıvılcım/mağara), C (Bal Postası)?
2. **Ekran yönü:** Dikey (telefon önceliği – önerim) mi, yatay mı?
3. **Zaman yavaşlatma** özelliği ilk sürümde olsun mu? (Önerim: Adım 13'te, temel oynanış oturduktan sonra.)
4. **Seviye sayısı ilk hedef:** 10 (1 sektör) mü, 20 mi? (Önerim: 10, her biri elle tasarlanmış.)

---

## 10. Adım adım inşa planı (her adımda tek değişiklik, onay, dosya teslimi)

| Adım | Tek değişiklik | Çalışır kanıtı |
|---|---|---|
| 1 | Three.js sahne: arka plan, ışık, yerçekimiyle düşen kapsül | Kapsül düşüyor, canlı renkli |
| 2 | Bir kanca + Verlet ip; kapsül salınıyor | Sarkaç hareketi |
| 3 | Kaydırarak kesme (fare + dokunma) | Kes → düşer |
| 4 | Hedef (Roko) + teslim/kayıp durumu + yeniden başlat | Tam bir tur oynanıyor |
| 5 | 3 yıldız + sayaç | Yıldız toplama |
| 6 | İkinci ip + gerilme/sapan görseli | İki ipli ilk gerçek bulmaca |
| 7 | Balon (dokun → patlat) | |
| 8 | Jet nozulu | |
| 9 | Tehlike (diken) + lazer kapısı | |
| 10 | Seviye verisi (JSON) + 5 seviye + seviye seçme ekranı | Menü → oyun |
| 11 | "Juice": parçacık, iz, kamera sarsıntı, ses sentezi, titreşim | |
| 12 | Mobil cilası: safe-area, DPR, kalite otomatiği, gerçek telefon testi | |
| 13 | Yeni mekanikler: manyetik ped, mini gezegen, portal, dron | |
| 14 | 10 seviyeye tamamla + "Kusursuz" rozeti + kayıt | Sektör 1 bitti |
| 15 | (İsteğe bağlı) Zaman yavaşlatma, günlük seviye, seviye editörü | |

Her adım sonunda: dosyayı sana veririm + projeye `claude/` altına kaydederim + ilerleme notunu güncellerim.

---

## Kaynaklar
- [Cut the Rope – Gameplay elements (Fandom Wiki)](https://cuttherope.fandom.com/wiki/Gameplay_elements)
- [Game Analysis – Cut the Rope (Game Design 101)](https://cnishita.wordpress.com/2012/09/22/game-analysis-cut-the-rope/)
- [Bringing Cut the Rope to Life in an HTML5 Browser (SitePoint)](https://www.sitepoint.com/bringing-cut-the-rope-to-life-in-an-html5-browser/)
- [Cut the Rope (HTML5) – The Cutting Room Floor](https://tcrf.net/Cut_the_Rope_(HTML5))
- [Cut the Rope HTML5 kaynak kodu (GitHub, docluv)](https://github.com/docluv/CutTheRope-1)
- [Verlet Rope in Games (toqoz)](https://toqoz.fyi/game-rope.html)
- [Optimizing HTML5 Action Games for Mobile Devices (DEV)](https://dev.to/gamh5games/optimizing-html5-action-games-for-mobile-devices-19ce)
- [Famobi – Cut the Rope (referans link)](https://play.famobi.com/wrapper/cut-the-rope/A1000-10)
