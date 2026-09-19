# Gezegen mekanik planı — "her gezegen yeni bir oyun gibi"

> 18 Eyl 2026 · Emre'nin isteği üzerine yapılan analiz. Yeni oturumda mekanik/bölüm
> işi yapılacaksa önce burayı oku. Tek seferde yapılacak bir liste değil; her madde
> ayrı adım, her adımdan sonra Emre'nin onayı.

## 1. Teşhis: oyun şu an nerede tekrar ediyor

60 bölümün hangi engelleri **ilk kez** tanıttığı (ölçüldü, `js/levels.js`):

| Gezegen | Bölüm | İlk kez görülen | Sayı |
|---|---|---|---|
| Ay | 1–15 | çift ip, balon, jet, diken, lazer, ped, gezegen kuyusu, portal, hırsız dron | **9** (hepsi 2–9 arası!) |
| Dünya | 16–30 | — | **0** |
| Mars | 31–45 | — | **0** |
| Jüpiter | 46–60 | fitilli balon (52), sürüklenen diken (53) | 2 |

Sorunlar:

1. **Bütün oyuncak kutusu ilk 9 bölümde açılıyor.** Dünya ve Mars (30 bölüm) yalnızca
   bu 9 şeyin karışımı. Oyuncu 16. bölümden sonra "yeni ne var?" sorusuna cevap alamıyor.
2. **Engellerin davranışı gezegene göre değişmiyor.** Lazer 1. bölümde nasıl yanıp sönüyorsa
   60'ta da öyle; yalnızca süreler biraz kısalıyor. Dron hep aynı hat üstünde gidip geliyor.
3. **58/60 bölüm tek ipli.** Cut the Rope'un kalbi olan "hangi ipi, hangi sırayla kesmeliyim"
   bulmacası yalnızca Bölüm 2'de var.
4. **Müzik bütün gezegenlerde aynı** (`js/audio.js` → `game` parçası). Gök rengi değişiyor
   ama kulak "başka bir yere geldim" demiyor.
5. **Zaman baskısı yok** (teslim sayacı, kendi patlayan şey) — tek istisna fitilli balon,
   onun da süresi ekranda yazmıyordu. (**Düzeltildi**, bkz. Adım 1.)

## 2. İlke: her gezegen aynı kalıpla açılır

Her görev 15 bölüm. Her gezegene **2 yeni mekanik** + **1 eski engelin yeni davranışı**
düşer. 15 bölümün iç düzeni:

| Bölüm | Görevi |
|---|---|
| 1 | **Tanışma A** — yeni mekanik tek başına, tehlikesiz, öğretici el (`teach`) ile |
| 2–3 | A'yı kolayca kullan, sonra biraz zamanlama iste |
| 4 | **Tanışma B** — ikinci yeni mekanik, yine tek başına |
| 5–6 | B'yi kullan |
| 7–9 | A + B birlikte |
| 10–12 | A/B + eski engeller (değişmiş davranışlarıyla) |
| 13–14 | "Profesyonel" bölümler: dar pencere, `par` sıkı |
| 15 | **Final** — gezegenin her şeyi, ardından rozet |

Zorluk düğmeleri (tanıtırken cömert, sonra kısılır — `evren-3-plani.md`'deki "cömert süre"
ilkesi aynen geçerli): hız, görünürlük, süre, pencere genişliği, `par`.

## 3. Gezegen gezegen öneri

Kimlik = oyuncunun ekranı görür görmez "burası başka" demesi: gök + müzik + yeni engel.

### Ay — "Öğrenme yörüngesi" (1–15)
- Mekanikler: ip, **çoklu ip**, balon, jet, diken, lazer (yavaş, düzenli yanıp sönme).
- Müzik: sakin, parlak arpej (bugünkü `menu` dokusuna yakın).
- Karar 1'de A seçildi: Ay olduğu gibi kalır (ped/kuyu/portal/dron yine Ay'da tanıtılır).
  Aşağıdaki gezegenlerde "Ay'dan taşınır" yazan yerler, o engelin o gezegende **yeni
  davranışla** öne çıkması demektir.

### Dünya — "Tutunma" (16–30) · **Emre'nin manyetik alan fikri burada**
- **YENİ A: Tutunma alanı (grapple field).** Halka şeklinde manyetik alan. İpte salınan
  kapsül alanın içine girince alanın merkezinden **kendiliğinden yeni bir ip** çıkar ve
  kapsül ona tutunur. Kesip bir sonraki alana salınarak "Tarzan gibi" ilerlenir.
  (Cut the Rope'taki otomatik ip halkasının uzay hali.)
  - Tanışma: tek alan, kes → alana düş → tutun → kes → Bex.
  - Sonra: iki alan arasında salınım zinciri; engele değmeden geçiş.
  - Profesyonel: alan kendisi yavaşça hareket eder / salınım bir lazerin karanlık vuruşuna denk getirilir.
- **YENİ B: Manyetik ped** (bugünkü ped, Ay'dan buraya taşınır) + davranış: **sabırsız ped**
  — üstünde küçük sayaç, 4 sn sonra kendisi bırakır.
- Değişen eski engel: **lazer yarım genişlikte** (şeritler) ve iki lazer aynı ritimde.
- Müzik: sıcak, orta tempo, ritim bir tık belirgin.

### Mars — "Toz fırtınası" (31–45)
- **YENİ A: Meteor.** Ekranın kenarından uyarı çizgisi (0,8 sn) → sonra meteor çizgi boyunca
  geçer. Kapsüle çarparsa kayıp. Oyuncu ya **zamanlamayı ayarlar** ya da **meteora dokunup
  parçalar**. Tanışma bölümünde tek, yavaş, önceden görünen meteor; sonra meteor yağmuru.
- **YENİ B: Hırsız dron** (Ay'dan buraya taşınır) + davranış: Mars'ta **iki dron**, biri daha hızlı.
- Değişen eski engel: **görünürlük** — toz fırtınası ekranı dalga dalga karartır; lazer
  kapalıyken görünmez, yalnızca açılmadan önceki uyarıda belirir.
- Değişen eski engel: diken artık **sürüklenir** (bugün 53'te var, buraya çekilir).
- Müzik: koyu, çatlak, kick'li (bugünkü `storm` parçasının oyun versiyonu).

### Jüpiter — "Dev'in kuşakları" (46–60)
- **YENİ A: Rüzgâr kuşağı.** Yatay şerit; içinden geçen kapsülü sağa ya da sola sürükler
  (kuşakların yönü ok animasyonuyla görünür). Jüpiter'in bantlarıyla birebir.
- **YENİ B: Teslim sayacı.** Bölüm verisine `time: 30` → ekranın üstünde büyük, okunur geri
  sayım. Sıfırda kayıp. Tanışmada 35 sn (çok cömert), finalde 22 sn.
- Değişen eski engel: **fitilli balon** (sayaçlı, 6 → 5 → 4 sn), **gezegen kuyusu** (Ay'dan taşınır).
- Değişen eski engel: **süpüren lazer** — bir uçtan dönen, saat ibresi gibi tarayan ışın.
- Müzik: ağır, derin bas, yavaş tempo.

### Satürn — "Halkalar" (61–75, yeni)
- **YENİ A: Raylı kanca.** İpin bağlı olduğu kanca bir halka/ray üstünde döner; kesme anı
  kancanın konumuna göre seçilir.
- **YENİ B: İp kemirgeni.** Küçük bir yaratık ip boyunca kapsüle doğru tırmanır; ulaşırsa
  kapsülü kaçırır. Oyuncu ondan önce keser ya da ona dokunup düşürür.
  (Cut the Rope'taki örümcek fikrinin uzay hali.)
- Değişen eski engel: diken/dron **halka yörüngesinde** döner.

### Uranüs — "Yan yatmış dünya" (76–90, yeni)
- **YENİ A: Yerçekimi düğmesi.** Dokununca yerçekimi yönü döner (aşağı ↔ yukarı ya da yana).
  Uranüs gerçekten yan yatık döner — tema birebir.
- **YENİ B: İtici kuyu.** Gezegen kuyusunun tersi: çekmez, iter.
- Değişen eski engel: portal ağzı **açılıp kapanır** (ritimli).

### Neptün — "Karanlık" (91–105, yeni)
- **YENİ A: Karanlık.** Güneşten çok uzak: ekran karanlık, yalnızca kapsülün çevresi ve
  parlayan nesneler görünür. Yıldızlar ışık kaynağı olur.
- **YENİ B: Buz bölgesi.** İçinde kapsül yavaşlar, fitil donar (sayaç durur).
- Final: bütün gezegenlerin bir özeti.

### Her gezegende değişen "eski dost" tablosu

| Engel | Ay | Dünya | Mars | Jüpiter | Satürn | Uranüs | Neptün |
|---|---|---|---|---|---|---|---|
| Lazer | yavaş ritim | yarım şerit | görünmez + hızlı | süpüren | raylı | ritmi değişen | yalnızca uyarıda görünür |
| Diken | sabit | sabit | sürüklenen | kuşakta sürüklenen | yörüngede | ters yerçekiminde | karanlıkta parlayan |
| Balon | sade | sade | — | fitilli (sayaçlı) | rüzgârda sürüklenen | ters yöne çeken | donan fitil |
| Dron | — | — | 1–2 dron | yıldız hırsızı | halkada döner | — | yalnızca gözü görünür |
| Ped | — | tutucu → sabırsız | — | — | raylı ped | — | — |

## 4. Başka oyunlardan alınabilecekler (Emre'nin listesinde olmayanlar)

- **İp kemirgeni** (Cut the Rope: örümcek) → Satürn.
- **Raylı / dönen kanca** (Cut the Rope: hareketli çiviler) → Satürn.
- **Yerçekimi düğmesi** (Cut the Rope: gravity button) → Uranüs.
- **Zıplatıcı levha** (trambolin): kapsülü sektirir, açı hesabı ister → Dünya ya da Mars'ın 10+ bölümleri.
- **Sahte yıldız**: yıldıza benzeyen mayın; dikkatli bakan oyuncuyu ödüllendirir → Mars/Neptün.
- **İki kapsül** (Cut the Rope Time Travel: iki hedef) → Neptün finali.
- **Karanlık / fener** (görünürlük) → Neptün.
- **Kısa ipucu videosu yerine hayalet çözüm**: 3 kez kaybeden oyuncuya çözümün ilk hamlesi
  soluk bir el ile gösterilir (öğretici el altyapısı hazır: `teach`). Zorluk artarken kaybı azaltır.

## 5. Uygulama sırası (her biri ayrı adım + onay)

| # | Adım | Durum |
|---|---|---|
| 1 | Fitilli balonda **okunur geri sayım** (rakam + eriyen halka, son 2 sn kırmızı) | **TAMAM** (18 Eyl 2026) |
| 2 | **Gezegen başına müzik** — `CHAPTERS`'a `music` alanı, `audio.js`'e 4 parça (Ay 104 bpm sakin · Dünya 112 bpm majör · Mars 96 bpm frig/boğuk · Jüpiter 84 bpm ağır) | **TAMAM** (18 Eyl 2026) |
| 3 | **Tutunma alanı** (`grab`: altın halka, kapsül girince merkezden ip çıkar) + Dünya 16-18 (Grapple · Relay swing · Ring ladder; eski Orbit hop · Guard post · Updraft'ın yerine) | **TAMAM** (19 Eyl 2026) |
| 4 | **Meteor** (`meteor`: uyarı çizgisi + kenar işareti + alarm sesi, dokununca parçalanır) + Mars 31-33 (Meteor lane · Incoming · Ring of fire; eski Crossfire · Gravity lane · Night shift'in yerine) | **TAMAM** (19 Eyl 2026) |
| 5 | **Teslim sayacı** (`time`: üst ortada halkalı rozet, son 5 sn kırmızı + tık) + Jüpiter 49 **Countdown** (eski Last gate'in yerine) · 50'ye 14 sn · 51'e 12 sn | **TAMAM** (19 Eyl 2026) |
| 6 | Lazer davranışları: **gizli** (`stealth`, Mars 35 Ember lock + 38 Dark beat'e uygulandı) · **süpüren** (`pivot` + `spin` ya da `swing`/`period`; Jüpiter 56 **Lighthouse** + 57 **Clockwork**, eski Belt runner / Belt thief'in yerine) | **TAMAM** (19 Eyl 2026) |
| 7 | **Rüzgâr kuşağı** (`wind`: yatay şerit, akan oklar) + Jüpiter 46 **Trade winds** · 47 **Sky current** · 48 **Gale** (eski High wire / Blind spot / Crosswind'in yerine) | **TAMAM** (19 Eyl 2026) |
| 8 | **Sabırsız ped** (`hold`: pedin köşesinde sayaç, süre dolunca kendisi bırakır) + Dünya 19 **Impatient pad** (eski Escape route'un yerine) · 22 First light, 28 Ember gate, 30 Pad ladder'ın pedleri sabırsız oldu | **TAMAM** (19 Eyl 2026) |
| 9a | **Satürn iskeleti** (gök, `saturn` müziği, geçiş sahnesi, kapanış; yapım aşamasındaki görev rozet vermez) + **raylı kanca** (`rail`: `center`+`spin` yörünge ya da `to`+`speed` ray) + 61 Ring rider · 62 Cable car · 63 Slingshot ring | **TAMAM** (19 Eyl 2026) |
| 9b | **İp kemirgeni** (`crawler`: ipin kanca ucundan kapsüle tırmanır, varırsa kaçırır; dokun ya da ipi kes → düşer) + 64 Crawler · 65 Night ferry · 66 Crawler ring | **TAMAM** (19 Eyl 2026) |
| 9c | **Yörüngede dönen diken/dron** (`center`+`r`+`orbit`, soluk yörünge izi) + 67 Rock wheel · 68 Moon thief · 69 Gears | **TAMAM** (19 Eyl 2026) |
| 9d | Satürn 70 Meteor ferry · 71 Ring gale · 72 Beacon crawler · 73 Twin wheels · 74 Ring and wheel · 75 **Ring road** (final) → Satürn 15/15, rozet açılır | **TAMAM** (19 Eyl 2026) |
| 10 | Uranüs, Neptün | |

Her yeni mekanik: `js/items.js` (kur/adım/dokun/çiz) + editör araç çubuğu + `tests/levels.test.mjs`
planı + `npm run build && npm test`.

## 6. Emre'nin vermesi gereken kararlar

**Karar 1 — VERİLDİ (18 Eyl 2026): Seçenek A.** Bölüm sırası sabit; yeni mekanikli bölümler, tekrar eden bölümlerin **yerine aynı sıraya** konur. Aşağıdaki gerekçe kayıt için duruyor.

**Karar 1 — Mevcut 60 bölüm ne olacak?** İlerleme kaydı bölüm **sırasına** bağlı
(`progress[i]`), bu yüzden bölümlerin yerini değiştirmek oyuncuların yıldızlarını karıştırır.

- **Seçenek A (önerilen): Yerinde değiştir.** Bölüm sırası aynı kalır; Dünya, Mars ve Jüpiter'in
  içinden tekrar eden 3–4'er bölüm çıkarılıp **aynı sıraya** yeni mekanikli bölüm konur.
  Kayıt bozulmaz. Ay yine çok şey tanıtır ama sonraki her gezegen en az 2 yeni şey getirir.
- **Seçenek B: Baştan dağıt.** Ay yalnızca temel 6 mekaniği öğretir; ped/kuyu/portal/dron
  sonraki gezegenlere taşınır. En temiz eğri, ama 60 bölümün sırası değişir → eski kayıtlar
  için tek seferlik bir çevirme kodu gerekir ve çok daha uzun sürer.

**Karar 2 — Yeni gezegenler (Satürn+) ne zaman?** Önce mevcut 4 gezegeni yenilemek mi,
yoksa yeni mekanikleri doğrudan Satürn'le mi başlatmak?
