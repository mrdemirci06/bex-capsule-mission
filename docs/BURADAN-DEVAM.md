# Buradan devam

**Son durum: 13 Eyl 2026 · Sürüm 1.9 telefonda kurulu (versionCode 10) · 55 bölüm, üç evren · `npm test` 76/76**

Oyun bitmiş durumda ve telefonda çalışıyor. Mağazaya yükleme için acele yok —
Emre önce oyunu geliştirmeye devam etmek istiyor.

---

## Oyun ne durumda

- **51 bölüm, üç evren.** 1–21 lacivert "Home orbit", 22–50 kızıl "Ember reach", 51+ kaotik "Storm reach"
  (moloz + şimşek; 50'den sonra tam ekran uyarı sahnesi). Evren 3 Dalga 1 sürüyor: bkz. `docs/evren-3-plani.md`.
- 21'in sonunda kapanış sahnesi → Bölüm 22. 50'nin sonunda "TO BE CONTINUED".
- Günlük bölüm, seviye editörü, Bölüm 1 öğreticisi (el simgesi), gizli istatistik ekranı.
- Kahraman **BEX**, oyun adı **BEX: Capsule Mission**.
- Kumanda çubuğu (seviyeler/yenile/ses) BEX'in altında; bitiş kartında X kapatma tuşu.

## Elde hazır olanlar

| Ne | Nerede |
|---|---|
| Paketler | `BEX-1.9.apk`, `BEX-1.9.aab` (depo klasörünün bir üstünde; 1.8 de duruyor) |
| Mağaza kareleri | `docs/store/01..07-*.png` (1080×1920) |
| Öne çıkan görsel | `docs/store/feature-graphic.png` (1024×500) |
| Mağaza metinleri | `docs/store/magaza-metinleri.md` |
| Ara film malzemesi (film oyundan kaldırıldı, malzeme duruyor) | `docs/anim-kit/` |
| Evren 3 yol haritası | `docs/evren-3-plani.md` |

## Sırada ne var

0. **Evren 3 · Dalga 1 TAMAM ve telefonda** (Sürüm 1.9). Sırada **gerçek oyuncu geri bildirimi**:
   fitil telefonda anlaşılıyor mu, moloz tehlike sanılıyor mu, 54 fazla zor mu?
   Ona göre **günlük seri sayacı** ve **Dalga 2** (bkz. `docs/evren-3-plani.md`).
   Uyarı sahnesini telefonda görmek için Bölüm 50 yeniden bitirilmeli.
   Tam plan: **`docs/evren-3-plani.md`**. Özet: kaotik yeni evren, 50'den sonra
   tam ekran uyarı sahnesi + kaotik müzik, gök cismi rozetleri (Ay/Dünya/Mars),
   Bex'in yeri değişiyor, balon fitili (6 sn), sürüklenen diken,
   "Chapter 4 - coming soon" kartı. Zorluk aletlerinin geri kalanı sonraki dalgalarda.

1. **Emre'den bekleyen tek zorunlu şey: gizlilik politikası bağlantısı.**
   Metin `docs/store/magaza-metinleri.md` içinde hazır; GitHub Pages / Google Sites /
   Notion herkese açık sayfaya yapıştırıp linki vermesi yeterli.
2. **Test geri bildirimi.** APK başka telefonlara dağıtıldı; gelen zorluk/hata
   notlarına göre bölüm ayarı yapılacak.
3. İsteğe bağlı: Play Console **iç test** kanalı (testçi sayısı artarsa APK
   paylaşmaktan rahat), kapalı test için 12 testçi × 14 gün zorunluluğu.

## Çalışırken hatırlanacaklar

- Bölüm tasarım kuralları ve testteki tuzaklar **CLAUDE.md**'de derli toplu duruyor
  (ışın–ped mesafesi, karanlık faza varışın ortalanması, dronun balonu yakalaması vb.).
- Bölüm eklerken/değiştirirken `tools/probe.mjs` ile kapsülün yolunu ÖLÇ, göz kararı verme.
- Zamanlamaya dokunduysan `npm run test:levels` birkaç tur çalıştır; tek tur yanıltıyor.
- Her web değişikliğinden sonra: `npm run build && npx cap copy android`.
- Mağaza kareleri arayüz değişince eskir: `npm run shots`.

## Kapanan konular

- İlerleme kaydı sorunu yokmuş (Emre kendisi sıfırlamış).
- Service worker önbelleği yüzünden güncellemelerin görünmemesi sorunu çözüldü (Sürüm 1.2).
- **Ara film (21 → 22 videosu) oyundan kaldırıldı** (Emre'nin isteği, 12 Eyl 2026). Malzeme
  `docs/anim-kit/` içinde duruyor. Eldeki BEX-1.8 paketi hâlâ filmli; filmsiz paket
  gerektiğinde yeniden derlenmeli (yeni versionCode).
