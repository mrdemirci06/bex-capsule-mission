// Çevrimdışı önbellek — YALNIZCA web (PWA) sürümü için.
// Capacitor uygulamasında service worker hiç kaydedilmez (bkz. js/main.js): dosyalar
// zaten cihazda duruyor, önbelleğin orada faydası yok ama zararı var.
//
// Önbellek adındaki damgayı derleme basar (vite.config.js), yani her yeni derlemede
// ad değişir ve eski önbellek activate sırasında kendiliğinden silinir. Elle "v2" yazmak yok.
const CACHE = 'capsule-__BUILD__';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;

  // Sayfanın kendisi (index.html): ÖNCE AĞ, olmazsa önbellek.
  // Eskiden burası da önce önbelleğe bakıyordu; yeni sürüm yayınlansa bile oyuncu
  // eski sürümü açıyordu (yaşandı — 50 bölümlük güncelleme telefonda görünmedi).
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request).then(hit => hit || caches.match('./index.html'))));
    return;
  }

  // Diğer dosyalar: adlarında içerik damgası var (index-XxYy.js), önbellekten sunmak güvenli.
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => hit)));
});
