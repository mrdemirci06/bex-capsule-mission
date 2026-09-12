# Ara film — Bölüm 21 ile 22 arası

> **DURUM: oyuna bağlandı** (Sürüm 1.8). Emre'nin videosu `public/cutscene-1.mp4`.
> 21'in kapanışında "Next chapter"a basınca tam ekran oynuyor, sağ üstte Skip var,
> bir kez izlenince bir daha çıkmıyor (`progress.cut0`).
> Video gelen hali: **10,04 sn · 416×752 · sesli · 2,15 MB**.
> **Tek eksik: çözünürlük.** 416×752, 1080 genişlikteki telefonda 2,6 kat büyütülüyor
> ve yumuşak görünüyor. Aynı projeden **1080×1920** dışa aktarılırsa netleşir.
> (Aşağıdaki plan, yeni sürüm çekilecekse diye duruyor.)

21'i bitirince oyuncu şu an **"MISSION COMPLETE / YOU BROUGHT BEX HOME"** ekranını görüyor,
"Next chapter" düğmesine basınca kızıl evrene (Bölüm 22) geçiyor. Ara film tam bu iki an
arasına giriyor: **düğmeye bastıktan sonra**, Bölüm 22 açılmadan önce.

Hikâyede zaten yazılı olan bağlantı bu (`js/levels.js`, evren 1 kapanış metni):

> "Her kapsül teslim edildi. BEX'in çekirdeği doldu ve sonunda evine uçuyor.
> Ama arkasında bıraktığı ışık karanlıkta bir yarık açıyor ve öbür taraftan
> zayıf bir sinyal cevap veriyor."

Ara filmin görevi bu üç cümleyi göstermek.

---

## Teknik ölçüler (bunlara uy)

| | |
|---|---|
| Çözünürlük | **1080×1920** (dikey, oyunun oranı) |
| Süre | **12–18 saniye** — daha uzunu atlanır |
| Kare hızı | 30 fps yeter |
| Format | **MP4 (H.264) + AAC** ya da sessizse sadece video |
| Hedef dosya boyutu | **4 MB altı.** Uygulama şu an 8,6 MB; 4 MB'lık video %50 büyütür, hâlâ sorunsuz |
| Ses | İstersen koy, ama **sessiz de çalışmalı** — telefonu kısık olan oyuncu bir şey kaçırmasın |

> Videoyu bana ver, oyuna ben bağlarım: 21'in kapanışından sonra tam ekran oynar,
> **sağ üstte "Skip" düğmesi** olur ve bir kez izlendikten sonra bir daha çıkmaz
> (tekrar oynayanlar için). Kaydı `public/` içine koyup `<video>` ile oynatacağım.

---

## Sahne planı (12 sahne, ~15 saniye)

Süreler yaklaşık; kendi ritmine göre oynat.

| # | Süre | Ne görünüyor | Malzeme |
|---|---|---|---|
| 1 | 0.0–1.5 | Lacivert gök. BEX aşağıda, göğsündeki kapsül parlıyor. Kamera yavaş yakınlaşıyor. | `sky-1-home-orbit.png`, `bex.png`, `capsule.png` |
| 2 | 1.5–2.5 | Kapsül BEX'in çekirdeğine çekilip kayboluyor; gövdesi baştan aşağı aydınlanıyor | `bex.png` + parlama efekti |
| 3 | 2.5–3.5 | BEX'in gözleri kırmızıdan **altın sarısına** dönüyor, tepesindeki kubbe doluyor | `bex.png` |
| 4 | 3.5–5.0 | Altından bir ışık halkası; BEX yerden kalkıyor, aşağıda toz/kıvılcım | `bex.png`, `star.png` (küçültüp kıvılcım olarak) |
| 5 | 5.0–6.5 | BEX yukarı süzülüyor, küçülerek gökte bir noktaya dönüşüyor | `bex.png`, `sky-1-home-orbit.png` |
| 6 | 6.5–7.5 | Boş gök. Sessizlik. BEX'in geçtiği yerde ince bir ışık izi kalmış | `sky-1-home-orbit.png` |
| 7 | 7.5–9.0 | O iz **dikey bir yarığa** dönüşüyor; kenarları turkuazdan pembeye titreşiyor | ince beyaz dikdörtgen + parlama |
| 8 | 9.0–10.5 | Yarık açılıyor, arasından **kızıl bir ışık** sızıyor | `sky-2-ember-reach.png` yarığın içinde maskeli |
| 9 | 10.5–11.5 | Yarıktan bir **portal halkası** beliriyor, yavaş dönüyor | `portal.png` |
| 10 | 11.5–12.5 | Portalın içinden zayıf bir sinyal: üç kısa parlama (nokta–nokta–nokta) | `star.png` çok küçük, parlama |
| 11 | 12.5–14.0 | Kamera yarığa doğru dalıyor, ekran kızıl ışıkla doluyor | `sky-2-ember-reach.png` |
| 12 | 14.0–15.0 | Kızıl gökte **CHAPTER TWO · EMBER REACH** yazısı belirip soluyor | `logo-bex.png` (istersen) |

**Ekranda yazı gerekmiyor** — istersen 6. ve 11. sahne arasına iki kısa satır koyabilirsin:

```
A door opens in the dark.
Something answers.
```

---

## Elindeki malzeme (`docs/anim-kit/`)

| Dosya | Ölçü | Not |
|---|---|---|
| `sky-1-home-orbit.png` | 1080×1920 | 1. evrenin göğü — oyundaki renklerin **birebir aynısı** |
| `sky-2-ember-reach.png` | 1080×1920 | 2. evrenin kızıl göğü |
| `bex.png` | ~430×430 | Saydam zeminli robot |
| `capsule.png` | ~320×320 | Saydam zeminli kapsül |
| `star.png` | ~265×265 | Altın yıldız — küçültüp kıvılcım/parçacık olarak da kullanılır |
| `portal.png` | ~320×320 | Portal halkası |
| `planet.png` | ~565×565 | Mini gezegen (istersen 5. sahnede arka planda) |
| `balloon.png`, `spike.png` | | Yedek; bu senaryoda gerekmiyor |
| `logo-bex.png` | ~990×460 | Saydam zeminli BEX logosu |

Hepsi **PNG + saydam zemin**. Video programında doğrudan katman olarak sürükleyip bırak.

> Robotun etrafındaki yumuşak parlama kesilirken kayboldu. Video programında
> **dış parlama (outer glow)** efekti ekle — turkuaz, %40 opaklık — oyundaki
> görünümü geri gelir.

---

## Renkler (oyundan)

| Ne | Kod |
|---|---|
| Turkuaz (ip, vurgu) | `#39e6ff` |
| Mor | `#8a7cff` |
| Pembe | `#ff4fa3` |
| Altın (yıldız, enerji) | `#ffd54a` |
| Lacivert gök — üst/alt | `#1a0f3d` → `#0b1030` |
| Kızıl gök — üst/alt | `#3d0f28` → `#140720` |

Yazı tipi: **Baloo 2** (kalın başlıklar) ve **Fredoka** (alt satırlar) — ikisi de
`css/fonts/` klasöründe, ücretsiz. Video programına yükleyebilirsin.

---

## Üç tavsiye

1. **Kısa tut.** 15 saniye çok. 12 saniye daha iyi. Oyuncu bunu bir kez izleyecek,
   ikinci kez atlamak isteyecek.
2. **Sessiz de anlaşılsın.** Ses güzel ama hikâye yalnızca görüntüyle de okunmalı.
3. **Sonu, Bölüm 22'nin açılışına bağla.** Son karen kızıl gök olsun; oyun tam o
   renkle açılacak, geçiş dikişsiz görünür.

---

## Malzemeyi yenilemek

```
npm run build          # önce oyunu derle
node tools/animkit.mjs # nesne kesitlerini yeniden üretir
python tools/cutout.py # zeminlerini saydam yapar
node tools/logoshot.mjs # logoyu yeniden üretir
```
