# BEX — Profesyonel cila planı

> 14 Ara 2026 · Kodun tamamı, 75 bölüm, ekranlar ve önceki planlar (`docs/gezegen-mekanik-plani.md`,
> `docs/evren-3-plani.md`, `docs/tasarim-dokumani.md`) incelenerek yazıldı. Bu dosyayı yazarken hiçbir koda dokunulmadı.
> Her aşama ayrı yapılır: `npm run build` + `npm test` → 3-4 maddelik özet → Emre oyunda dener → "devam".

**Kısa sözlük**
- **Juice (oyun hissi):** Her dokunuşa verilen küçük görsel/ses/titreşim cevapları. Oyunu "canlı" hissettiren şey.
- **Easing (yumuşatma eğrisi):** Bir animasyonun hızlanıp yavaşlama biçimi. Örneğin "pop" eğrisi hedefi biraz aşıp geri oturur.
- **Token:** Renk ve süre gibi değerlere tek bir yerde ad vermek (`--gold`, `--t-fast`). Bir yerden değiştirince her yer değişir.
- **Hit-stop:** Vuruş anında oyunun 30-50 milisaniye donması. Kesimi "tok" hissettirir.
- **Squash & stretch:** Çarpınca yassılıp sonra uzayarak eski hâline dönmek (lastik top hissi).
- **Par:** Bölümün en az kaç hamleyle çözülebildiği. Kusursuz rozeti için par'ı aşmamak gerekiyor.
- **Dispose:** 3B nesneyi ekran kartının belleğinden silmek. Yapılmazsa bellek dolar, telefon yavaşlar.

---

## 1. Şu anki durum (özet)

Oyun sağlam bir temele sahip:
- 75 bölüm, beş gezegen görevi (her görev 15 bölüm).
- 15 farklı mekanik: ip, balon, jet, diken, lazer, ped, gezegen kuyusu, portal, hırsız dron, tutunma halkası, meteor, rüzgâr, sayaç, raylı kanca, kemirgen.
- Her gezegenin kendi gökyüzü ve sentez müziği var. 23 ayrı ses efekti var.
- Bex'in üç ruh hâli var: bekliyor, mutlu, üzgün. Tehlike yaklaşınca gözleri kırmızı yanıyor.
- Diğer özellikler: rozet ekranı, günlük bölüm, seviye editörü, yavaşlatma ve kapanış sahneleri.
- Efekt altyapısı hazır. Sabit boyutlu bir parçacık havuzu kullanılıyor (120 parçacık, yeni nesne üretmiyor). Kesimde kıvılcım, kazanınca konfeti, kayıpta sarsıntı ve kırmızı flaş var.

### En zayıf 5 nokta

1. **Bölümler birbirine benziyor.**
   - 75 bölümün 72'si **tek ipli**. Türün özü olan "hangi ipi hangi sırayla keseyim" bulmacası yalnızca 2., 5. ve 32. bölümde var.
   - Bölümlerin çoğu aynı kalıpta: "doğru anı bekle, bir kez kes".
   - Bazı kurgular neredeyse aynen tekrarlanıyor:
     - "Balonla çık, jetle yönlendir, Bex'in üstünde patlat" 5 kez: 11 · 34 · 40 · 51 · 59.
     - "Ped + portal + lazerin karanlık anı" 4 kez: 24 · 28 · 36 · 41.
     - "Gezegen + kaya" 2 kez: 13 · 27.
     - "Ped + dron" 2 kez: 10 · 25.
2. **3 yıldız ayrı bir hedef değil.**
   - Yıldızlar neredeyse hep çözüm yolunun üstünde. Bölümü çözen 3 yıldızı da çoğunlukla alıyor, ya da hepsi tek bir dar zamanlamaya bağlı (Bölüm 2'de böyleydi, düzeltildi).
   - "Zor ama mümkün 3. yıldız" duygusu yok.
   - Zorluk eğrisi düzensiz: Ay 9 bölümde 9 mekanik tanıtıyor, 20 ve 21 (par 5) erken bir zorluk sıçraması.
3. **Oyun hissinde boşluklar var.**
   - Bex yıldız toplanmasına, kıl payı kurtuluşa ve kapsülün yaklaşmasına tepki vermiyor.
   - Kesimin "tokluğu" yok: ne an donması ne ses inceliği.
   - Kazanma kartındaki yıldızlar görsel olarak tek tek geliyor ama sesleri yok.
   - Bölümler arası geçiş yok, sahne birden değişiyor.
4. **Oyuncuyu geri getiren sistem yok.**
   - Par ekranda yazmıyor, oyuncu Kusursuz rozetini nasıl alacağını bilemiyor.
   - Yıldızlar hiçbir şey açmıyor.
   - Günlük seri sayacı yok. Kayıt altyapısı hazır ama hiç yapılmadı.
   - Gizli içerik yok.
5. **Teknik pürüzler.**
   - **Bellek sızıntısı:** Her yeniden başlatmada nesnelerin 3B şekilleri, malzemeleri ve parlama dokuları yeniden üretiliyor, eskileri silinmiyor. `makeHaloTexture()` her çağrıda yeni bir doku yapıyor (yalnızca `items.js`'te 14 yer). Kesilip solan iplerin malzemesi de silinmiyor.
   - **Kendi hatam:** Bölüm 3,8 saniyeden kısa sürede bitince ortadaki ipucu yazısı kazanma kartının üstünde kalıyor.

---

## 2. Görsel stil kararları

Mevcut kimlik korunuyor (koyu lacivert uzay + turkuaz / mor / pembe / altın). Yeni renk ya da yazı tipi eklenmiyor. Yalnızca dağınık değerler tek yerde toplanıyor.

### Renk paleti (CSS token olarak `:root`'ta)
| Token | Renk | Nerede |
|---|---|---|
| `--bg-deep` / `--bg-top` | #0b1030 / #1a0f3d | arka plan, paneller |
| `--cyan` | #39e6ff | ip, ana vurgu, ipucu kenarı, seçili |
| `--violet` | #8a7cff | kanca, ikincil vurgu, geçişler |
| `--pink` | #ff4fa3 | kapsül çekirdeği, Bex'in mutluluğu |
| `--gold` | #ffd54a (+ #ff9f1c gölge) | yıldız, ödül, rozet, "Kusursuz" |
| `--danger` | #ff3b3b / #ff6b6b | diken, lazer, kayıp kartı |
| `--ink` | #dff6ff | gövde yazısı |

Kural: **Altın yalnızca ödül içindir.** Ekranda altın gören oyuncu "bir şey kazandım" demeli.

### Yazı tipi
- **Baloo 2** (kalın, 700-800): başlıklar, ipucu, büyük sayılar.
- **Fredoka** (600): düğmeler ve küçük yazılar.
- En küçük yazı 12 px, gövde 14-16 px, kart başlığı 28 px ve üstü. İkisi de zaten projede var, dışarıdan bir şey gelmiyor.

### Animasyon süreleri ve eğrileri (token)
| Token | Süre | Kullanım |
|---|---|---|
| `--t-micro` | 120 ms | düğmeye basma, küçük renk değişimi |
| `--t-fast` | 250 ms | ipucu ve bildirim çıkışı, simge değişimi |
| `--t-base` | 450 ms | kart ve ekran girişi, yıldız düşüşü |
| `--t-slow` | 900 ms | rozet ve büyük kutlama |

| Eğri | Değer | Kullanım |
|---|---|---|
| `--ease-pop` | `cubic-bezier(.2,1.5,.4,1)` | ödül, kart, yıldız (hedefi biraz aşıp oturur) |
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | ekrana giren her şey |
| `--ease-in` | `cubic-bezier(.4,0,1,1)` | ekrandan çıkan her şey (çıkış girişten kısa: ~%70) |
| `ease-in-out` | — | sürekli dönen nabızlar |

Kurallar:
- Yalnızca `transform` ve `opacity` canlandırılır. Bu ikisi telefonda en ucuz olanlar.
- Bulanıklık (`backdrop-filter`) en fazla 8 px, aynı anda en fazla iki katmanda.

---

## 3. "Juice" listesi — hangi an, hangi efekt

Hepsi kodla çiziliyor, dışarıdan dosya gelmiyor.
- Parçacıklar mevcut 120'lik havuzdan geliyor, yeni ışık kaynağı eklenmiyor.
- Titreşimler kısa tutuluyor (en fazla 40 ms, kutlama hariç).
- "Var" yazanlar zaten oyunda olanlar. Yalnızca "YENİ" yazanlar eklenecek.

| An | Efekt | Durum |
|---|---|---|
| İpi kesmek | kıvılcım + beyaz flaş + ses | var |
| İpi kesmek | **35 ms hit-stop** + kesilen iki ucun kısa titreşimi + 10 ms titreşim. Hızlı ardışık kesimlerde ses perdesi yükselir | YENİ |
| Kaydırma izi | iz kesim anında bir kare parlar, sonra incelir | YENİ |
| Yıldız toplamak | parıltı, halka, patlama, artan ton | var (yeni yapıldı) |
| Yıldız toplamak | toplanan yıldızdan HUD'daki boş yıldıza **uçan küçük ışık**. HUD yıldızı o ışık varınca dolar | YENİ |
| Yıldız toplamak | **Bex başını yıldıza çevirir, gözleri bir an parlar**, kısa "bip" | YENİ |
| Kapsül Bex'e yaklaşırken | Bex **kollarını açar** (beklenti), gözleri kapsülü izler | YENİ |
| Kıl payı kurtuluş (dikene veya lazere çok yakın geçiş) | yanında küçük **"CLOSE!"** yazısı + çok kısa yavaşlama. Bex'in gözleri şaşkın | YENİ |
| Teslim | Bex zıplar + konfeti + kısa zoom | var |
| Teslim | kapsül oturunca **squash & stretch** + 0,25 sn yavaşlama ("son vuruş") | YENİ |
| Kazanma kartı | yıldızlar tek tek düşerken **her biri kendi "ding" sesiyle** çalar (artan ton). 3 yıldızda ek altın patlama | YENİ (ses) |
| Kayıp | sarsıntı + kırmızı flaş + kart titrer | var |
| Kayıp (uzaya kaçış) | Bex'in gözleri kapsülü ekran dışına kadar izler, sonra üzgün yüz | YENİ |
| Balon patlaması | damlacıklar + ses | var. YENİ: balon patlamadan önce 80 ms şişer |
| Dron sersemletme | ses var. YENİ: başının üstünde dönen 3 küçük yıldız (sersemleme süresince) |  |
| Meteor parçalama | ses var. YENİ: mikro sarsıntı + turuncu kıvılcım |  |
| Ped bırakma | YENİ: halka dalgası dışa açılır |  |
| Düğmeler | basınca küçülme + ses var. YENİ: 8 ms titreşim, açılışta tutarlı giriş animasyonu |  |
| Bölümden bölüme | YENİ: **daire geçişi** (ekran Bex'in üstünde kararıp sıradaki bölümde açılır), 350 ms |  |
| Bex'e dokunmak | YENİ: Bex el sallar ya da bip yapar (oynanışı etkilemez, küçük bir sürpriz) |  |

Performans kuralları:
- Hit-stop ve yavaşlamalar **fizik adımını durdurur, değiştirmez**. Yörüngeler aynı kalır, testler etkilenmez.
- Kalite otomatiği düşük moda geçerse "CLOSE!" yavaşlaması, yıldız uçuşu ve ip titreşimi kapanır.

---

## 4. Bölüm bölüm tablo

Kayıtlar bölüm **sırasına** bağlı (`progress[i]`). Bu yüzden önceki kararla aynı yolu izliyorum (Karar A): **sıra sabit kalır, tekrar eden bölüm aynı sıraya yenisiyle değiştirilir.** O bölümde kazanılmış yıldızlar korunur.

- **Ay (1-15) değişmiyor.** Bedava bölüm ve öğretici, testçilerin de en çok oynadığı kısım.
- **Kalın satırlar** değişecek bölümler (10 bölüm).
- Zorluk ölçeği: 1 = öğretici, 3 = düşünmek gerekiyor, 5 = usta işi.
- Hedef eğri: her görevin başı bir önceki görevin ortası kadar zor. Her zor bölümden sonra bir nefes bölümü geliyor.

| # | Ana fikir | Yeni / şaşırtıcı öğe | Zorluk |
|---|---|---|---|
| 1 | First delivery — tek kesim | öğretici el | 1 |
| 2 | Two ropes — sıra + bekle | ilk ip sırası (kolaylaştırıldı) | 1 |
| 3 | Lift off — balon | balon | 1 |
| 4 | Jet stream — jet | jet | 1 |
| 5 | Danger zone — diken + lazer | tehlike, iki ip | 2 |
| 6 | Magnet lock — ped | ped | 2 |
| 7 | Gravity well — kuyu | eğri düşüş | 2 |
| 8 | Wormhole — portal | hız korunur | 2 |
| 9 | Thief drone — dron | dokunup sersemletme | 2 |
| 10 | Grand tour — ped + dron + portal | ilk üçlü birleşim | 3 |
| 11 | Sky ferry — balon + jet | iki dokunuşu sıralamak | 2 |
| 12 | Cross draft — jetle pede | fırlatıp yakalamak | 3 |
| 13 | Slingshot — kuyu + kaya | kuyuyu sapan gibi kullanmak | 3 |
| 14 | Blink gate — portal + lazer | portal ritme taşıyor | 3 |
| 15 | Homecoming — Ay finali | rozet + kapanış | 3 |
| 16 | Grapple — tutunma halkası | yeni mekanik | 2 |
| 17 | Relay swing — iki halka | salınım zinciri | 2 |
| 18 | Ring ladder — üç halka + kaya | Tarzan gibi geçiş | 3 |
| 19 | Impatient pad — sabırsız ped | ped kendi bırakıyor | 3 |
| 20 | Double beat — büyük birleşim | iki ışın, bir ritim | 4 |
| 21 | Step down — pedden pede | uzun zincir (nefes ver: par 5 → 4 olabilir, ölçülecek) | 4 |
| 22 | First light — sabırsız ped + ışınlar | sayaç baskısı | 3 |
| 23 | Sky gate — balon + portal | çift yönlü kapı | 3 |
| 24 | Twin gates — iki portal + ışın | iki kapıdan geçiş | 3 |
| **25** | **Cut order** (eski: Thief's alley, 10'un tekrarı) | **3 ipli kapsül, tehlike yok: yalnız doğru kesme sırası 3 yıldız verir.** İlk saf sıra bulmacası | 3 |
| 26 | Slow burn — balon + ışın + kayalar | yükselirken ışından geçmek | 3 |
| **27** | **Bounce** (eski: Long way down, 13'ün tekrarı) | **YENİ: trambolin** — kapsülü açısıyla sektirir. Tek başına tanışma | 2 |
| **28** | **Bank shot** (eski: Ember gate, 24'ün tekrarı) | **trambolin + 2 ip: hangi ip önce kesilirse sekme açısı o olur** | 3 |
| 29 | Dead drop — portal + kayalar + dron | kapı şeridi değiştiriyor | 3 |
| 30 | Pad ladder — Dünya finali | iki sayaçlı ped | 4 |
| 31 | Meteor lane — meteor | yeni mekanik | 2 |
| 32 | Incoming — meteor + 2 ip | salınımı meteor süpürüyor | 3 |
| 33 | Ring of fire — halka + meteor | halka meteor şeridinden geçiriyor | 3 |
| **34** | **Three-way** (eski: Storm climb, 11'in tekrarı) | **3 ip + meteor: meteorun yolundaki ipi önce kes, kalan ikisi kapsülü dengeler** | 3 |
| 35 | Dust lock — gizli lazer | ışın yalnız parlarken görünür | 3 |
| **36** | **Star key** (eski: Relay, 24'ün tekrarı) | **YENİ: yıldız anahtar** — ilk yıldız toplanınca bir lazer kapısı söner. Yıldız artık yol açıyor | 3 |
| 37 | Red run — jet + ped + dron | dron Bex'in altında devriye | 4 |
| 38 | Dark beat — 3 gizli ışın | ritmi ezberlemek | 4 |
| 39 | Deep well — kuyu + dron | kuyu dronun yanından geçiriyor | 3 |
| **40** | **Moving target** (eski: Ferry line, 11'in tekrarı) | **SÜRPRİZ: Bex rayda gidip geliyor** — hedef hareketli, kesim anı Bex'e göre | 3 |
| **41** | **Meteor bounce** (eski: Gate keeper, 28'in tekrarı) | trambolin + meteor: sekme yolunu meteor kesiyor | 4 |
| 42 | Rock garden — portal + 4 kaya + dron | iki kez kaya geçişi | 4 |
| 43 | Gauntlet — ışın + iki kaya sırası + dron | dar koridor | 4 |
| 44 | Split second — balon + dron | yıldız balon veriyor | 4 |
| 45 | Storm chain — üç portal | tek kesim, üç kapı (nefes + şov) | 3 |
| 46 | Trade winds — rüzgâr | yeni mekanik | 2 |
| 47 | Sky current — balon + iki rüzgâr | sakin boşlukta patlatmak | 3 |
| 48 | Gale — rüzgâr + halka | rüzgârla halkaya | 3 |
| 49 | Countdown — teslim sayacı | yeni mekanik | 3 |
| 50 | Gate thief — sayaç + dron + ışınlar | dronu dokunarak sersemletmek | 4 |
| **51** | **Walking Bex** (eski: Wrong way up, 4. balon+jet) | **hareketli Bex + rüzgâr: rüzgâr kapsülü Bex'in rayına taşıyor** | 4 |
| 52 | Short fuse — fitilli balon | fitil zamanı belirliyor | 3 |
| 53 | Debris drift — sürüklenen kaya | boşluğu beklemek | 3 |
| 54 | Crossfire — fitil + kaya + dron | üç baskı birden | 4 |
| 55 | Storm's eye — hepsi | gezegen eve getiriyor | 4 |
| 56 | Lighthouse — süpüren lazer | yeni davranış | 3 |
| 57 | Clockwork — ped + silecek + sayaç | sayaç + süpürme | 4 |
| **58** | **Burn line** (eski: Deep pull, 7'nin tekrarı) | **YENİ davranış: süpüren ışın İPİ yakar.** 3 ipli kapsül, ışın ipleri birer birer keser, oyuncu sırayı ona göre kurar | 4 |
| **59** | **Fool's gold** (eski: Updraft, 5. balon+jet) | **YENİ: sahte yıldız** — yıldıza benzeyen mayın (hafif titrer, rengi bir ton soğuk). Dikkatli bakan kazanır | 4 |
| 60 | Eye of the giant — Jüpiter finali | sersemlet + kapı + ışın | 5 |
| 61 | Ring rider — raylı kanca | yeni mekanik | 3 |
| 62 | Cable car — teleferik | kabin boşluğa gelince kes | 3 |
| 63 | Slingshot ring — yörünge + halka | fırlatma | 4 |
| 64 | Crawler — kemirgen | yeni mekanik | 3 |
| 65 | Night ferry — teleferik + kemirgen | kemirgen kabinden hızlı | 4 |
| 66 | Crawler ring — iki kemirgen | iki dokunuş | 4 |
| 67 | Rock wheel — dönen kayalar + meteor | bekleme bölümü canlı | 4 |
| 68 | Moon thief — yörüngede dron | dron halkada dönüyor | 4 |
| 69 | Gears — iki çark | çarklar hizalanınca | 4 |
| 70 | Meteor ferry — teleferik + 2 meteor | iki parçalama + kesim | 4 |
| 71 | Ring gale — yörünge + rüzgâr + kemirgen | rüzgâr erken bırakmayı istiyor | 5 |
| 72 | Beacon crawler — süpürme + 3 kemirgen | bekledikçe kemirgen geliyor | 5 |
| 73 | Twin wheels — 4 dönen kaya | iki çark birden | 5 |
| 74 | Ring and wheel — halka + çark | halka çarktan geçiriyor | 4 (nefes) |
| 75 | Ring road — Satürn finali | Satürn özeti | 5 |

**3 yıldız kuralı (yeni bölümlerde ve görev sonlarında):**
- Bölümü geçmek kolay kalacak.
- **3. yıldız çözüm yolunun hemen dışında** duracak: ya başka bir kesim sırası ister ya da daha dar bir zamanlama. Böylece 3 yıldız "zor ama mümkün" ayrı bir hedef olur.
- Her bölümün iki yolu da `tools/probe.mjs` ile ölçülecek. Test planı 3 yıldızlı yolu doğrulayacak.

Yeni mekaniklerin hepsi kodla çiziliyor. Her biri `js/items.js`'e eklenip editörün araç çubuğuna da konacak, her yeni bölüme test planı yazılacak:
- trambolin (`bounce`)
- yıldız anahtar (`key` alanı)
- hareketli Bex (`goal` rayı)
- ipi yakan ışın (`burns`)
- sahte yıldız (`decoy`)

---

## 5. Oyuncuyu bağlayan sistemler

Kayıtları bozmamak için hepsi **yeni kayıt anahtarı** kullanıyor. Eski anahtarlara (`progress[i]`, `done`, `flaw`, `dly`, `gate`, satın alma anahtarları) dokunulmuyor.

1. **Par ekranda + Kusursuz sayacı.**
   - Ne: HUD'da "Moves 1 / 2" yazar, par aşılınca sayı sönükleşir. Bölüm listesinde kusursuz bölümlerin köşesinde ✦ işareti olur, menüde "Flawless 12/75" yazar.
   - Neden işe yarar: Kusursuz rozeti zaten var ama nasıl kazanıldığı görünmüyor. Görünür hedef, bitmiş bölümleri yeniden oynatır. Sıfır yeni bölüm gerektiren en ucuz "tekrar oynatma" aracı bu.
2. **Günlük seri (streak).**
   - Ne: Günlük bölümü üst üste kaç gün bitirdiğini gösteren alev sayacı (menüde). 3, 7 ve 30 günde küçük ödül.
   - Neden işe yarar: Her gün oyunu açmak için bir sebep. Günlük bölüm zaten sonsuz içerik, kayıt altyapısı da hazır (`dly` + tarih).
3. **Kozmik parçalar (gizli toplanabilir).**
   - Ne: Her görevde 3 bölümde (toplam 15) yolun dışında, soluk parlayan bir parça. Almak için bölümü **başka bir yoldan** çözmek gerekiyor. Yıldız sayısını etkilemiyor, testler bozulmuyor. Bölüm listesinde o bölümde "?" işareti görünür.
   - Neden işe yarar: Keşif duygusu, oyuncuya "bu bölümde başka bir şey var" dedirtiyor. Arkadaşına anlatılacak türden bir sır.
4. **Hangar — Bex'in açılan aksesuarları.**
   - Ne: Yıldız eşiklerinde (30 / 75 / 120 / 180 / 225) ve parçalarla açılan, kodla çizilen süsler: anten şekli, palet rengi, kapsül izinin rengi, ekran gözü deseni.
   - Neden işe yarar: Yıldızlar bugün hiçbir şey açmıyor. Topladığın şeyin karşılığını Bex'in üstünde görmek güçlü bir sebep. Satın alma değil, yalnızca oynayarak kazanılıyor.
   - ⚠ Bu yeni bir ekran ve yeni bir kayıt alanı, yani büyük bir yapı değişikliği. O aşamaya gelince ayrıca onayını isteyeceğim.
5. **Hayalet ipucu — YAPILMAYACAK** (14 Ara 2026, Emre'nin kararı). Gerekçe: bölümlerin çoğu tek ipli, ilk hamle zaten belli; oyuncu ne zaman keseceğini bilemiyor ve el bunu gösteremez. Alternatif (çözüm yolunu soluk çizgiyle göstermek) de istenmedi. Aşağıdaki eski metin kayıt için duruyor.
   ~~**Hayalet ipucu.**~~
   - Ne: Aynı bölümü 3 kez kaybeden oyuncuya çözümün **ilk hamlesi** soluk bir el ile gösterilir. Öğretici el altyapısı (`teach`) hazır.
   - Neden işe yarar: Zorluk arttıkça oyunu bıraktıran şey takılmak. İpucu ilk hamleyi verir, ama yıldızların nasıl alınacağını söylemez.
6. **Bölüm içi küçük sürprizler.**
   - Ne: Bex'e dokununca el sallaması, görev finallerinde arkadan geçen kuyruklu yıldız, 100. teslimde Bex'in özel dansı.
   - Neden işe yarar: Ucuz, beklenmedik anlar oyuna "elle yapılmış" hissi verir.

---

## 6. Uygulama sırası

Her aşama küçük tutuldu. Her aşamadan sonra `npm run build` + `npm test`, ardından özet ve "devam" onayı. Satın alma ve kilit sistemine dokunulmuyor.

| Aşama | İş | Neden bu sırada |
|---|---|---|
| **0** | **Temizlik:** ipucu kart açılınca kapanır · doku önbelleği (tek parlama dokusu) · bölüm değişince nesnelerin şekil/malzemesi silinir · kesik ip malzemesi silinir | görünmez ama 60 FPS ve uzun oturum için temel. Kendi hatamı önce kapatıyorum |
| **1** | **Stil temeli:** CSS tokenları (renk/süre/eğri) · düğmelerin basma hâli ve titreşimi · ekran giriş/çıkışları aynı eğriyle · bölüm listesinde kartlar sırayla gelir | sonraki her şey bu ortak dille yazılır |
| **2** | **Juice I — dokunuş anları:** kesimde hit-stop + uç titreşimi + perde · yıldızdan HUD'a uçan ışık · kart yıldızlarının "ding" sayımı · teslimde squash & stretch + son vuruş yavaşlaması | oyuncunun her saniye hissettiği şey |
| **3** | **Juice II — Bex:** beklenti kolları · yıldıza bakış · "CLOSE!" kıl payı · uzaya kaçan kapsülü izleme · Bex'e dokununca el sallama · dron sersemleme yıldızları · balon şişme · meteor kıvılcımı · ped dalgası | karakter bağı |
| **4** | **Bölüm geçişi:** daire geçişi (bölüm → bölüm, menü → oyun) | akış hissi |
| **5** | **Par ekranda + Kusursuz sayacı** (hayalet ipucu 14 Ara'da Emre'nin kararıyla çıkarıldı — bkz. §5.5) | bağlayıcı sistemlerin en ucuzu |
| **6** | **Günlük seri** | geri gelme sebebi |
| **E1** | **İpucu daha kısa** (Emre, 14 Ara): ortadaki ipucu 3,8 sn fazla bekliyor → ~2-2,5 sn + ilk dokunuşta/kesimde hemen söner | oyuncuyu rahatsız etmesin |
| **E2** | **Görev kategorileri görünümü** (Emre, 14 Ara): Ay/Dünya/Mars… görevleri ayrı kategoriler gibi görünsün, her birine kendi rengi/stili. Başlamadan sor: menüde gezegen kartlı görev ekranı mı, bölüm listesinde görev bölümleri mi | görevlerin kimliği belli olsun |
| **7** | **Trambolin** mekaniği + 27 Bounce + 28 Bank shot | ilk yeni mekanik, Dünya'ya |
| **8** | **İp sırası bölümleri:** 25 Cut order + 34 Three-way | türün özü |
| **9** | **Yıldız anahtar** + 36 Star key · **hareketli Bex** + 40 Moving target + 51 Walking Bex | sürpriz anlar |
| **10** | **İpi yakan ışın** + 58 Burn line · **sahte yıldız** + 59 Fool's gold · 41 Meteor bounce | geç oyun çeşitliliği |
| **11** | **Zorluk eğrisi geçişi:** her görevde pencereler `probe.mjs` ile ölçülür, 3. yıldızlar "zor ama mümkün"e ayarlanır (20-21 sıçraması dahil) | yeni bölümler girdikten sonra bütüne bakılır |
| **12** | **Kozmik parçalar** (15 bölüme) | keşif |
| **13** | **Hangar** (ayrıca onay alınacak) | parçalar ve yıldızlar burada anlam kazanır |

Her yeni bölüm `tests/levels.test.mjs`'e çözüm planıyla girer, **plan olmadan bölüm eklenmiş sayılmaz**. Yeni mekaniklerin her biri için de en az bir "yanlış hamle kaybettirir" ölçümü yapılır.

---

## 7. Senin vermen gereken kararlar
1. **Değişecek 10 bölüm listesi uygun mu?** (25, 27, 28, 34, 36, 40, 41, 51, 58, 59) O bölümlerde kazanılmış yıldızlar kalır, ama bölümün içeriği değişir.
2. **Ay'a (1-15) dokunmamak doğru mu?** Ben öyle öneriyorum.
3. **Hangar** fikri hoşuna gidiyor mu? (Aşama 13'te ayrıca soracağım, şimdilik yön için.)
