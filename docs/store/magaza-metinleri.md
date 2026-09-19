# Play Store metinleri — BEX: Capsule Mission (kopyala-yapıştır)

Oyun içi dil İngilizce olduğu için mağaza kaydının **varsayılan dili İngilizce**.
Türkçe'yi sonradan ek dil olarak ekleyebilirsin; Türkçe karşılıkları da aşağıda.

> **Son güncelleme: 20 Eylül 2026** — oyun 75 bölüm, beş gezegen görevi, rozet ekranı.
> Bölüm sayısı değişirse bu dosyadaki sayıları ve ekran görüntülerini birlikte tazele.

---

## Uygulama adı (en fazla 30 karakter)

```
BEX: Capsule Mission
```
20 karakter. ✔

Alınmışsa sırayla dene:

```
BEX — Capsule Mission
BEX: Rope & Capsule
BEX Capsule Run
```

> Telefonun ana ekranında simgenin altında yalnızca **BEX** yazar
> (`android/app/src/main/res/values/strings.xml` → `app_name`). Mağaza kaydındaki
> uzun ad bundan bağımsız; ikisinin farklı olması normal.

---

## Kısa açıklama (en fazla 80 karakter)

```
Cut the ropes, dodge the beams, bring the energy capsule home to Bex.
```
70 karakter. ✔

**Türkçe karşılığı:**
```
İpleri kes, ışınlardan kaç, enerji kapsülünü Bex'e ulaştır.
```

---

## Tam açıklama (en fazla 4.000 karakter)

```
Bex is out of power. The only thing that can bring him home is an energy capsule
dangling from a rope somewhere above him — and the only tool you have is your finger.

Swipe to cut the rope and let physics do the rest. Sounds simple. It is, for about
four levels.

CUT, SWING, DELIVER
Every level is a small physics puzzle. Cut a rope at the wrong moment and the capsule
drifts off into space. Cut it at the right moment and it swings, arcs, and drops
exactly where you need it. Three stars hang on the way down — reaching all three is
usually a different solution than simply finishing.

75 LEVELS ACROSS FIVE WORLDS
Five planet missions, fifteen levels each. Start in the quiet blue orbit of the Moon.
Deliver the last capsule and the sky tears open: the Earth mission burns amber, Mars
drags you through dust and drifting debris, Jupiter answers with wind belts and a
sweeping lighthouse beam, and Saturn puts the whole rope on a moving hook that rides
its rings. Finish every level of a mission to earn its planet badge — seven badges
are waiting, and two of them are still being built.

FIFTEEN THINGS THAT CAN HELP OR KILL YOU
· Balloons lift the capsule — tap to pop them, and some burn on a fuse
· Jets throw it across the screen
· Magnetic pads catch and hold it — a few are impatient and let go by themselves
· Blinking laser beams cut it in half if you mistime the drop
· Hidden beams that only show you where they are when they flash
· Sweeping beams that turn like a lighthouse
· Asteroids shatter it on contact — some of them orbit like a turning wheel
· Meteors cross the screen on a warned line — tap one in flight to smash it
· Wind belts push everything downwind
· Gold rings grab the capsule and swing it onward
· Wormholes move it and keep its speed
· A little planet bends its fall with real gravity
· Moving hooks that ride a cable or an orbit, rope and all
· Rope crawlers that climb down toward the capsule — knock them off
· A thief drone that steals loose capsules — tap it to stun it

PERFECT RUNS
Finishing is one thing. A Flawless Run means three stars with no wasted move, and
some levels take a few tries to see the clean line. Hold your finger down to slow
time when a laser beat is tight.

A NEW PUZZLE EVERY DAY
The Daily Challenge builds a fresh level from the date — the same one for everyone,
every day, always solvable.

BUILD YOUR OWN
The built-in level editor lets you place hooks, ropes, stars and every hazard, then
test your level immediately.

NO ADS. NO ACCOUNT. NO INTERNET NEEDED.
BEX collects nothing. Your progress is saved on your own device and never leaves
it. There are no ads, no trackers, no sign-ups, and the whole game works offline.
```

Yaklaşık 2.300 karakter — sınırın altında. ✔

---

## Ekran görüntüleri (hazır, 20 Eyl 2026'da tazelendi)

`docs/store/` klasöründe, hepsi **1080×1920 PNG**:

| Dosya | Ne gösteriyor |
|---|---|
| `01-menu.png` | Ana menü — 66/75 bölüm, 4/7 gezegen rozeti, 198 yıldız |
| `02-levels.png` | Bölüm seçme ekranı — gezegen görevi başlıkları |
| `03-danger-zone.png` | Bölüm 5 — dikenler + yanan lazer |
| `04-slingshot.png` | Bölüm 13 — mini gezegen çekimi |
| `05-storm-chain.png` | Bölüm 45 — Mars göğü, üç portal |
| `06-saturn-wheel.png` | Bölüm 67 — Satürn: dönen kaya çarkı + uçan meteor |
| `07-perfect.png` | "PERFECT! / FLAWLESS RUN" kartı |
| `08-badges.png` | Rozet ekranı — dört gezegen kazanılmış, Satürn 6/15 |

Play en az 2, en fazla 8 ister. Sekizi de yükleyebilirsin.
**Sıra önemli:** ilk iki kare listede en görünür olanlar — `01-menu` ve `06-saturn-wheel`
önde olsun (biri oyunun kapsamını, öteki aksiyonu gösteriyor).

Tazelemek için: `npm run build && npm run shots`

> Araç kayıtları tohumluyor (66 bölüm 3 yıldız) ki menü ve rozet ekranı dolu görünsün.
> Bölüm 67 karesinde **beklemek kaybettiriyor** (meteor asılı kapsüle ~2,3 sn'de çarpıyor):
> araç önce meteoru patlatıp kareyi ikinci meteor uçarken alıyor. Bu bölümü değiştirirsen
> `tools/screenshots.mjs` içindeki 6. adımı da güncelle.

---

## Öne çıkan görsel (hazır)

`docs/store/feature-graphic.png` — **1024×500 PNG**.
Tazelemek için: `node tools/feature.mjs` (kaynak: `tools/feature.html`)

---

## Uygulama ikonu (hazır)

`public/icon-512.png` — 512×512.

---

## Gizlilik politikası (senin yapman gereken tek şey)

Play, hiç veri toplamayan uygulamalardan bile bir **bağlantı** ister. Ücretsiz bir
sayfa aç (GitHub Pages / Google Sites / Notion herkese açık sayfa) ve şunu koy:

```
BEX: Capsule Mission — Privacy Policy

BEX: Capsule Mission does not collect, store, or share any personal data.

Your level progress and playtest statistics are saved only on your own device
(browser local storage) and never leave it. The game contains no advertising,
no analytics, no third-party services, and requires no account or sign-in.
It does not request any Android permissions and works fully offline.

Contact: <e-posta adresin>
Last updated: <tarih>
```

> Not: oyundaki gizli istatistik ekranı da (menüde yıldız sayacına 5 dokunuş)
> yalnızca cihazda çalışıyor, hiçbir yere gönderim yok. Bu yüzden "veri toplamıyor"
> beyanı doğru.

---

## Play Console'da işaretlenecekler

| Soru | Cevap |
|---|---|
| Uygulama mı, oyun mu | **Oyun** → Bulmaca (Puzzle) |
| Ücretsiz / ücretli | **Ücretsiz** (sonradan ücretliye çevrilemez) |
| Reklam var mı | **Hayır** |
| Uygulama erişimi | Tüm işlevler kısıtlama olmadan kullanılabilir |
| Veri güvenliği | **Veri toplanmıyor / paylaşılmıyor** |
| Hedef kitle | **13+** seçmek işini kolaylaştırır (13 altı seçersen Families Policy devreye girer) |
| İçerik derecelendirmesi | IARC anketini doldur — şiddet/korku/kumar yok, en düşük gruba girer |
| Haber / devlet / finans / sağlık uygulaması | Hepsine **hayır** |

---

## Sürüm notları ("Yenilikler" metni)

İlk yükleme için:

```
First release. 75 levels across five planet missions, a daily challenge,
a level editor and seven mission badges.
```

---

## Yüklenecek paket

**`BEX-2.8.aab`** (APK değil — mağaza AAB ister).
`versionCode 19` / `versionName 2.8`. Her yeni yüklemede `versionCode` bir artmalı
(`android/app/build.gradle`).
