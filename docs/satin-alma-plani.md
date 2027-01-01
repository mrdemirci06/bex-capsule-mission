# Satın alma kilidi planı (20 Eyl 2026)

**Karar:** Reklam yok. Ay görevi (Bölüm 1-15) bedava; kalan 60 bölüm **tek seferlik** bir
uygulama içi satın almayla açılır. Günlük bölüm ve seviye editörü bedava kalır.

Gerekçe ve elenen seçenekler: `docs/ilerleme.md` (20 Eyl 2026 kaydı).
Fiyatı Emre seçecek (bu türde tek seferlik açma genelde 2-4 dolar bandında; Play ülkeye
göre ayrı fiyat verir, ilk 1 milyon dolara kadar komisyon %15).

> **Zamanlama kuralı:** Kilit **ilk yayından ÖNCE** girmeli. Önce her şeyi bedava yayınlayıp
> sonra bölüm kilitlemek ilk oyuncuları kızdırır ve kötü yorum getirir.

---

## Ne bedava, ne ücretli

| | Bedava | Açma bedeli sonrası |
|---|---|---|
| Bölüm 1-15 (Ay görevi) | ✅ | ✅ |
| Bölüm 16-75 (Dünya · Mars · Jüpiter · Satürn) | 🔒 | ✅ |
| İleride eklenecek gezegenler (Uranüs, Neptün) | 🔒 | ✅ (ek ücret yok) |
| Günlük bölüm | ✅ | ✅ |
| Seviye editörü + kendi bölümün | ✅ | ✅ |
| Rozet ekranı | ✅ (kilitliler sönük görünür) | ✅ |

Ay görevi 15 bölüm: oyuncu bütün temel mekanikleri (ip, balon, jet, ped, lazer, gezegen,
portal, dron) görüyor ve kapanış sahnesiyle bir doyum yaşıyor. Satın alma teklifi için
doğru an burası.

---

## Adımlar

Her adım **tek başına çalışan** bir durum bırakır; sonunda `npm test` + commit + push.

### Adım 1 — Hak (entitlement) katmanı, mağaza yok
Yeni dosya `js/store.js`: oyunun geri kalanı yalnızca `isFull()` sorar.
- `isFull()` → tam sürüm açık mı (bool)
- `setFull(v)` → kaydı yazar (`capsule.full.v1`)
- Geliştirici anahtarı: `localStorage['capsule.dev.full'] = '1'` → hep açık.
- `js/save.js · isUnlocked(i)` bu katmanı kullanır: `i >= 15 && !isFull()` → kilitli.

**Test kancası korunmalı:** `tests/levels.test.mjs` bütün bölümleri `window.__capsule.load(i)`
ile açıyor. `load()` kilidi **dinlemez** (test kancası, oyuna etkisi yok — CLAUDE.md'de yazılı).
Böylece 96 test aynen geçer. Kilit yalnızca menü/bölüm listesi/otomatik ilerleme yollarında.

### Adım 2 — Kilit arayüzü (hâlâ mağaza yok) — ✅ TAMAM (1 Oca 2027)
> Yapıldı: `#unlock` kartı (`js/ui.js · showUnlock`), kilitli bölüm/görev başlığı/Start mission/CONTINUE buna gider.
> `js/store.js · buyFull()` ve `restorePurchases()` şimdilik `{ ok:false, reason:'unavailable' }` döner —
> **Adım 3'te yalnızca bu iki fonksiyon** Play Billing'e bağlanır (`{ ok:true }` dönünce kart `setFull(true)` yapar).
> Fiyat yazısı (`#unlockPrice`) şimdilik "one-time purchase · no ads"; Adım 3'te mağazadan gelen fiyat basılır.

- **Bölüm listesi:** kilitli görevlerin kartları sönük + asma kilit. Görev başlığında
  "Unlock to continue" rozeti.
- **Ay finali sonrası:** mevcut görev ekranı (`#mission`) satın alma kartına döner —
  "Moon badge earned · 60 more levels in four missions" + **Unlock full game** + **Restore purchase**.
- **Menü:** CONTINUE bedava sınırı aşmaya çalışırsa aynı kart açılır.
- Fiyat yazısı koda gömülmez; mağazadan gelen yerelleştirilmiş fiyat basılır (Adım 3).
- Satın alma yokken de her şey çalışır (düğme "şu an kullanılamıyor" der) — böylece bu adım
  tek başına telefona kurulup denenebilir.

### Adım 3 — Google Play Billing bağlantısı
Eklenti seçimi (kurulumda güncel sürüm teyit edilecek):
- **`capacitor-plugin-cdv-purchase`** (cordova-plugin-purchase'ın Capacitor yerli köprüsü;
  v13.15'ten beri Cordova bağımlılığı yok, Android'de Play Billing kullanıyor) — ilk tercih.
- Alternatif: **`@capgo/capacitor-native-purchases`** (daha küçük yüzey, Play Billing 7.x).
- RevenueCat gibi aracı servisler **gerekmiyor**: tek ürün, sunucu yok, abonelik yok.

Yapılacaklar:
1. Ürün kimliği: `bex.full.unlock` — **tek seferlik, tüketilmeyen (non-consumable)**.
2. Açılışta ürünü sorgula, fiyatı arayüze bas.
3. Satın alma akışı → başarı → `setFull(true)` → kilitler kalkar, kart kapanır.
4. **Onaylama (acknowledge) şart:** Play, 3 gün içinde onaylanmayan satın almayı iade eder.
   Eklentinin `finish()` / acknowledge çağrısı atlanmayacak.
5. **Restore purchase** düğmesi (Play bunu zorunlu tutuyor): aynı Google hesabıyla yeni
   telefonda ya da yeniden kurulumda hak geri gelir.
6. **Çevrimdışı davranış:** yerel bayrak varsa oyun beklemeden açılır; Play'e bağlanılamıyorsa
   hak kaybedilmez (bayrağı silme). Bağlanıldığında sessizce doğrula.
7. Hata halleri: iptal, ödeme reddi, ağ yok, ürün bulunamadı → anlaşılır tek satır mesaj,
   oyun asla kilitli ekranda takılı kalmaz.

### Adım 4 — Play Console tarafı ve gerçek cihazda deneme
1. Console → Ürünler → **Uygulama içi ürünler** → `bex.full.unlock` oluştur, fiyatı gir.
2. **Lisans test kullanıcıları** ekle (kendi hesabın): gerçek para ödemeden satın alma denenir.
3. Ürün ancak uygulama bir test kanalında yayındayken görünür → kapalı testte dene.
4. Denenecekler: satın al · uygulamayı sil, yeniden kur, **restore** · uçak modunda aç ·
   iade sonrası kilidin geri gelmesi.

### Adım 5 — Mağaza metinleri ve beyanlar
- `docs/store/magaza-metinleri.md`: "Free: the 15-level Moon mission, the daily challenge and
  the level editor. One-time unlock opens the remaining 60 levels." satırı eklenecek.
- Play Console → uygulama **ücretsiz** kalır (uygulama içi satın alma içerir).
- **Veri güvenliği beyanı değişmez**: satın almayı Google yürütüyor, biz veri toplamıyoruz.
- Gizlilik politikası satın almaları **zaten anlatıyor** (`docs/privacy/index.html` → Purchases).
  Ek değişiklik gerekmiyor.

---

## Tuzaklar (baştan bilinsin)

- **Kayıt anahtarını ayrı tut.** Hak bilgisi `capsule.full.v1`; ilerleme `capsule.progress.v1`.
  İlerleme silinse bile satın alma durur, tersi de geçerli.
- **Yerel bayrak tek başına kanıt değil**, ama tek başına da yeterli olmalı: internetsiz
  oyuncuyu kilitleme. (Sunucumuz yok; kopyalamaya karşı mutlak koruma zaten mümkün değil,
  hedef dürüst oyuncuyu rahatsız etmemek.)
- **Onaylamayı (acknowledge) unutma** → Google otomatik iade eder, oyuncu parasını geri alır
  ve oyun kilitlenir. En sık yapılan hata.
- **"Restore purchase" olmadan** Play incelemede uygulamayı reddedebilir.
- **Test kancası kilidi dinlemesin**, yoksa `npm test` 60 bölümde çöker.
- **Ücretsiz/ücretli seçimi geri alınamaz**: uygulama ücretsiz kalmalı, gelir uygulama içi
  satın almadan gelmeli.
- **Kilitli bölüm sayısını mağaza sayfasında dürüstçe yaz.** "75 bölüm" deyip 60'ını kilitli
  tutmak şikayet getirir; "15 bedava + 60 kilitli" yazmak getirmez.

---

## Sıra ve süre tahmini

| Adım | İş | Tahmin |
|---|---|---|
| 1 | Hak katmanı + `isUnlocked` | kısa (yarım oturum) |
| 2 | Kilit arayüzü, satın alma kartı, restore düğmesi | bir oturum |
| 3 | Eklenti + satın alma/onaylama/geri yükleme | bir-iki oturum |
| 4 | Console ürünü + gerçek cihazda test | Emre + bir oturum |
| 5 | Metinler ve beyanlar | kısa |

Adım 1 ve 2 mağaza hesabı beklemeden yapılabilir; Adım 3-4 geliştirici hesabı açılıp
uygulama bir test kanalına yüklendikten sonra anlamlı olur.
