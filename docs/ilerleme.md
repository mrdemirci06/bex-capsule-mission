# Kapsül — İlerleme Notu
Tasarım dokümanı: docs/tasarim-dokumani.md · Çalışan sürüm: bu repo (`npm run dev`) · Eski tek dosya sürümü: Claude projesinde claude/kapsul.html

## Kararlar
- Tema A "Kapsül" (uzay; enerji kapsülü → robot Roko), dikey ekran, zaman yavaşlatma Adım 13+, ilk hedef 10 seviye.

## Kararlar (ek)
- Oyun içi dil İngilizce (10 Eyl 2026). Kapsül artık magenta enerji çekirdekli cam kapsül; yıldızlar altın; ip gerilince turuncu.

## Adımlar
- [x] Adım 1 — Three.js sahne, gradyan arka plan, 3 katman yıldız tozu, ışıklar (ana/dolgu/kenar), parlayan kapsül, sabit adımlı Verlet fizik + interpolasyon, dikey kamera sığdırma. (10 Eyl 2026)
- [x] Adım 2 — Kanca (dönen halka) + Verlet ip (14 nokta, 8 tur kısıt), kapsül ağır uç; ip tüp geometri, gerilince turkuaz→pembe ve kalınlaşır. (10 Eyl 2026)
- [x] Adım 3 — Pointer Events ile kaydırarak kesme (fare+dokunma tek kod), doğru-doğru kesişim + 22 px tolerans + 4 px titreme filtresi, ikinci parmak yok sayılır; kesimde flaş + kıvılcım + titreşim; kesik ip iki parça olarak solar; kapsül düşünce 0,6 sn sonra yeniden doğar. (10 Eyl 2026)
- [x] Adım 4 — Roko: 3B robot (gövde, turkuaz bölme halkası = hedef, kapsülü izleyen gözler, göz kırpma, anten ışığı, platform); durum makinesi play→win|lose; teslimde konfeti + zıplama + kart; kayıpta kırmızı flaş + kamera sarsıntısı + kart; ↻ butonu (56 px). Başlangıç salınımı yumuşatıldı (x+2.2, y-2.9); kapsül sola inerken x≈3 civarında kesince teslim oluyor. (10 Eyl 2026)
- [x] Adım 5 — 3 yıldız: ExtrudeGeometry yıldız + hale, döner/süzülür; toplama = sarı kıvılcım halkası + üstteki yuva dolar; kartta ★ sayısı ("Mükemmel!" 3/3). Yıldız 1 salınım yayında (5.6,9.9), 2-3 düşüş yolunda. Titreşim yalnızca ilk dokunuştan sonra (buzz helper). (10 Eyl 2026)
- [x] Adım 5b — İngilizce metinler; yeni kapsül: cam kabuk (MeshPhysical), nabız gibi atan magenta çekirdek + iç hale, metal uç kapakları, ekvator halkası, yörüngede 2 kıvılcım, hıza göre uzayan ışık izi (14 sprite). (10 Eyl 2026)
- [x] Adım 6 — Seviye verisi (LEVEL nesnesi: hooks/capsule/ropes/stars/goal), birden çok kanca+ip; sapan etkisi (Rope.slingshot: kanca–kapsül mesafesi ip uzunluğunu aşınca kancaya doğru geri çekme, ROPE.elastic=8); gergin ip titrer + turuncu. Çözüm: sağ ipi kes → kapsül sola salınır → en soldaki dönüş noktasında (x≈1.8) sol ipi kes → 3 yıldızla teslim. (10 Eyl 2026)
- [x] Adım 6b — UI metin cilası (oyun koduna dokunulmadı): Baloo 2/Fredoka (Google Fonts), 3 katmanlı 3B neon yazı (.t3d: lacivert ekstrüzyon + gradyan ::before + cam parlaması ::after; glow filtresi .letters kapsayıcısında — background-clip:text ile filter aynı elemanda çalışmıyor), harf harf sekme animasyonu, kart: LEVEL COMPLETE / DELIVERED! / PERFECT! (altın) / ROKO IS HAPPY! (robot ışık nabzı) / TRY AGAIN (coral, sarsıntı), STAR COLLECTED! toast (yıldız flaşı + yukarı kıvılcım), CSS parçacıklar. (10 Eyl 2026)
- [x] Adım 7 — Anti-gravite balonu: kapsül yaklaşınca yapışır, sabit hızla (2.6 b/sn) yukarı taşır, yerçekimi kapanır; dokununca patlar (popBurst). Seviye 3 "Lift off".
- [x] Adım 8 — Jet nozulu: dokununca 0,8 sn akım; akım konisindeki kapsülün hızı akım yönüne harmanlanır ("akıma binme", jetSpeed 5.2, menzil 2.6) → zamanlama toleranslı. Seviye 4 "Jet stream".
- [x] Adım 9 — Tehlikeler: asteroit dikeni (temas = parçalanma, shatter efekti), lazer kapısı (1.2 sn açık / 1.4 sn kapalı, açılmadan önce titreme uyarısı). Seviye 5 "Danger zone": iki ipi tek kaydırmada kes, lazer kapalıyken düş.
- [x] Adım 10 — Seviye sistemi: LEVELS dizisi (5 seviye, items alanı), loadLevel(i), seviye seçme ekranı (▦ butonu, kilit, en iyi yıldız), localStorage kayıt (capsule.progress.v1), kartta "Next level", seviye başı ipucu balonu, üstten çıkış da kayıp. Seviye 1 artık düz düşüş öğreticisi (salınım yok).
- Düzeltme: sapan etkisi yalnızca 0.3 birimden fazla gerilmede (aksi halde sarkaç her salınımda enerji kazanıyordu).
- Test: tüm 5 seviye başsız Chrome'da sayfa içi harness (__waitCut/__waitTap) ile 3 yıldızla çözüldü. (10 Eyl 2026)
- [x] Adım 11 — Ses: Web Audio sentez (sfx modülü: cut/star(3 perde)/pop/attach/jet/shatter/win(arpej)/lose/tap/laserWarn), ilk dokunuşta kilit açma (iOS), 🔊 sessize alma butonu (localStorage capsule.muted). Kamera juice: seviye başı yumuşak yaklaşma (camera.zoom 1.06→1), teslimde zoom vuruşu; lazer açılmadan önce tık uyarısı. (10 Eyl 2026)
- [x] Adım 12 — Mobil cilası: FPS'e göre kalite otomatiği (ilk 3 sn <45 fps → DPR 1.25, iz yarı, uzak yıldız katmanı kapalı, ip titremesi kapalı), arka planda çizim durur, dokunma alanı en az 48 px (worldUnitsPerPixel ile), orientationchange/visualViewport ile yeniden sığdırma, iOS pinch/çift dokunma/uzun basma menüsü engelli, body position:fixed (adres çubuğu kayması), yatay + kısa ekranda "ROTATE" uyarısı, PWA meta etiketleri. (10 Eyl 2026)
- [x] Devir (Claude Code'a) — Tek HTML → Vite projesi: js/ (config, levels, state, physics, scene, stars, items, input, ui, audio, save, main), css/ (ui, fonts — Baloo 2/Fredoka kendi sunumumuz), public/ (manifest, sw.js, ikonlar → PWA). `npm test` 5 seviyeyi otomatik çözer (Playwright). CLAUDE.md + README hazır. (10 Eyl 2026)
- [ ] Adım 13 — Yeni mekanikler: manyetik ped, mini gezegen (yerçekimi kuyusu), portal, hırsız dron
  - [x] Roko yüz ifadeleri: daha büyük parlak gözler (ışık noktalı), kaşlar, ağız çizgisi, pembe yanaklar, kendi grubunda anten. Ruh hâli yumuşak geçen iki karışım (moodH/moodS): boşta hafif gülümseme, **teslimde** kısılan gözler + kocaman gülüş + parlayan yanaklar + kalkan kaşlar, **kaçırınca** ters "U" ağız (gözlerin altına iner) + içe düşen kaşlar + aşağı bakan göz bebekleri + öne düşen anten + hafifçe çöken gövde. (11 Eyl 2026)
  - [x] 13c Portal: iki ağız çift yönlü; kapsül birinden girip diğerinden **hızını koruyarak** çıkar (yalnızca konum değişir), çıkıştan sonra 0.35 sn bekleme (hemen geri girmesin). İpe asılıyken çalışmaz — önce ipi kesmek gerekir. Görsel: turkuaz/pembe halka + ters yönde dönen girdap halkaları, geçişte iki uçta kıvılcım + sfx.portal. Seviye 8 "Wormhole". (11 Eyl 2026)
  - [x] 13b Mini gezegen (yerçekimi kuyusu): menzil içinde kapsülü merkeze çeker, kuyuya girildikçe dünya yerçekimi zayıflar (uzay hissi) → düşüş yayı bükülür; yüzeye çarpmak = kayıp. Seviye 7 "Gravity well": kapsül gezegenin çekimiyle savrulup Roko'ya iniyor. Not: önce yüzeyde sürtünerek dönüş denendi — kaotik çıktı (aynı kesim iki ayrı yol veriyordu, teste uygun değil) ve kapsül gezegene yapışıp oyunu kilitliyordu; saf çekim alanı + çarpınca kayıp seçildi, yol 3 denemede de aynı. (11 Eyl 2026)
  - [x] 13a Manyetik ped: menzil içinde kapsülü merkeze çeker + alan içinde yavaşlatır (magnetRange 2.8 / magnetForce 40 / magnetDrag 7) → kapsül pedde asılı kalır; dokununca aç/kapat (sfx.magnet). Görsel: mor halka + 4 kutup çubuğu + dışa akan turkuaz alan halkaları, kapsül yaklaşınca parlar. Seviye 6 "Magnet lock": ipi kes → ped yakalar → lazer kapalıyken pede dokunup bırak. Test kancası waitTap artık `items` de veriyor. (11 Eyl 2026)
- [ ] Adım 14 — 10 seviyeye tamamla + "Kusursuz" rozeti
- [ ] Adım 15 — (isteğe bağlı) zaman yavaşlatma, günlük seviye, seviye editörü — bkz. tasarım dokümanı Bölüm 10

## Test notu
Chrome dikey emülasyon (390×844) ile render doğrulandı; konsol hatası yok.
