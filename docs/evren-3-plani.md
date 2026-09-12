# Evren 3 planı — "50'den sonra işler değişiyor"

> Bu belge Emre ile 12 Eyl 2026'da yapılan beyin fırtınasının kaydıdır.
> **Yeni oturumda evren 3 üstünde çalışacaksan önce burayı oku.** Tek seferde
> yapılacak bir liste değil; dalga dalga açılacak bir yol haritası.

## Amaç

Kızı 50 bölümü çabuk bitirince ortaya çıkan asıl risk: oyuncu **"bitti"** deyip
oyunu siliyor. Çözüm zorluk değil, **devamının olduğunu göstermek**:

- 50'yi bitiren oyuncu "**bundan sonrası başka**" desin.
- Yeni evrenden **ilk ipuçlarını** tatsın (5 bölüm).
- Sonraki bölümleri **beklesin** — uygulamayı silmesin.

Bunun için 1–50 **zorlaştırılmayacak**. Kolay başlangıç yeni oyuncuyu tutuyor;
zorluk 51'den sonra başlıyor. İkisi çakışmıyor.

## Temel ilke: cömert süre (Emre'nin notu)

Otomatik bekleme süreleri **uzun tutulacak**. Yeni bir mekanik tanıtılırken
oyuncuya rahat rahat düşünecek zaman verilir; süre ancak sonraki bölümlerde,
oyuncu mekaniği öğrendikçe kısılır.

| Mekanik | Tanıtım bölümü | Sonraki bölümler | En sert (çok sonra) |
|---|---|---|---|
| Balon fitili (kendi patlaması) | **6 sn** | 5 sn | 3,5 sn |
| Sabırsız ped (kendi bırakması) | **4 sn** | 3 sn | 2 sn |
| Fitilli ip (kendi kopması) | **8 sn** | 6 sn | 4,5 sn |
| Teslim süresi (geri sayım) | **35 sn** | 30 sn | 22 sn |
| Dünya hızı | 1,0 | 1,15 | 1,3 |

## Evrenler ve rozetler (Emre'nin fikri)

Her evren bitince bir **gök cismi rozeti**. Rozet, kapanış sahnesinde takılır ve
bölüm seçme ekranında evren başlığının yanında durur.

| Evren | Bölüm | Tema | Rozet |
|---|---|---|---|
| 1 · Home orbit | 1–21 | lacivert, sakin | 🌙 **Ay** |
| 2 · Ember reach | 22–50 | kızıl | 🌍 **Dünya** |
| 3 · (kaotik) | 51–60 | çelik grisi + asit yeşili, fırtına | ♂ **Mars** |
| 4 · ileride | 61+ | — | ♃ Jüpiter |
| 5 · ileride | — | — | ♄ Satürn |

- **Rozet iki kademeli olsun:** sönük rozet = evreni bitirdin · parlak rozet =
  o evrendeki bütün bölümlerde 3 yıldız + Kusursuz. Bitiren oyuncuya ikinci bir
  hedef verir, sıfır yeni bölüm gerektirir.
- **Rozet kaydı için yeni veri tutmaya gerek yok:** mevcut ilerlemeden hesaplanır
  (o aralıktaki bütün bölümler `done` mi). Böylece güncellemeyi kuran eski
  oyuncular Ay ve Dünya rozetini **anında** görür — kızı dahil.

## 50'den 51'e geçiş: uyarı sahnesi (Emre'nin fikri)

Bölüm 50'nin kapanışından sonra, 51 açılmadan önce **tam ekran karanlık bir
uyarı sahnesi**: siyah zemin, sürüklenen sis, harf harf yazılan metin, altta tek
düğme. Arkada **kaotik müzik** (yeni synth parçası).

- **Video değil.** Daha önce denenen 2,15 MB'lik ara film kaldırıldı; bu sahne
  oyunun kendi araçlarıyla çizilir → APK büyümez, her telefonda aynı çalışır,
  takılma riski yok. (Geçmiş: `docs/ilerleme.md`, "Ara film oyundan kaldırıldı".)
- Teknik: mevcut kapanış sahnesinin (`#finale`) kardeşi bir katman + CSS sis
  (bulanık, yavaş kayan iki katman) + `js/ui.js` içindeki harf harf yazma efekti.
- Müzik: `js/audio.js` içindeki `TRACKS` listesine üçüncü parça (`storm`). Koyu,
  çatlak, yavaş. Şu an akor dizisi (`PROG`) bütün parçalarda ortak — parça başına
  akor seçilebilmesi için küçük bir düzenleme gerekiyor.

**Metin taslağı** (oyun içi dil İngilizce):

> SIGNAL LOST
>
> The easy runs are over.
>
> Beyond this seam the sky is broken — and something out there wants
> the capsule more than Bex does.
>
> **[ PROCEED ]**

## Kaotik evrenin görünüşü

- Gök: çelik grisi → asit yeşili → mor; sis koyu; toz parçacıkları soğuk beyaz/yeşil.
- Arkada **sürüklenen moloz** (yavaş dönen taş parçaları) — sahne durgun durmasın.
- Ara ara **uzak şimşek** (ekranın kısa bir an yeşile çalması).
- Renkler 1. ve 2. evrenin sıcak paletinden belirgin biçimde ayrılmalı: oyuncu
  ekranı görür görmez "burası başka" demeli.

---

# Dalgalar (alıştıra alıştıra)

Emre'nin kararı: **bütün zorluk aletlerini birden açmıyoruz.** Sıra şu.

## Dalga 1 — şimdi yapılacak (Bölüm 51–55)

Amaç: *tat verdirmek*. Zor değil, **farklı**. Oyuncu ipucu alsın, devamını beklesin.

**Açılan şeyler**

- Evren 3 iskeleti (kaotik gök, sis, toz) + Mars rozeti + Ay/Dünya rozetleri geriye dönük
- 50 → 51 uyarı sahnesi + kaotik müzik
- **Bex'in yeri değişiyor** (sağ orta, sol orta) — sıfır kod, sadece bölüm verisi
- **Balon fitili** — 6 saniye, cömert
- **Sürüklenen diken** (yavaş moloz, ~0,8 birim/sn)
- Bölüm seçme ekranında **evren başlıkları** + en sonda kilitli
  **"Chapter 4 — coming soon"** kartı (oyuncu "devamı var" görsün)

**Bu dalgada açılmayacak:** dünya hızı, zaman yavaşlatma kısıtı, teslim süresi,
sabırsız ped, dar lazer aralıkları, çift dron.

**Bölüm taslakları**

| # | Ad | Yeni olan | Kurgu |
|---|---|---|---|
| 51 | Wrong way up | Bex **sağ ortada** | Balon + jet ile yana teslim. Kolay ama şaşırtıcı: "her şey aşağı düşer" alışkanlığı kırılır. |
| 52 | Short fuse | Balon fitili (6 sn) | Sade kurgu, tek karar. Oyuncu fitili öğrensin diye etrafta başka tehlike yok. |
| 53 | Debris drift | Sürüklenen diken | Tanıdık düşüş hattı, ama moloz geçiyor. Zamanlama basit. |
| 54 | Crossfire | ikisi bir arada | Fitil + moloz + tek dron. Bex sol ortada. |
| 55 | Storm's eye | — | Hepsi + gezegen çekimi, `par` kısık. Sonunda **TO BE CONTINUED** + Mars rozeti. |

## Dalga 2 — sonraki güncelleme (56–60)

- Dünya hızı **1,15**
- Zaman yavaşlatma enerjisi **%75** (koltuk değneği azalıyor)
- **Sabırsız ped** (4 sn)
- Daralmış lazer aralıkları, **iki dron**
- Balon fitili 5 sn'ye iner

## Dalga 3 — daha sonra (61+)

- **Teslim süresi** (35 sn'den başlayan geri sayım, HUD'da)
- **Rüzgâr/akıntı bölgesi** · **yerçekimi ters bölgesi** (kaos teması)
- **Süpüren (dönen) lazer**
- **Fitilli ip**
- **Yıldız hırsızı** (dron kapsülü değil yıldızı kaçırır)
- Zaman yavaşlatma **%50**, `par` değerleri sert

---

# Elde tutma (bölüm sayısından daha önemli)

5 bölüm ≈ 10 dakika. Bölüm eklemek tek başına silinmeyi durdurmaz. Ucuz ve
etkili üç şey:

1. **Günlük seri sayacı** — günlük bölüm zaten sonsuz içerik, ama oyun onu öne
   çıkarmıyor. "7 gün üst üste" sayacı her gün açılma sebebi verir. Kayıt
   altyapısı hazır (`progress['dly' + tarih]`), sadece sayaç ve rozet gerekiyor.
   *Dalga 1 ile birlikte yapılması çok önerilir.*
2. **"Chapter 4 — coming soon" kartı** — bölüm ekranının sonunda kilitli kart.
   Dürüst ve ucuz; "bitti" hissini "devamı gelecek"e çevirir. *Dalga 1.*
3. **Kusursuz avı** — 50'yi bitirene "Flawless: 12/50" hedefi göster. Oyunu
   ikinci kez oynatır, sıfır yeni bölüm gerektirir. *Dalga 2.*

---

# Teknik notlar (bunları yapacak oturum için)

- **Yarım evren sorun değil:** `CHAPTERS` listesine evren 3 `from: 50, to: 59`
  diye yazılabilir; sadece 55'e kadar bölüm olsa bile motor kapanış sahnesini son
  var olan bölümde gösterir (`chapterEndAt` → `Math.min(c.to, LEVELS.length - 1)`).
  Sonraki bölümler eklendikçe hiçbir şey değişmez.
- **Bölüm 50'nin kartı değişecek:** şu an "TO BE CONTINUED" + `btn: 'All levels'`.
  Yeni hâli: evren 2'nin kapanışı "Next chapter"a döner, "TO BE CONTINUED" evren
  3'ün sonuna (55) taşınır.
- **Bex'in yeri serbest:** `goal: [x, y]` bölüm verisinde; Bex oraya çiziliyor
  (`applyLevelGoal`). Kumanda çubuğu ekranın altına sabit, Bex'i takip etmiyor —
  yani Bex'i sağ ortaya koymak arayüzü bozmaz.
- **Balon fitili taslağı:** veri `{ type: 'balloon', pos: [...], fuse: 6 }`.
  `stepItems` içinde balon takılıyken (`it.attached`) geri sayar, sıfırda mevcut
  patlatma yoluna girer. Görsel: halka rengi sarıdan kırmızıya kayar + son
  saniyede titreme. Fitili olmayan balonlar eskisi gibi çalışır (geriye dönük uyumlu).
- **Sürüklenen diken taslağı:** dikene dronun devriye alanlarını ver
  (`a`, `b`, `speed`) — gidip gelme kodu dronda hazır, oradan uyarlanacak.
- **Rozetler ilerlemeden hesaplansın**, yeni kayıt anahtarı açma: eski oyuncular
  güncellemede rozetleri hazır bulsun.
- **Her yeni bölüm = `tests/levels.test.mjs` içine çözüm planı.** Plan yoksa bölüm
  eklenmiş sayılmaz. 5 bölüm → `npm test` 71'den **76**'ya çıkar.
- **Zor bölümün görünmez maliyeti:** dar zamanlama pencereleri otomatik testte
  kırılgan (46 ve 50'de yaşandı). Pencereyi göz kararıyla seçme, `tools/probe.mjs`
  ile ÖLÇ; sınırda bırakılan pencere testte bazen geçip bazen kalıyor. Zor bölüm,
  kolay bölümden 2–3 kat uzun sürüyor — takvimi buna göre kur.
- Bölüm tasarım tuzaklarının tam listesi **CLAUDE.md** içinde (ışın–ped mesafesi,
  gezegen–düşüş hattı, dron devriyesi, portal ağzı vb.).
- Yayın: bu paket çıkarken sürüm **1.9 (versionCode 10)**.

# Karar geçmişi

- **12 Eyl 2026 · Emre:** 5 bölüm şimdilik yeterli; amaç, güncellemede ne geleceğini
  oyuncuya erken göstermek. İstenirse 10 veya daha fazla olur. Yeni evren mutlaka
  kaotik olacak. 50'den sonra uyarı sahnesi + kaotik müzik istiyor. Rozetler gök
  cisimleri olsun (Ay, Dünya, Mars, Jüpiter, Satürn...). Bütün zorluk mekanikleri
  **hemen değil**, alıştıra alıştıra açılacak — ama plan unutulmayacak, bu belge onun için.
- **12 Eyl 2026 · Emre:** otomatik bekleme süreleri (fitil vb.) **uzun** tutulacak;
  ilk taslaktaki 2–3 saniyelik süreler kısa bulundu.
