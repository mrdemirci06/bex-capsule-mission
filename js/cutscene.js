// ---------- ARA FİLM ----------
// 1. evrenin kapanışından sonra, Bölüm 22 açılmadan önce bir kez oynar.
// Her zaman atlanabilir ve bir kez izlendikten sonra bir daha çıkmaz (tekrar oynayanlar için).
// Video açılmazsa/çalmazsa oyun ASLA takılmaz: hata da zaman aşımı da akışı devam ettirir.
const el = document.getElementById('cut');
const vid = document.getElementById('cutVid');
const skipBtn = document.getElementById('cutSkip');

export function playCutscene(src, onDone) {
  if (!el || !vid) { onDone(); return; }
  let done = false, watch = null;
  const finish = () => {
    if (done) return;
    done = true;
    clearTimeout(guard); clearInterval(watch);
    try { vid.pause(); } catch (e) {}
    el.classList.remove('show');
    // Kaydı bırak: bellekte tutmasın
    setTimeout(() => { vid.removeAttribute('src'); try { vid.load(); } catch (e) {} }, 400);
    onDone();
  };
  // Video hiç açılmazsa ya da takılırsa oyuncu burada kalmasın
  const guard = setTimeout(finish, 30000);
  // Sessiz takılma: oynuyor görünüp ilerlemiyorsa (çözücü yoksa böyle olur)
  // 3 saniye içinde hiç ilerlemediyse siyah ekranda bekletmeyip geç.
  let lastT = -1, stuck = 0;
  watch = setInterval(() => {
    if (done) { clearInterval(watch); return; }
    if (vid.currentTime > lastT + 0.05) { lastT = vid.currentTime; stuck = 0; }
    else if (++stuck >= 6) { clearInterval(watch); finish(); }
  }, 500);

  skipBtn.onclick = finish;
  vid.onended = finish;
  vid.onerror = finish;

  el.classList.add('show');
  vid.src = src;
  vid.currentTime = 0;
  vid.muted = false;
  // Telefonlar sesli otomatik oynatmayı engelleyebilir; engellenirse sessiz dene
  vid.play().catch(() => { vid.muted = true; vid.play().catch(finish); });
}
