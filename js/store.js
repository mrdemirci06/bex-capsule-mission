// Tam sürüm hakkı (satın alma). Plan: docs/satin-alma-plani.md
// Ay görevi (Bölüm 1-15) bedava; kalan bölümler tek seferlik satın almayla açılır.
// Oyunun geri kalanı mağazayı bilmez, yalnızca isFull() / isPaidLevel() sorar —
// böylece Google Play bağlantısı (Adım 3) eklenirken bu dosyadan başka yer değişmez.
const KEY = 'capsule.full.v1';        // satın alma hakkı (ilerlemeden AYRI anahtar: biri silinse öteki durur)
const DEV = 'capsule.dev.full';       // geliştirici anahtarı: '1' ise hep açık (telefonda kilidi denemek için)

export const FREE_LEVELS = 15;        // bedava bölüm sayısı = Ay görevi (CHAPTERS[0].to + 1)

let full = false;
try { full = localStorage.getItem(KEY) === '1' || localStorage.getItem(DEV) === '1'; } catch (e) {}

export function isFull() { return full; }

// Satın alma başarılı olunca (Adım 3) ya da geri yükleyince çağrılır.
// Çevrimdışı oyuncuyu kilitlememek için bayrak cihazda tutulur; Play'e bağlanılamaması hakkı düşürmez.
export function setFull(v) {
  full = !!v;
  try { if (full) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) {}
}

// Eski oyunculara hediye: kilit gelmeden ÖNCE ücretli bölgede bölüm bitirmiş olan kayıtlara
// tam sürüm açık sayılır (20 Eyl 2026 kararı). Oyun o tarihte mağazada değildi; yalnızca
// deneme paketini kuranlar etkileniyor ve oynadıkları bölümleri kaybetmesinler diye.
// İlerleme doğrudan localStorage'dan okunur: save.js bu dosyayı içe aktarıyor, ters yönde
// içe aktarım döngü yaratırdı.
const GIFT = 'capsule.gift.v1';   // hediye verildi (Adım 2'de kart bunu görüp teşekkür edecek)
export function isGift() { try { return localStorage.getItem(GIFT) === '1'; } catch (e) { return false; } }
(function grandfather() {
  if (full) return;
  try {
    const p = JSON.parse(localStorage.getItem('capsule.progress.v1') || '{}') || {};
    for (const k of Object.keys(p)) {
      const i = k.startsWith('done') ? Number(k.slice(4)) : Number(k);
      if (!Number.isInteger(i) || i < FREE_LEVELS) continue;         // yıldız/rozet anahtarları elenir
      if (p[k] === true || p[k] > 0) { setFull(true); localStorage.setItem(GIFT, '1'); return; }
    }
  } catch (e) {}
})();

// Satın alma ve geri yükleme (Adım 3'te Google Play Billing buraya bağlanacak).
// Şimdilik mağaza yok: ikisi de dürüstçe "kullanılamıyor" döner, oyun hiçbir yerde takılı kalmaz.
// Dönüş: { ok: true } (hak açıldı) ya da { ok: false, reason: 'unavailable' | 'cancelled' | 'error' | 'none' }
export async function buyFull() { return { ok: false, reason: 'unavailable' }; }
export async function restorePurchases() { return { ok: false, reason: 'unavailable' }; }
export const storeReady = () => false;   // mağaza bağlı mı (fiyat yazısı buna göre)

// Bu bölüm ücretli kısımda mı (satın alınmamışsa kilitli)
export function isPaidLevel(i) { return i >= FREE_LEVELS; }

// Kilitli mi: ücretli kısımda ve satın alınmamış
export function isLockedByStore(i) { return isPaidLevel(i) && !full; }
