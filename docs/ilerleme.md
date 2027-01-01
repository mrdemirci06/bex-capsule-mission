# Kapsül — İlerleme Notu
Tasarım dokümanı: docs/tasarim-dokumani.md · Çalışan sürüm: bu repo (`npm run dev`) · Eski tek dosya sürümü: Claude projesinde claude/kapsul.html

## Kararlar
- Tema A "Kapsül" (uzay; enerji kapsülü → robot Bex), dikey ekran, zaman yavaşlatma Adım 13+, ilk hedef 10 seviye.

## Kararlar (ek)
- Oyun içi dil İngilizce (10 Eyl 2026). Kapsül artık magenta enerji çekirdekli cam kapsül; yıldızlar altın; ip gerilince turuncu.

## Adımlar
- [x] Adım 1 — Three.js sahne, gradyan arka plan, 3 katman yıldız tozu, ışıklar (ana/dolgu/kenar), parlayan kapsül, sabit adımlı Verlet fizik + interpolasyon, dikey kamera sığdırma. (10 Eyl 2026)
- [x] Adım 2 — Kanca (dönen halka) + Verlet ip (14 nokta, 8 tur kısıt), kapsül ağır uç; ip tüp geometri, gerilince turkuaz→pembe ve kalınlaşır. (10 Eyl 2026)
- [x] Adım 3 — Pointer Events ile kaydırarak kesme (fare+dokunma tek kod), doğru-doğru kesişim + 22 px tolerans + 4 px titreme filtresi, ikinci parmak yok sayılır; kesimde flaş + kıvılcım + titreşim; kesik ip iki parça olarak solar; kapsül düşünce 0,6 sn sonra yeniden doğar. (10 Eyl 2026)
- [x] Adım 4 — Bex: 3B robot (gövde, turkuaz bölme halkası = hedef, kapsülü izleyen gözler, göz kırpma, anten ışığı, platform); durum makinesi play→win|lose; teslimde konfeti + zıplama + kart; kayıpta kırmızı flaş + kamera sarsıntısı + kart; ↻ butonu (56 px). Başlangıç salınımı yumuşatıldı (x+2.2, y-2.9); kapsül sola inerken x≈3 civarında kesince teslim oluyor. (10 Eyl 2026)
- [x] Adım 5 — 3 yıldız: ExtrudeGeometry yıldız + hale, döner/süzülür; toplama = sarı kıvılcım halkası + üstteki yuva dolar; kartta ★ sayısı ("Mükemmel!" 3/3). Yıldız 1 salınım yayında (5.6,9.9), 2-3 düşüş yolunda. Titreşim yalnızca ilk dokunuştan sonra (buzz helper). (10 Eyl 2026)
- [x] Adım 5b — İngilizce metinler; yeni kapsül: cam kabuk (MeshPhysical), nabız gibi atan magenta çekirdek + iç hale, metal uç kapakları, ekvator halkası, yörüngede 2 kıvılcım, hıza göre uzayan ışık izi (14 sprite). (10 Eyl 2026)
- [x] Adım 6 — Seviye verisi (LEVEL nesnesi: hooks/capsule/ropes/stars/goal), birden çok kanca+ip; sapan etkisi (Rope.slingshot: kanca–kapsül mesafesi ip uzunluğunu aşınca kancaya doğru geri çekme, ROPE.elastic=8); gergin ip titrer + turuncu. Çözüm: sağ ipi kes → kapsül sola salınır → en soldaki dönüş noktasında (x≈1.8) sol ipi kes → 3 yıldızla teslim. (10 Eyl 2026)
- [x] Adım 6b — UI metin cilası (oyun koduna dokunulmadı): Baloo 2/Fredoka (Google Fonts), 3 katmanlı 3B neon yazı (.t3d: lacivert ekstrüzyon + gradyan ::before + cam parlaması ::after; glow filtresi .letters kapsayıcısında — background-clip:text ile filter aynı elemanda çalışmıyor), harf harf sekme animasyonu, kart: LEVEL COMPLETE / DELIVERED! / PERFECT! (altın) / BEX IS HAPPY! (robot ışık nabzı) / TRY AGAIN (coral, sarsıntı), STAR COLLECTED! toast (yıldız flaşı + yukarı kıvılcım), CSS parçacıklar. (10 Eyl 2026)
- [x] Adım 7 — Anti-gravite balonu: kapsül yaklaşınca yapışır, sabit hızla (2.6 b/sn) yukarı taşır, yerçekimi kapanır; dokununca patlar (popBurst). Seviye 3 "Lift off".
- [x] Adım 8 — Jet nozulu: dokununca 0,8 sn akım; akım konisindeki kapsülün hızı akım yönüne harmanlanır ("akıma binme", jetSpeed 5.2, menzil 2.6) → zamanlama toleranslı. Seviye 4 "Jet stream".
- [x] Adım 9 — Tehlikeler: asteroit dikeni (temas = parçalanma, shatter efekti), lazer kapısı (1.2 sn açık / 1.4 sn kapalı, açılmadan önce titreme uyarısı). Seviye 5 "Danger zone": iki ipi tek kaydırmada kes, lazer kapalıyken düş.
- [x] Adım 10 — Seviye sistemi: LEVELS dizisi (5 seviye, items alanı), loadLevel(i), seviye seçme ekranı (▦ butonu, kilit, en iyi yıldız), localStorage kayıt (capsule.progress.v1), kartta "Next level", seviye başı ipucu balonu, üstten çıkış da kayıp. Seviye 1 artık düz düşüş öğreticisi (salınım yok).
- Düzeltme: sapan etkisi yalnızca 0.3 birimden fazla gerilmede (aksi halde sarkaç her salınımda enerji kazanıyordu).
- Test: tüm 5 seviye başsız Chrome'da sayfa içi harness (__waitCut/__waitTap) ile 3 yıldızla çözüldü. (10 Eyl 2026)
- [x] Adım 11 — Ses: Web Audio sentez (sfx modülü: cut/star(3 perde)/pop/attach/jet/shatter/win(arpej)/lose/tap/laserWarn), ilk dokunuşta kilit açma (iOS), 🔊 sessize alma butonu (localStorage capsule.muted). Kamera juice: seviye başı yumuşak yaklaşma (camera.zoom 1.06→1), teslimde zoom vuruşu; lazer açılmadan önce tık uyarısı. (10 Eyl 2026)
- [x] Adım 12 — Mobil cilası: FPS'e göre kalite otomatiği (ilk 3 sn <45 fps → DPR 1.25, iz yarı, uzak yıldız katmanı kapalı, ip titremesi kapalı), arka planda çizim durur, dokunma alanı en az 48 px (worldUnitsPerPixel ile), orientationchange/visualViewport ile yeniden sığdırma, iOS pinch/çift dokunma/uzun basma menüsü engelli, body position:fixed (adres çubuğu kayması), yatay + kısa ekranda "ROTATE" uyarısı, PWA meta etiketleri. (10 Eyl 2026)
- [x] Devir (Claude Code'a) — Tek HTML → Vite projesi: js/ (config, levels, state, physics, scene, stars, items, input, ui, audio, save, main), css/ (ui, fonts — Baloo 2/Fredoka kendi sunumumuz), public/ (manifest, sw.js, ikonlar → PWA). `npm test` 5 seviyeyi otomatik çözer (Playwright). CLAUDE.md + README hazır. (10 Eyl 2026)
- [x] Adım 13 — Yeni mekanikler: manyetik ped, mini gezegen (yerçekimi kuyusu), portal, hırsız dron (11 Eyl 2026)
  - [x] 13d düzeltme (Emre): dron kapsülü kapınca **yükselmiyor**, yana (Bex'dan uzağa) taşıyor — yukarı kaçırınca bırakılan kapsül Bex'nun üstüne düşüp turu kolaylaştırıyordu. Bırakma anında kapsülün hızı sıfırlanıyor (dümdüz düşer): hemen dokunursan kurtarıyorsun, geç kalırsan kapsül yan tarafa düşüp kaybediyorsun, hiç dokunmazsan ekrandan çıkıyor. (11 Eyl 2026)
  - [x] 13d Hırsız dron: iki nokta arası devriye gezer; **ipi kesilmiş** kapsülü 3.6 birim menzilde görünce peşine düşer (3.2 b/sn), kıskacına alırsa yukarı kaçırır → ekrandan çıkarsa kayıp. Drona dokunmak kapsülü bıraktırır + 1.1 sn sersemletir, sonra devriyeye döner. Görsel: pembe tek göz (kapkaçta çakar), turkuaz pervane halkaları, kapanan kıskaç, kırmızı alarm halesi; sesler sfx.steal/sfx.drop. Seviye 9 "Thief drone": ya dron uzaktayken kes ya da kaptırıp dokunarak kurtar (ikisi de test edildi). Test kancası dbg() artık nesnelerin type/x/y/mode/on/timer bilgisini de veriyor. (11 Eyl 2026)
  - [x] Bex karakter tasarımı (verilen karakter brief'ine göre): mor gövde + açık lavanta paneller + belirgin açık yüz plakası, turkuaz iris + ışık noktalı büyük gözler, göğüste turkuaz enerji çekirdeği (hale ile), iki anten, yukarı uzanmış kollar + turkuaz avuç halkaları, mıknatıslı botlar (ışıklı taban), silüeti koyu uzaydan ayıran kenar ışığı (BackSide kabuk) + arka hale. Yakalama halkası artık kafanın **üstünde**, iki elin arasında; teslim edilen kapsül kaybolmuyor, Bex onu havaya kaldırıp tutuyor (main.js frame: kapsül `bexHoldPoint()`e süzülür). Yüz çizgileri koyu erik renginde (küçük ekranda okunaklı). Yeni hâl: **şaşkın** (kapsül dikene/gezegene/lazere yaklaşınca ya da çok hızlanınca gözler büyür, kaşlar fırlar, kollar açılır, çekirdek çakar). Bex gövdesi hedefin 1.2 birim altına oturuyor (eskiden 0.9). (11 Eyl 2026)
  - [x] Bex yüz ifadeleri: daha büyük parlak gözler (ışık noktalı), kaşlar, ağız çizgisi, pembe yanaklar, kendi grubunda anten. Ruh hâli yumuşak geçen iki karışım (moodH/moodS): boşta hafif gülümseme, **teslimde** kısılan gözler + kocaman gülüş + parlayan yanaklar + kalkan kaşlar, **kaçırınca** ters "U" ağız (gözlerin altına iner) + içe düşen kaşlar + aşağı bakan göz bebekleri + öne düşen anten + hafifçe çöken gövde. (11 Eyl 2026)
  - [x] 13c Portal: iki ağız çift yönlü; kapsül birinden girip diğerinden **hızını koruyarak** çıkar (yalnızca konum değişir), çıkıştan sonra 0.35 sn bekleme (hemen geri girmesin). İpe asılıyken çalışmaz — önce ipi kesmek gerekir. Görsel: turkuaz/pembe halka + ters yönde dönen girdap halkaları, geçişte iki uçta kıvılcım + sfx.portal. Seviye 8 "Wormhole". (11 Eyl 2026)
  - [x] 13b Mini gezegen (yerçekimi kuyusu): menzil içinde kapsülü merkeze çeker, kuyuya girildikçe dünya yerçekimi zayıflar (uzay hissi) → düşüş yayı bükülür; yüzeye çarpmak = kayıp. Seviye 7 "Gravity well": kapsül gezegenin çekimiyle savrulup Bex'ya iniyor. Not: önce yüzeyde sürtünerek dönüş denendi — kaotik çıktı (aynı kesim iki ayrı yol veriyordu, teste uygun değil) ve kapsül gezegene yapışıp oyunu kilitliyordu; saf çekim alanı + çarpınca kayıp seçildi, yol 3 denemede de aynı. (11 Eyl 2026)
  - [x] 13a Manyetik ped: menzil içinde kapsülü merkeze çeker + alan içinde yavaşlatır (magnetRange 2.8 / magnetForce 40 / magnetDrag 7) → kapsül pedde asılı kalır; dokununca aç/kapat (sfx.magnet). Görsel: mor halka + 4 kutup çubuğu + dışa akan turkuaz alan halkaları, kapsül yaklaşınca parlar. Seviye 6 "Magnet lock": ipi kes → ped yakalar → lazer kapalıyken pede dokunup bırak. Test kancası waitTap artık `items` de veriyor. (11 Eyl 2026)
- [x] Adım 14 — 10 seviyeye tamamla + "Kusursuz" rozeti (11 Eyl 2026)
  - [x] "Kusursuz" (FLAWLESS RUN) rozeti: 3 yıldız **ve** seviyenin `par` değerinden fazla hamle yapmadan bitirmek. Hamle = ip kesimi + nesneye dokunuş (boşa dokunuş sayılmaz); sayaç `S.game.acts`, seviye verisinde `par` (yazılmayanda 1). Kartta altın rozet + "Three stars, not one wasted move", seviye seçme ekranında sağ üstte ✦. localStorage: `flaw<i>`. Not: önce yalnız kesim sayılıyordu ama çoğu bölümde bütün ipleri kesmek zorunlu olduğu için rozet "3 yıldız" ile aynı şeye düşüyordu; dokunuşlar da sayılınca gerçek bir ustalık ölçüsü oldu (ör. Seviye 9'da rozet ancak hırsıza hiç kaptırmadan alınır). (11 Eyl 2026)
  - [x] Seviye 10 "Grand tour": üç yeni mekanik bir arada — mıknatıs tutar, hırsız dron uzaktayken bırakırsın, kapsül portaldan geçip Bex'ya iner. (11 Eyl 2026)
- [x] Adım 15 — zaman yavaşlatma, günlük seviye, seviye editörü (11 Eyl 2026)
  - [x] 15c Seviye editörü (`js/editor.js`): seviye ekranından "✎ Level editor". Alt çubukta araçlar (Move / Hook / Capsule / Bex / Star / Balloon / Jet / Magnet / Planet / Portal / Spike / Laser / Thief / Erase); araç seç → ekrana dokun (yerleştir), **Move** aracıyla sürükle (taşı), **Erase** ile sil. Portal iki dokunuş ister (giriş, çıkış); lazer tam genişlikte, dron ±2 birim devriyeli gelir. İp boyu kanca–kapsül mesafesinden kendiliğinden hesaplanır. ▶ Test oynatır, ✎ Edit düzenlemeye döner, Save localStorage'a yazar (`capsule.mylevel.v1`), kaydedilmiş bölüm seviye ekranında "▶ My level" olarak çıkar. Düzenlerken fizik durur: `S.game.state === 'edit'` iken main.js adım atmaz, input.js dokunuşları kesme yerine editöre yollar (`setEditorHook`). Not: ilk sürümde başka araç seçiliyken bile yakındaki nesne sürükleme sanılıp yerleştirme çalışmıyordu; sürükleme yalnız Move aracına bağlandı. (11 Eyl 2026)
  - [x] 15b Günlük seviye: tarihten (yyyyaagg) türeyen sabit rastgele diziyle üretilir — aynı gün herkeste aynı bölüm. Üç kalıp: (A) düz düşüş + yanıp sönen lazer kapısı + kenarlarda dikenler, (B) mıknatıs tutar, lazer kapalıyken bırakırsın, (C) portaldan geçip öbür taraftan inersin. Her üretilen seviye kendi çözüm planını taşıyor; `tests/daily.test.mjs` 21 günü (istenirse DAILY_DAYS=90) oynayıp 3 yıldız bekliyor — 90/90 geçti. Seviye ekranında altın "Daily challenge" butonu (tarih + o günün yıldızları), kayıt `dly<tarih>`. Not: ilk sürümde B kalıbında dokunuş kapsül daha düşerken tetiklenip lazere yakalanıyordu; koşula "pede yerleşmiş olmalı" eklendi. (11 Eyl 2026)
  - [x] 15a Zaman yavaşlatma: parmak ekrandayken dünya 0.35× hızda akar (nişan almak kolaylaşır). Sınırsız değil: enerji 2.6 sn'de biter, bırakınca 5 sn'de dolar (SLOW sabitleri). HUD altında ince çubuk (yavaşlatırken altın-pembe), ekran kenarında hafif parlama. Sadece fizik yavaşlar; arayüz ve efektler normal hızda. Ölçüm: aynı gerçek sürede fizik 1.38 sn yerine 0.43 sn ilerledi. (11 Eyl 2026) — bkz. tasarım dokümanı Bölüm 10

- [x] Adım 16 — Bölüm 11–20: mevcut mekanikleri harmanlayan 10 yeni seviye (11 Eyl 2026)
  - 11 Sky ferry (balon + jet: yükselirken jetle sağa sür, Bex'nun üstünde patlat) · 12 Cross draft (jet + mıknatıs + lazer) · 13 Slingshot (gezegen + diken) · 14 Blink gate (portal + lazer) · 15 Night watch (dron + iki diken) · 16 Orbit hop (gezegen + portal) · 17 Guard post (mıknatıs + dron) · 18 Updraft (balon + lazer: aynı karanlık arada hem çık hem in) · 19 Escape route (jet + portal + diken) · 20 Final run (mıknatıs + portal + dron + lazer).
  - Her seviyenin çözüm planı `tests/levels.test.mjs`'e eklendi; 20 seviye + 21 günlük seviye 3 yıldızla geçiyor (üç kez üst üste çalıştırıldı, kararlı).
  - Seviye ekranı: 20 bölüm tek ekrana sığmıyordu → `#levelGrid` kendi içinde kayan liste (max-height 44vh), başlık ve Close hep görünür.
  - 20 Final run zorlaştırıldı (Emre, 11 Eyl 2026): portal ağzının iki yanına diken, dron 2.0 → 2.8 hız ve daha geniş devriye, tek lazer yerine **iki** lazer (1.2/1.3 ve 0.9/1.2 — ritimleri farklı, ara ara birlikte kararıyorlar). Bırakma aralığı ~0.3 sn; zaman yavaşlatmayla (basılı tut) rahatça yakalanıyor. Test üç kez üst üste geçti.
  - Notlar: (a) kanca–kapsül mesafesi ip boyundan farklı olursa seviye gergin başlıyor ve her açılışta başka bir salınım veriyor (Orbit hop'ta yaşandı) — ip boyu mesafeye eşitlendi, çözüm tekrarlanabilir oldu. (b) Portal ağzını jetin ittiği yolun **üstüne** koymak gerekti; 1 birim yanda kalınca kimse portala girmiyordu. (c) Portal çıkışı girişin arkasına bakarsa kapsül iki ağız arasında gidip geliyor — çıkış, dönüş yayının dışına alındı. (d) Hırsız dron ipi kesilmiş kapsülü 3.6 birimden görüyor; mıknatıs pedi devriyeden 4+ birim yukarı alınmazsa kapsülü pedde asılıyken kapıyor.
- [x] Adım 16b — **Bölüm 21 "Homecoming" (FİNAL) + bitiş sahnesi** (Emre'nin isteği, 11 Eyl 2026)
  - Rota: sağ sütunda pedden pede in (arada lazer kapısı) → balon aynı sütundan yukarı taşır (lazeri ikinci kez geçersin) → tepedeki portal seni sol sütunun dibine bırakır ve **yükselmeye devam edersin** → yan pedin hizasında balonu patlat, ped seni yana çekip yakalar → son düşüşte alttaki lazeri geç. 5 hamle, 4 lazer geçişi, 3 ped yakalaması.
  - Bitiş sahnesi: HUD sahneden çekilir, dev harflerle **MISSION COMPLETE / YOU BROUGHT BEX HOME** (harf harf iner, altın 3B yazı, altın parçacıklar) + toplanan yıldız sayısı; kapsül Bex'nun göğüs çekirdeğine emilir, Bex titreyerek **tam enerji** dolar (çekirdek 14 kat parlar, kıvılcımlar) ve sonra hızlanarak uzaya süzülüp küçülerek kaybolur (itki izi). Sesler sentez: `sfx.finale` fanfar, `sfx.charge` yükselen vınlama, `sfx.launch` kalkış. Sonunda "All levels" düğmesi.
  - Öğrenilenler: (a) mıknatıs pedleri 2.8 birimden yakın olursa alttaki, üsttekinin tuttuğu kapsülü kendine çekiyor — pedler arası en az 3.2 birim. (b) Ped ancak kapsül neredeyse tam altındayken tutabiliyor (yandan 1 birim kaçıkta yerçekimi kazanıyor); bu yüzden balon yükselirken ped kapsülü yatayda kendi hizasına çekiyor, patlatma tam o hizada yapılıyor. (c) Portal ağzı, balonla **yükselen** yoldan geçerse kapsül geri ışınlanıp döngüye giriyor — çıkış ağzı yükseliş sütununda olmamalı. (d) Test koşullarına sütun sınırı (`c.x < 4`) koymak gerekti: aynı yükseklik iki sütunda da geçildiği için dokunuş yanlış yerde tetikleniyordu.
  - Yan düzeltme: editörden oynanan kendi bölümün artık ilerlemeye yazılmıyor (eskiden son oynanan bölümün yıldızını değiştiriyordu) ve final sahnesini tetiklemiyor (`S.custom`).
- [x] Bex yeniden tasarlandı (`docs/bex-ref.png` referansı, 11 Eyl 2026): paletli kurtarma/kargo robotu — yıpranmış altın-amber gövde + koyu bronz paneller (küçük pas lekeleri), göğüste yatay amber ışık çubuğu, iki büyük tank paleti (dönen dişli göbek), iki eklemli kollar + C biçimli kanca eller, kafanın üstünde sarı-siyah tehlike şeritli tasma, onun üstünde cam kubbe (teslim edilen kapsül tam buraya oturuyor: `bexHoldPoint` = kubbe içi). Gözler kızıl ve ekranda şekil değiştiriyor: **bekliyor** = iç içe halka (yavaşça döner, göz kırpar), **mutlu** = yukarı "^^" kavis + kollar havada + kubbe fener gibi yanıp ışınlar çıkarıyor, **üzgün** = aşağı kavis + üzgün kaşlar, gövde öne eğilip çöküyor, ışıklar sönükleşiyor. Tehlike yaklaşınca gözler kızıl kızıl çakıyor (şekil değişmiyor). Sadece `js/scene.js` içindeki `bex` kurulumu ve `updateBex`/`bexFinale` değişti; GOAL, teslim algılama ve oyun mantığına dokunulmadı. Not: tehlike şeritleri referanstaki gibi kafanın üstündeki tasmada (gövde-kafa arası boşluk görünmüyor). Test: 21 seviye + 21 günlük seviye 3 yıldız, konsol hatası yok.

- [x] Seviye kilidi geri açıldı (11 Eyl 2026): test için `js/save.js` içinde `isUnlocked()` hep `true` dönüyordu; bölümler yeniden sırayla açılıyor (bir önceki bölüm en az 1 yıldızla bitince sonraki açılır). `docs/bex-ref.png` referans görseli de depoya eklendi.

- [x] **Adım 17a — Ana menü ekranı** (11 Eyl 2026): oyun artık doğrudan Bölüm 1'e değil, bir açılış menüsüne açılıyor. Arkada Bölüm 1 sahnesi donmuş halde durur (`S.game.state = 'menu'` → fizik işlemez), üstünde hafif bulanık cam katman. İçerik: dönen turkuaz/altın halka içinde magenta çekirdek (kapsül rozeti, saf CSS), dev 3B **CAPSULE** yazısı (harf harf iner), "cut the ropes · bring the capsule home" alt yazısı, **PLAY/CONTINUE** (kaldığın bölümü adıyla gösterir), **Daily challenge** (tarih + kazanılan yıldız), **Levels** (kaç bölüm bitti) ve **Editor** düğmeleri, en altta toplam yıldız sayacı + ses aç/kapa. Seviye ekranına **Menu** düğmesi eklendi; menüden açıldıysa **Close** de menüye döner. Ses düğmesi menüde ve HUD'da aynı anda güncellenir. Yeni dosya yok: `index.html` + `css/ui.css` + `js/ui.js` (showMenu/hideMenu/continueIndex) + `js/main.js` (openMenu). Test: 21 bölüm + 21 günlük bölüm 3 yıldız, konsol hatası yok.

- [x] **Adım 17b — Müzik** (11 Eyl 2026): `js/audio.js` içinde sentezlenen döngü müziği (ses dosyası yok). Tek akor dizisi **Am – F – C – G**, 76 BPM, her akor bir ölçü; menüde ve oyunda aynı döngü çalar, sadece doku değişir: **menü** = geniş ped + akan arpej (ses .20), **oyun** = seyrek ve daha sessiz (ses .13) ki kesme/yıldız sesleri önde kalsın. Ped üç sesli triangle + hafif detune (genişlik) ve bir oktav üstünde sine parıltı; alçak geçiren süzgeç 2.6 kHz; uzay hissi için geri beslemeli kısa gecikme (delay .58 sn, geri besleme .34). Zamanlama `setInterval(60ms)` ile 0.25 sn ileriye nota kuran klasik Web Audio zamanlayıcı (render döngüsünden bağımsız, takılma yok). Müzik `sfx` ile aynı master'a bağlı → **tek ses düğmesi ikisini de kapatır**. Tarayıcı kuralı gereği ilk dokunuşta başlar; sekme arka plana alınınca hem ses hem zamanlayıcı durur (pil), dönünce geri gelir; final sahnesinde susup fanfarı öne bırakır. `sfx.core()` eklendi (müzik motoru aynı ctx/master'ı kullansın diye). Test: 21 bölüm + 21 günlük bölüm 3 yıldız, konsol hatası yok; nota üretim hızı ölçüldü (menü 4.1/sn, oyun 3.2/sn, sekme gizliyken 0).

- [x] **Müzik yeniden yazıldı — dijital uzay** (11 Eyl 2026, Emre: "ses çok kısık, uzay temalı dijital bir müzik olabilir"): ambiyans ped yerine **104 BPM, 16'lık arpejli synth**. Aynı Am–F–C–G ilerlemesi ama sesler değişti: süzgeç zarflı **testere bas** (kesme 1100→220 Hz, Q 8 — o "dijital" dalış sesi), **kare dalga arpej** 16 adımlık yükselip inen desende (4200→1300 Hz), üç detune testereden **geniş ped**, menüde **kick** (150→42 Hz sinüs) + **hi-hat** (8 kHz üstü kısa gürültü) ve iki ölçüde bir uzak **sinyal blip'i**. Uzay yankısı için noktalı 8'lik geri beslemeli gecikme. Oyun dokusunda vuruş yok, arpej 8'lik ve daha sakin.
  - **Ses yükseltildi**: master 0.5 → **0.75** (`VOL` sabiti) ve master çıkışına **limiter** eklendi (DynamicsCompressor, eşik −3 dB, oran 14) — müzik ve oyun sesleri üst üste binince çatırtı olmasın. Müzik ayrıca kendi sıkıştırıcısından geçiyor. Ölçülen tepe seviye: menü **0.86**, oyun **0.51** (1.0 = kırpma sınırı); eskiden 0.27/0.22 idi.
  - Ölçüm yöntemi: sayfada limiter çıkışına `AnalyserNode` takılıp tepe genlik okundu; müzik ayrıca `MediaRecorder` ile kaydedilip dinlendi.

- [x] **Ses dengesi** (11 Eyl 2026, Emre: "müzik menüde bu tonda çalsın, oyun oynanırken daha düşük tona geçsin, oyun içi sesler daha yüksek çıksın"): menü müziği aynen bırakıldı; oyun parçasına `oct: -1` (arpej ve ped bir oktav aşağı) ve `bright: 0.5` (tüm süzgeç kesim noktaları yarıya → koyu/boğuk ton) eklendi, sesi de düşürüldü. Oyun sesleri yükseltildi: **yıldız** (üçüncü bir harmonik eklendi), **kazanma** (her notaya oktav üstü eşlik), **kayıp** ve **kapsül kırılması** (alçak testere gümbürtüsü eklendi).
  - Ölçülen tepe seviyeler: menü müziği **0.86**, oyun müziği **0.26**, yıldız **0.42**, kayıp **0.46**, kazanma **0.53**, kırılma **0.80** — yani oyun içi sesler müziğin 1.6–3 katı, hiçbiri 1.0'ı (kırpma) geçmiyor.
  - Ölçüm tuzağı (not): oyun müziğinin seviyesini geçişten hemen sonra ölçmek yanıltıyor — menü pedi (2.2 sn) ve gecikme kuyruğu (~3 sn) hâlâ çalıyor. Ölçüme geçişten **5 sn sonra** başlamak gerekti.

- [x] **Menü: otomatik ses başlatma + "BEX" yazısı** (11 Eyl 2026, Emre: "menüde müzik direkt başlamıyor, tıklamam gerekiyor" ve "'home' yerine BEX yazsak"):
  - Alt yazı artık **"Cut the ropes · bring the capsule to BEX"**; BEX altın renkte ve harf aralıklı. Satır dengeli bölünsün diye `#menuTag`'e `max-width:290px` + `text-wrap:balance`.
  - Ses: tarayıcılar (Chrome/Safari) sesin kullanıcı dokunmadan başlamasını **yasaklıyor** — bu bizim hatamız değil, kaldırılamaz. Yapılan: ilk 2 saniye boyunca 250 ms'de bir `ctx.resume()` kendiliğinden denenir; **ana ekrana eklenmiş PWA'da ve Android uygulamasında (Adım 18) izin veriliyor ve müzik dokunmadan başlıyor** (izinli ortamda doğrulandı: hiç dokunmadan 52 nota çalındı). Tarayıcıda izin çıkmazsa menüde küçük, nabız gibi yanıp sönen bir ipucu belirir: "♪ Tap anywhere to turn the sound on" — ilk dokunuşta kaybolur, sessize alınmışsa hiç çıkmaz. Dinleme kancası `audioState.ok` / `audioState.onchange`; dokunuş dinleyicileri `pointerdown`, `touchstart`, `keydown` olarak genişletildi.

- [x] **Adım 18a — Android projesi kuruldu ve ilk APK derlendi** (12 Eyl 2026)
  - Kurulanlar: Android Studio (2026.1.4.7), **Temurin JDK 21** (Android Studio'nun kendi JDK 25'i Gradle 8.14 ile çalışmıyor — bu yüzden ayrı JDK şart), Android SDK (platform 36, build-tools 36.0.0, platform-tools/adb), lisanslar kabul edildi.
  - `npm install @capacitor/core @capacitor/cli @capacitor/android` (8.5.2) → `npm run build` → `npx cap add android`. Hazır `capacitor.config.json` kullanıldı (appId `com.emre.capsule`, webDir `dist`).
  - `AndroidManifest.xml`: uygulama **dikeye kilitlendi** (`android:screenOrientation="portrait"`) — oyun 9:16, yatayda zaten "ROTATE" uyarısı çıkıyordu.
  - `android/gradle.properties`: `org.gradle.java.home` = Temurin 21 yolu (Android Studio da bunu kullanır, aksi halde JDK 25 ile derleme patlıyor). `android/local.properties`: `sdk.dir` (git'e girmez).
  - `android/` klasörü artık sürüm takibinde (kök `.gitignore`'dan çıkarıldı) — manifest düzenlemesi ve ikonlar kaybolmasın diye. Capacitor'ın kendi `android/.gitignore`'u derleme çıktılarını ve kopyalanan web dosyalarını zaten dışarıda bırakıyor.
  - Çıktı: `android/app/build/outputs/apk/debug/app-debug.apk` (4,4 MB), `gradlew assembleDebug` BUILD SUCCESSFUL.
  - Tuzaklar (not): (a) Yeni Android CLI paket adlarında `;` yerine `/` kullanıyor (`platforms/android-36`), eski `sdkmanager "platforms;android-36"` yazımı "Package not found" veriyor. (b) `gradlew` betiğinin kendisi `JAVA_HOME` ister; `org.gradle.java.home` yalnız Gradle sürecine geçerli.

- [x] **Adım 18b — telefonda doğrulandı + iki ekran düzeltmesi** (12 Eyl 2026)
  - Gerçek cihaz: Samsung Galaxy M34 5G (SM-M346B2), Android 16, 1080×2340. APK `adb install` ile kuruldu; menü açıldı, Bölüm 1 oynandı: ip kaydırmayla kesildi, 3 yıldız toplandı, **PERFECT! / FLAWLESS RUN** kartı çıktı. Fizik, dokunma, kayıt ve kart gerçek cihazda doğru çalışıyor; çökme ya da konsol hatası yok.
  - **Düzeltme 1 — HUD çakışması**: uzun bölüm adları ("LEVEL 1 · FIRST DELIVERY") iki satıra kırılınca alt satır, üstten sabit 58 px'e konmuş yavaşlatma enerji çubuğunun (`#slowbar`) altında kalıyordu (üstü çizilmiş gibi görünüyordu). Çubuk `index.html`'de `#hud`'un içine son çocuk olarak alındı ve CSS'te `position:fixed` yerine `margin-top:6px` ile akışa sokuldu — artık yazı kaç satır olursa olsun çubuk hep altında.
  - **Düzeltme 2 — tam ekran (immersive)**: Android 16 uygulamaları kenardan kenara açtığı için durum ve gezinme çubukları sahnenin üstüne biniyordu. `MainActivity.java` içinde `WindowCompat` + `WindowInsetsControllerCompat` ile sistem çubukları gizlendi (`BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE` — kenardan kaydırınca geçici olarak gelirler) ve `onWindowFocusChanged`'de yeniden gizleniyor (bildirim panelinden dönünce geri gelmesin diye).
  - Test: `npm test` — 21 bölüm + 21 günlük bölüm 3 yıldızla geçti.

- [x] **Adım 18c — uygulama ikonu + açılış ekranı** (12 Eyl 2026)
  - Kaynak görsel Emre'den geldi: kapsülü havaya kaldırmış Bex, uzay arka planı, altın çerçeve (1254×1254). Depoda `docs/icon-src.png` (public/ içinde bırakılsaydı 2,1 MB'lık haliyle APK'ya da girecekti).
  - **Uyarlanabilir ikon**: ön katman 108dp tuvalde görselin **%72**'si, arka plan `#0B1030`. Neden küçültüldü: Android ikonu daire/yuvarlak kare maskeyle kırpıyor ve yalnız ortadaki 72/108'lik alanı garanti gösteriyor; görsel kenardan kenara konsaydı paletler ve kaldırdığı kapsül kesilecekti. Boyutlar mdpi→xxxhdpi (108/162/216/324/432) üretildi; Android 7 için eski kare + yuvarlak ikonlar da (48→192) yenilendi.
  - **Açılış ekranı**: `drawable*/splash.png`'lerin hepsi yeniden çizildi (dikey gradyan `#231a4d`→`#0b1030`, ortada görselin kısa kenarın %52'si kadarı) — eskisi beyaz zeminde Capacitor logosuydu. Android 12+ kendi sistem açılış ekranını kullandığı için `styles.xml`'e ayrıca `windowSplashScreenBackground` (oyun zemini), `windowSplashScreenAnimatedIcon` (@mipmap/ic_launcher) ve `postSplashScreenTheme` eklendi.
  - **PWA**: `icon-192.png` / `icon-512.png` yeni görselle yenilendi; manifest'te "any maskable" ikiye ayrıldı — telefon ana ekranında kırpılan sürüm için paylı `icon-maskable-512.png` eklendi.
  - Telefonda doğrulandı: açılışta Bex'lu yuvarlak kare açılış ekranı çıkıyor, uygulama çekmecesinde ikon doğru maskeleniyor (Bex tam görünüyor).
  - Üretim betikleri (tek seferlik, depoda değil): `make-icons.ps1` / `make-splash.ps1` — System.Drawing ile ölçekleme.

- [x] **Adım 18d — imzalı yayın sürümü (APK + AAB)** (12 Eyl 2026) — **Adım 18 ve yol haritası tamamlandı**
  - İmzalama anahtarı: `android/capsule-release.jks` (PKCS12, RSA 4096, alias `capsule`, 10000 gün). Parolayı Emre kendi PowerShell penceresinde girdi — `android/make-keystore.ps1` parolayı `Read-Host -AsSecureString` ile alıyor, böylece konuşmaya/geçmişe yazılmıyor. Anahtar ve `keystore.properties` `android/.gitignore`'da; ikisi de yedeklenmeli, kaybolursa mağazadaki uygulama bir daha güncellenemez.
  - `app/build.gradle`: `keystore.properties` varsa okuyup `signingConfigs.release`'i kuruyor ve release derlemesine bağlıyor; dosya yoksa derleme yine çalışıyor (sadece imzasız kalıyor) — başka bir bilgisayarda depo çekildiğinde patlamasın diye.
  - Çıktılar: `Capsule-1.0.apk` (8,6 MB, telefona doğrudan kurulur) ve `Capsule-1.0.aab` (8,4 MB, Play Store'a yüklenir) — depo klasörünün bir üstünde. İmza doğrulandı: `apksigner verify` → CN=Capsule, SHA-256 85f53d4d…
  - Telefonda doğrulandı: hata ayıklama sürümü kaldırılıp imzalı sürüm kuruldu, Bölüm 1 oynandı ve 3 yıldızla bitti (menüde CONTINUE · LEVEL 2, 1/21 bölüm, ★3/63).
  - Tuzak (not): ekran görüntüsü siyah çıkarsa panik yok — telefonun ekranı uyumuşsa `screencap` siyah verir, uygulama arkada çalışmaya devam eder. `adb shell input keyevent KEYCODE_WAKEUP` ile uyandırıp tekrar bakmak gerekiyor.
  - `versionCode` 1 / `versionName` 1.0. Mağazaya her yeni yüklemede `versionCode` bir artmalı (`android/app/build.gradle`).

- [x] **Proje künyesi ve yayın rehberi** (12 Eyl 2026, Emre'nin isteği): `docs/proje-ve-yayin-rehberi.md` — oyunun tanıtımı (mekanikler, 21 bölüm, içerik), teknik künye (Three.js 0.160 / Vite 5 / Capacitor 8.5.2, ~2.600 satır, minSdk 24–targetSdk 36) ve **ilk kez uygulama yayınlayacak biri için adım adım Google Play rehberi**: hesap açma ve 25 $ ücret, bireysel hesaplarda 12 testçi × 14 gün kapalı test zorunluluğu, hazırlanacak metin/görsel ölçüleri, gizlilik politikası, Play App Signing'in ne olduğu, AAB yükleme, güncelleme akışı (`versionCode`), sık yapılan hatalar ve Play dışı dağıtım (doğrudan APK / PWA).

- [x] **Play Store ekran görüntüleri** (12 Eyl 2026, Emre'nin isteği): `tools/screenshots.mjs` (`npm run shots`) — `dist/` üzerinden 7 kare üretir, `docs/store/` içine yazar. Hepsi 1080×1920 PNG (tam 9:16; Play'in "uzun kenar kısa kenarın 2 katını geçmesin" kuralına uyar), 0,3–0,8 MB.
  - Kareler: ana menü · bölüm seçme · Bölüm 5 (lazer yanarken) · Bölüm 13 (mini gezegen) · Bölüm 8 (portal) · "PERFECT! / FLAWLESS RUN" kartı · final "MISSION COMPLETE".
  - Menüde ilerleme dolu görünsün diye kayıt tohumlanıyor (10 bölüm 3 yıldız); ses açık bırakılıyor ki hoparlör simgesi üstü çizili çıkmasın.
  - Tuzak (not): harf harf inen yazılar (`.letters .ch`, 45 ms arayla, ~1,25 sn) kare alınırken yarım kalıyordu. Kart karesinde bekleme 2,3 sn'ye çıkarıldı; Bölüm 13 kesimden ~1 sn sonra bittiği için oradaki "STAR COLLECTED!" balonu o kare boyunca gizleniyor (geçici bildirim; HUD'daki yıldız sayacı zaten doğruyu gösteriyor).

- [x] **Adım 19a — Evren 2 altyapısı + Bölüm 22-28** (12 Eyl 2026, Emre'nin isteği: "21'den sonra başka bir evrende devam etsin, en az 50 bölüm olsun"):
  - `js/levels.js` içine **CHAPTERS** eklendi: her evrenin kendi göğü (`sky`/`fog`/`dust`) ve kapanış metni var. Evren 1 "Home orbit" (1-21, lacivert), Evren 2 "Ember reach" (22-, kızıl/erik).
  - `js/scene.js`'e `setBackdrop()` — gök, sis ve yıldız tozu evren değişince yeniden boyanır (mesh kurulumu aynı kalır, bölüm değiştirmek bedava).
  - 21. bölümün finali artık **bölüm sonu**: aynı sahne (Bex enerjisini doldurup uçuyor) ama metin devamı kuruyor ve düğme "Next chapter" → 22'ye geçiyor. Son evrenin sonunda düğme menüye döner.
  - Yeni bölümler: 22 First light (ped+lazer), 23 Ember drift (jet+dron), 24 Twin gates (iki portal), 25 Thief's alley (ped+dron+diken), 26 Slow burn (balon+lazer+diken), 27 Long way down (gezegen+diken), 28 Ember gate (ped+portal+lazer).
  - `npm test`: 28 bölüm + 21 günlük = **49 test, hepsi 3 yıldız**.
  - Yeni araç `tools/probe.mjs`: bir bölümü verilen planla oynayıp kapsülün yolunu satır satır yazar (`node tools/probe.mjs 23 '[["cut",0,"true"]]'`). Bölüm tasarlarken neden kaybedildiğini görmek için.
  - **Tasarım tuzakları (yaşandı, not edildi):**
    - Mini gezegen, düşüş hattına **3,5 birimden yakınsa** kapsülü kendi üstüne çekip kırıyor. Kanıtlanmış mesafe: Bölüm 13'teki gibi ~3,6 birim.
    - Manyetik ped, **1,5 birimden uzun** düşüşte kapsülü yakalayamıyor; kapsül pedin içinden geçip gidiyor. Ped düşüşü kısa tut (1,0-1,2).
    - Gezegenin çekimi pedin tutuşunu yeniyor — ikisini aynı hatta koyma.
    - Balonla lazerin **iki kez** geçildiği bölümde (çıkış + iniş) karanlık aralık, iki geçişin toplam süresinden bol olmalı; yoksa test bazen geçip bazen kalıyor.
    - Hırsız dron, uçuş hattına yakın devriye atarsa kapsülü kapıp dünya dışına taşıyor (kayıp). Devriyeyi hattın kenarına al, kesimi dronun **uzaklaştığı** ana bağla.

- [x] **Adım 19b — Bölüm 29-35** (12 Eyl 2026): 29 Dead drop (portal+diken), 30 Pad ladder (pedden pede+lazer), 31 Crossfire (iki lazer), 32 Gravity lane (gezegen+lazer), 33 Night shift (portal+dron), 34 Ember climb (balon+jet+diken), 35 Ember lock (ped+gezegen+lazer). 7 bölümün 5'i ilk denemede geçti — Adım 19a'daki tuzak listesi işe yaradı.
  - Yeni tuzaklar: **portal çift yönlü** — çıkış ağzı düşüş hattının üstündeyse kapsül ters yönden girip kayboluyor. Gezegen menzili başlangıç noktasını kapsamalı (Bölüm 27'deki oran: uzaklık ~4,8 / menzil 4,6). Pedden bırakırken kapsül tam yerleşmemişse yol her seferinde biraz kayıyor — test planında tolerans dar tutulmalı (`< 0.08`).
  - Yıldız/Bex yerleştirirken önce `tools/probe.mjs` ile kapsülün gerçek yolu ölçülüp öyle konuluyor.

- [x] **Adım 19c — Bölüm 36-42** (12 Eyl 2026): 36 Relay (ped+iki portal), 37 Ember run (jet+ped+dron), 38 Dark beat (üç lazer), 39 Deep well (gezegen+dron), 40 Ferry line (balon+jet+lazer), 41 Gate keeper (ped+portal+lazer), 42 Rock garden (iki katlı diken labirenti+portal). 7'nin 6'sı ilk denemede geçti.
  - Yeni tuzak: hırsız dron **pedde bekleyen** kapsülü de fark ediyor (algılama 3,6 birim, devriye çizgisinden her yöne). Ped kullanılan bölümde devriye çizgisi pedden 3,6 birimden uzak olmalı, yoksa oyuncu bırakmayı beklerken dron gelip kapsülü kaçırıyor.

- [x] **Adım 19d — Bölüm 43-50 + "TO BE CONTINUED"** (12 Eyl 2026): 43 Gauntlet (lazer+iki sıra diken), 44 Split second (farklı saatli iki lazer), 45 Ember chain (üç portal), 46 High wire (balon+lazer+diken), 47 Blind spot (portal+dron+diken), 48 Crosswind (jet+ped+lazer), 49 Last gate (ped+portal+iki lazer), 50 **Ember's end** (ped → geçit → ped → yerçekimi kuyusu).
  - 50'yi bitiren "CHAPTER TWO · FINAL DELIVERY / **TO BE CONTINUED** / BEX FLIES ON" ekranını görüyor; düğme menüye döner. Evren 2 yıldız toplamı 87 (29 bölüm × 3).
  - **En önemli yeni tuzak:** manyetik ped bırakıldıktan **sonra da** 2,8 birimlik alanı içinde kapsülü frenliyor (`magnetDrag`). Bu alanın içine lazer koyulursa kapsül ışının içinde sürünüyor ve zamanlama ne olursa olsun yanıyor. **Kural: lazer, pedin y'sinden en az 2,8 birim aşağıda olmalı.** (30, 48 ve 50 bu yüzden yeniden düzenlendi.)
  - Pedden bırakma anı, kapsül tam durduktan sonra olmalı (`Math.abs(c.y - c.py) < 0.004`); yoksa yol her turda kayıp yıldız ıskalatıyor.
  - **Adım 19 tamamlandı: 50 bölüm, iki evren.** `npm test` → 50 bölüm + 21 günlük = **71 test, hepsi 3 yıldız**.

- [x] **Sürüm 1.1 paketlendi** (12 Eyl 2026): 50 bölümlük oyun Android'e alındı. `versionCode` 1 → **2**, `versionName` 1.0 → **1.1** (`android/app/build.gradle`).
  - Akış: `npm run build && npx cap copy android` → `android/gradlew assembleRelease bundleRelease`.
  - Çıktılar depo klasörünün bir üstünde: **`Capsule-1.1.apk`** (8,6 MB, telefona doğrudan kurulur) ve **`Capsule-1.1.aab`** (8,4 MB, Play Store'a yüklenir). 1.0 dosyaları da duruyor.
  - İmza 1.0 ile **aynı anahtar** (SHA-256 85f53d4d…) — mağazadaki uygulama bu paketle güncellenebilir.
  - Telefona `adb install -r` ile kuruldu, kurulu sürüm versionCode=2 / versionName=1.1 olarak doğrulandı. Aynı imza + artan versionCode olduğu için oyuncunun ilerlemesi (localStorage) silinmiyor.

- [x] **Sürüm 1.2 — service worker önbellek hatası düzeltildi** (12 Eyl 2026, Emre: "yüklemeyi göremiyorum, 21 seviye var"):
  - **Hata:** `public/sw.js` dosyaları *önce önbellekten* sunuyordu ve önbellek adı (`capsule-v1`) sabitti. Yeni APK telefona kurulsa bile uygulama eski dosyaları açıyordu. Bu haliyle **mağazadan gelecek her güncelleme de oyuncuya görünmezdi** — yayına çıkmadan yakalandığı iyi oldu.
  - **Düzeltme 1 (`js/main.js`):** Capacitor uygulamasında service worker artık hiç kaydedilmiyor — dosyalar zaten cihazda. Ayrıca eski sürümlerden kalan kayıt ve önbellek temizleniyor, böylece takılı kalmış kurulumlar kendini toparlıyor.
  - **Düzeltme 2 (`public/sw.js`):** web/PWA sürümünde sayfa (navigate) artık **önce ağdan**, olmazsa önbellekten geliyor. Hash'li dosyalar önbellekten sunulmaya devam ediyor.
  - **Düzeltme 3 (`vite.config.js`):** `sw-build-stamp` eklentisi önbellek adına her derlemede damga basıyor (`capsule-20260912082212`). Eskiden "yeni sürümde elle v2 yaz" adımı vardı; unutulduğu için bu hata oluştu, artık o adım yok.
  - Telefonda doğrulandı: kurulumdan sonra **ilk açılışta hâlâ eski sürüm** görünüyor (eski SW o açılışta yenisini indirip önbelleği siliyor), **ikinci açılışta** menü "21 / 50 DONE · CONTINUE LEVEL 22 · ★ 58/150" oldu ve Bölüm 22 kızıl gökle açıldı. Oyuncunun ilerlemesi korundu.
  - Ayrıca testte arada düşen iki bölüm sağlamlaştırıldı: **37** (dron devriyesi kısaltılıp yavaşlatıldı), **48** (ışının karanlık aralığı bollaştırıldı), **35** (pedden bırakma + uzun kuyu eğrisi her turda biraz farklı yol veriyordu → Bölüm 27'nin kararlı "ipten düş + kuyu" kalıbına geçildi). 4 tur üst üste 50/50.
  - `versionCode` 3 / `versionName` 1.2. Çıktılar: **`Capsule-1.2.apk`**, **`Capsule-1.2.aab`** (1.1 dosyaları silindi — o sürümde hata vardı).

- [x] **Arayüz: kumanda çubuğu + kart kapatma tuşu** (12 Eyl 2026, Emre'nin isteği: "next level penceresi açıkken sağdaki butonlara basamıyorum; ses/yenile/seviyeler Bex'nun altında güzel butonlar olsun"):
  - **Sorun:** `#panel` (bitiş kartı) tüm ekranı kaplayıp dokunuşları yuttuğu için sağ kenardaki üç butona basılamıyordu.
  - Üç buton (`▦ Levels`, `↻ Restart`, `🔊 Sound`) sağ kenardan alınıp **Bex'nun altında ortalanmış cam bir çubuğa** (`#dock`) taşındı; yuvarlak düğmeler, hafif bulanık zemin.
  - Çubuk `z-index:4` ile **kartın üstünde** duruyor → kart açıkken bile basılabiliyor (testte doğrulandı). Seviye ekranı (5), menü (8), final (12) ve editör (30) çubuğun üstünde kalır; menü/final açıkken çubuk da gizlenir.
  - Bitiş kartına **X kapatma tuşu** (`#cardClose`) eklendi — kart kapanıp sahne açıkta kalıyor.
  - İpucu balonu çubuğun üzerinde duruyor (3,8 sn sonra kayboluyor, `pointer-events:none` olduğu için altındaki çubuk basılabilir kalıyor); ikonlar arkadan görünmesin diye zemini matlaştırıldı.
  - Ölçüldü: telefon oranında (9:19,5) ipucu 732-790, çubuk 798-866 px; Bex'nun üstüne binmiyor.

- [x] **Sürüm 1.4 — oynanış geri bildirimi, öğretici ve istatistik** (12 Eyl 2026, Emre'nin oynayarak verdiği notlar):
  - **Bölüm düzenlemeleri:** 22 (iki ışın + dikenler) · 23 Bölüm 4'e benziyordu → yeni "Sky gate" (balon + çift yönlü geçit; uzaktaki yıldızı alıp aynı geçitten geri dönüyorsun) · 29 (dron) · 32 (ikinci ışın + dikenler) · 42, 43 (dron) · 44 (balon **ilk yıldızla** alınıyor + dron; dron balonu kovaladığı için dronu sersemletmek gerekiyor) · 45 (son düşüşte ışın) · 47 (geçit çıkışında ışın) · 48 (Bex'nun yanına dron) · 50 (dron + dikenler).
  - **46 bir hata değildi, fazla affediciydi:** ışın 0,9 sn yanık / 3,1 sn sönüktü (zamanın %78'i zararsız) — bu değerleri test kararlılığı için ben koymuştum. Işın son düşüşe alınıp gerçek tehdit yapıldı.
  - **Öğretici (Bölüm 1):** ipin üzerinde kaydırmayı gösteren el simgesi (`#tutor`, dünya koordinatından ipe oturtuluyor). Bölüm 1 ilk kez bitince bir daha çıkmaz; parmak ekrandayken gizlenir.
  - **İstatistik — Firebase yerine cihazda:** `js/stats.js` + gizli ekran (ana menüde yıldız sayacına 5 dokunuş). Bölüm bölüm deneme/kayıp/süre, en çok takılınan üstte ve kırmızı; "Copy" ile metin olarak kopyalanıp gönderilebilir. Üçüncü taraf yok → gizlilik politikası ve Play "Veri güvenliği" beyanı gerekmiyor. (Emre'ye soruldu, Firebase olmazsa olmaz değil dedi.)
  - **Yol boyunca çıkan iki hata:** menü arka planı için yüklenen Bölüm 1 istatistiklere sahte "deneme" yazıyordu; istatistik kartı uzun bölüm adlarında ekrandan taşıyordu. İkisi de düzeltildi.
  - Tasarım kuralları CLAUDE.md'ye yazıldı (ped alanı–ışın mesafesi, karanlık faza varışın ortalanması, iki kez geçilen ışın, dronun balonu yakalaması vb.). `tools/probe.mjs` artık dron konumu/modu ve ışın sayacını da yazıyor.
  - `npm test`: **71/71**, dört tur üst üste 50/50. Sürüm 1.4 (versionCode 5).

- [x] **Sürüm 1.5 — telefonda görülen iki kusur** (12 Eyl 2026): 1.4'ü telefona kurup bakınca çıktı.
  - Uzun bölüm adı ("LEVEL 50 · EMBER'S END") iki satıra düşüp ortadaki yıldız sırasına giriyordu. Butonlar kumanda çubuğuna taşındığı için **sağ üst köşe boşalmıştı** — yıldızlar oraya alındı, başlığa yer açıldı (`max-width` 40% → 58%). Artık çakışma yok.
  - Öğretici el, Bölüm 1'i çoktan bitirmiş oyuncuya da çıkıyordu (kayıtta `tutorDone` yoktu). Koşula `!progress.done0` eklendi: bölümü daha önce bitirmiş olan hiç görmez.
  - Sürüm 1.5 (versionCode 6), telefona kurulup doğrulandı.

- [x] **Sürüm 1.6 — Bölüm 50 ışınlarla yeniden kuruldu** (12 Eyl 2026, Emre: "50'yi daha zor yap, ışınlar kullan"):
  - Eski hali ped → geçit → ped → kuyu idi. Oraya ışın konamıyordu: **manyetik ped bırakıldıktan sonra kapsülü kendi 2,8 birimlik alanında frenliyor**, kapsül ışına yavaş girip zamanlamadan bağımsız yanıyordu (1.4'te yaşandı).
  - Çözüm: ışınlar **kısmi genişlikte** olabiliyor (uçlar `a`–`b`). Her ışın yalnızca kendi şeridini kesiyor → pedlere gerek kalmadı, "sürünme" sorunu tamamen ortadan kalktı.
  - Yeni kurgu — **tek kesim, üç ışın**: 1. şerit (x=3.0) ipten düşüş → ışın A (9.8) → ışın B (6.6) → geçit; 2. şerit (x=7.4) geçit çıkışı → iki diken arası → ışın C (6.4) → Bex.
  - Üç ışının yanma süreleri farklı (1,2/1,8 · 1,4/1,6 · 1,0/2,0) ama **aynı sayacı paylaşıyorlar**, yani tek kesim anı üçünü birden belirliyor. Ölçüldü: kesimden varış 0,48 / 0,71 / 1,10 sn; üç karanlık fazın kesiştiği ortak pencere 1,0–1,3.
  - `npm test` 71/71, dört tur üst üste 50/50. Sürüm 1.6 (versionCode 7), telefona kuruldu.

- [x] **Kahramanın adı değişti: Roko → BEX, oyunun adı "BEX: Capsule Mission"** (12 Eyl 2026, Emre'nin isteği):
  - Gerekçe: "Roko" adı oyun dünyasında sık geçiyor; ayrıca **Roku markasına bir harf uzaklıkta** — mağaza kaydı için gereksiz risk.
  - 169 yerde değişti: oyuncunun gördüğü metinler (menü, kartlar, final, bölüm ipuçları, editör), değişken/sınıf adları (`bexHoldPoint`, `updateBex`, `.bexDots` …) ve yorumlar. `docs/roko-ref.png` → `docs/bex-ref.png`.
  - **Bu günlükteki eski kayıtlarda da isim BEX olarak güncellendi** ki ileride okuyan karışmasın; o dönemde adı Roko'ydu.
  - Uygulama adı: manifest ve mağaza kaydı **"BEX: Capsule Mission"**, telefonda simgenin altındaki etiket kısa olsun diye **"BEX"** (`strings.xml`).
  - Menü: büyük **BEX** logosu, altında **CAPSULE MISSION**. HUD'da kısa "BEX".
  - Öne çıkan görsel ve ekran görüntüleri yeni kimlikle yeniden üretildi.

- [x] **KAPANDI — telefonda ilerleme geri gitti mi?** (Emre denedi: kaydetmede sıkıntı yok, kendisinden kaynaklanmış.) Eski not: (12 Eyl 2026): Sürüm 1.4 kurulduğunda menüde "50/50 · ★144/150" yazıyordu; 1.7 kurulduğunda aynı ekranda "21/50 · ★58/150" (yani 1. evren sonu hali) görünüyor.
  - Kodda ilerlemeyi silen yer **yok**: `js/save.js` sadece okuyup yazıyor, service worker temizliği (`js/main.js`) yalnızca Cache API'ye dokunuyor, localStorage'a değil.
  - İki ihtimal: (a) Emre test için kendisi sıfırladı, (b) `android:allowBackup="true"` ile Android otomatik yedeklemesi eski veriyi geri yükledi.
  - **Ayırt etme yolu:** bir bölüm oyna, yıldız sayısını not et → uygulamayı görev listesinden tamamen kapat → yeniden aç. Sayı duruyorsa sorun yok.
  - (b) çıkarsa mağazaya çıkmadan önce çözülmeli (oyuncu ilerlemesini kaybeder). Emre denedikten sonra netleşecek.

- [x] **Ara film malzemesi hazırlandı** (12 Eyl 2026, Emre'nin isteği: 21-22 arasına kısa animasyon, videoyu kendisi yapacak):
  - `docs/anim-kit/` — saydam zeminli nesne kesitleri (bex, capsule, star, portal, planet, balloon, spike), iki evrenin 1080×1920 göğü, saydam BEX logosu.
  - `docs/anim-kit/ARA-FILM.md` — 12 sahnelik senaryo, teknik ölçüler (1080×1920, 12-18 sn, 4 MB altı), renk kodları, hangi sahnede hangi dosya.
  - Yeni araçlar: `tools/animkit.mjs` (bölüm verisindeki koordinatlardan nesne kesiti), `tools/cutout.py` (zemini kenardan taşırma ile ayırır — parlaklık eşiği robotun koyu hatlarını da siliyordu), `tools/logoshot.mjs`, `tools/logo.html`.
  - `window.__capsule.w2s` kancası eklendi (dünya → ekran; kesitleri bölüm koordinatından hesaplamak için).
  - **Hırsız dron pakete girmedi:** devriyede hareket ettiği için ölçümle çekim arasında kayıyor, temiz kesit vermiyor. Ara film için gerekli değil.
  - Video hazır olunca oyuna bağlanacak: 21'in kapanışından sonra tam ekran, "Skip" düğmeli, bir kez izlenince bir daha çıkmayacak.

- [x] **Ara film oyuna bağlandı** (12 Eyl 2026): Emre videoyu kendi hazırladı (`generated_video.mp4` → `public/cutscene-1.mp4`).
  - Gelen video: **10,04 sn · 416×752 · sesli · 2,15 MB**. Süre, ses ve boyut hedeflere uygun. **Çözünürlük düşük**: 1080 genişlikteki telefonda 2,6 kat büyütülüyor, yumuşak görünüyor — aynı projeden 1080×1920 dışa aktarılırsa çözülür (Emre'ye söylendi).
  - `js/cutscene.js` + `#cut` katmanı: 1. evren kapanışında "Next chapter"a basınca tam ekran oynar, sağ üstte **Skip**, bir kez izlenince bir daha çıkmaz (`progress.cut0`).
  - **Oyun asla takılmaz:** video hata verirse, 30 sn'yi aşarsa ya da *oynuyor görünüp ilerlemezse* (çözücü yoksa böyle olur) 3 sn sonra kendiliğinden Bölüm 22'ye geçer.
  - Telefon sesli otomatik oynatmayı engellerse sessize düşüp yine oynar.
  - Doğrulandı: akış testte baştan sona çalıştı (kapanış → film → Skip → Bölüm 22, bayrak kaydedildi). Başsız Chromium H.264 çözemediği için oynatma orada doğrulanamadı; telefonda donanım çözücü var (`c2.exynos.h264.decoder`), video APK içinde (`assets/public/cutscene-1.mp4`).
  - APK 8,6 MB → **10,7 MB**. Sürüm 1.8 (versionCode 9).

- [x] **Ara film oyundan kaldırıldı** (12 Eyl 2026, Emre'nin isteği): Bölüm 21 → 22 geçişinde artık video oynamıyor.
  - Silinenler: `js/cutscene.js`, `public/cutscene-1.mp4` (2,15 MB), `#cut` katmanı (index.html) ve CSS'i.
  - `js/main.js`'teki "Next chapter" düğmesi filmden önceki haline döndü: doğrudan Bölüm 22'yi yüklüyor (`progress.cut0` bayrağı artık okunmuyor).
  - Malzeme duruyor: `docs/anim-kit/` (senaryo + saydam PNG'ler) ve `tools/animkit.mjs` · `tools/cutout.py` · `tools/logoshot.mjs`. Film ileride geri istenirse yeniden bağlanabilir.
  - Doğrulandı: `npm run build && npm test` → **71/71 PASS**; ayrıca Bölüm 21 baştan sona çözülüp "Next chapter" tıklandı → doğrudan Bölüm 22 açıldı, konsol hatası yok.
  - **Eldeki BEX-1.8 paketi hâlâ filmli.** Filmsiz paket istenince yeniden derlenecek (`npm run build && npx cap copy android` + yeni versionCode).

- [x] **Evren 3 yol haritası çıkarıldı** (12 Eyl 2026, Emre ile beyin fırtınası): `docs/evren-3-plani.md`.
  - Sorun tespiti: 50 bölüm çabuk bitiyor; asıl risk zorluk değil, **içerik duvarı** ("bitti" deyip silme).
  - Karar: 1-50 zorlaştırılmayacak (yeni oyuncuyu kaçırır + 71 testi bozar); zorluk **51'den sonra** başlayacak.
  - Kaotik evren 3, gök cismi rozetleri (Ay/Dünya/Mars/Jüpiter/Satürn), 50 → 51 arası tam ekran uyarı sahnesi (video değil, oyunun kendi araçlarıyla + kaotik synth parçası).
  - Zorluk mekanikleri **dalga dalga** açılacak; Dalga 1 = Bölüm 51-55 (Bex'in yeri, balon fitili 6 sn, sürüklenen diken).
  - Emre'nin ilkesi: otomatik bekleme süreleri **cömert** tutulacak.

- [x] **Evren 3 iskeleti: "Storm reach"** (12 Eyl 2026, Dalga 1 · adım 1): `CHAPTERS`'a üçüncü evren eklendi (Bölüm 51-60, `from: 50, to: 59`).
  - Gök: üstte zehir yeşili → altta mor (`#3a7a42 / #31214d / #0b0814`), sis koyu mor, yıldız tozu yeşil+eflatun. Emre dört aday kare arasından **D "fırtına gözü"** paletini seçti.
  - Kapanış kartı yazıldı (THE STORM HOLDS / TO BE CONTINUED); henüz Bölüm 51 olmadığı için evren **atıl**: oyun 1-50 için birebir eskisi gibi çalışıyor, `npm test` 71/71.
  - Bölüm 50'nin kartı ("All levels") Bölüm 51 eklendiğinde "Next chapter"a dönecek — o adımda yapılacak.
  - Sürüklenen moloz ve uzak şimşek henüz yok; plandaki sıraya göre bölümlerden sonra gelecek.

- [x] **Bölüm 51 "Wrong way up"** (12 Eyl 2026, Dalga 1 · adım 2): Evren 3'ün ilk bölümü. Yeni mekanik yok; kırılan tek şey alışkanlık — **Bex aşağıda değil, sağ ortada** (`goal: [7.5, 6.8]`).
  - Çözüm: ipi kes → kapsül düşüp balona takılır → **yükselirken** jeti ateşle → kapsül sağa süzülür → Bex'in üstüne gelince balonu patlat → dümdüz Bex'e düşer. `par: 3`, üç yıldız yolun üstünde.
  - Ölçüm notları (`tools/probe.mjs`): jet akıntısı kapsülü en fazla **menzil (2,6) + savrulma (~2,7) ≈ 5,3 birim** yana taşıyor; balon takılıyken dikey hız sabit (2,6/sn) ve yatay hız hızlı sönüyor. Kapsül x≈7,5'te dikleşiyor, Bex oraya kondu.
  - **Tuzak:** jeti kapsül *düşerken* ateşlersen balonu ıskalıyor. Test planındaki koşul bu yüzden "yükseliyor" şartı taşıyor (`c.y - c.py > 0.01`).
  - Patlatma penceresi bilerek geniş: kapsül Bex'in üstünde ~2,5 sn boyunca yükseliyor, ne zaman patlatırsan dümdüz düşüyor (cömert süre ilkesi).
  - Bölüm 50'nin kapanış kartı da güncellendi: "TO BE CONTINUED / All levels" → **"EMBER CLEARED / Next chapter"**; "TO BE CONTINUED" artık evren 3'ün sonunda.
  - Doğrulandı: `npm test` **72/72** (Bölüm 51 iki ayrı turda da 3 yıldız).

- [x] **Kaotik ortam: sürüklenen moloz + uzak şimşek** (12 Eyl 2026, Dalga 1 · adım 3): `js/scene.js` içinde `storm` katmanı, yalnızca evren verisinde `storm: true` olan evrende görünür (şu an Evren 3).
  - 11 taş parçası z = -5..-10 arasında yavaşça sürüklenip kendi ekseninde döner, ekrandan çıkınca başa sarar.
  - Şimşek: arkadaki geniş perde 5-12 sn'de bir iki kez kısa kısa parlar (yeşil, düşük opaklık).
  - **Tehlike sanılmasın diye** moloz sönük yeşil-gri, kırmızı ve parlama yok (dikenler kırmızı uçlu ve haleli); tamamen oynanış düzleminin arkasında, fizikle hiç etkileşmiyor.
  - Doğrulandı: `npm test` 72/72, konsol hatası yok.

- [x] **Uyarı sahnesi: Bölüm 50 → 51** (12 Eyl 2026, Dalga 1 · adım 4): Emre'nin istediği "işler artık o kadar kolay değil" mesajı. `js/gate.js` + `#gate` katmanı.
  - Siyah ekran, iki sürüklenen sis perdesi (yeşil + mor), satır satır beliren yazı, altta **PROCEED**. Arkada yeni kaotik müzik parçası (`storm`: yarım ses kayan kök + tritonlu akor, ağır ve seyrek).
  - **Video değil** — tamamen oyunun kendi araçlarıyla; paket büyümüyor, takılma riski yok.
  - Metin: *"SIGNAL LOST — The easy runs are over. Beyond this seam the sky is broken… And something out there wants the capsule more than Bex does."*
  - Bir kez gösterilir (`progress.gate2`); ekrana dokunmak yazıyı hemen tamamlar; ne olursa olsun 9 sn'de düğme çıkar (oyun asla takılmaz).
  - Doğrulandı (başsız tarayıcıda baştan sona): Bölüm 50 → 3 yıldız → kapanış kartı "Next chapter" → uyarı sahnesi → PROCEED → **Bölüm 51**; ikinci geçişte uyarı çıkmıyor, doğrudan 51 açılıyor. Konsol hatası yok. `npm test` 72/72.

- [x] **Bölüm 52 "Short fuse" + balon fitili** (13 Eyl 2026, Dalga 1 · adım 5): Evren 3'ün ilk yeni mekaniği. Balon kapsüle takıldığı anda geri saymaya başlar, sıfırda **kendi patlar**.
  - Veri: `{ type: 'balloon', pos: [...], fuse: 5 }`. `fuse` verilmeyen balonlar eskisi gibi çalışır → **Bölüm 1-50 hiç etkilenmedi** (73/73 test geçiyor).
  - Görsel uyarı: halka ve hale turkuazdan kırmızıya döner, hale son saniyelerde hızlanan bir nabızla atar, son 1,2 sn'de balon titrer.
  - **Fitil neden 6 değil 5 saniye:** balon 2,6 birim/sn çıkıyor ve dünya 16 birim — bir balon yolculuğu en fazla ~5 sn sürüyor. 6 sn'lik fitil hiç ateşlenmezdi (kapsül önce tepeden çıkardı). 5 sn, mekaniğin görüldüğü en cömert değer.
  - Bölüm kurgusu: sağ sütunda düş → balona takıl (fitil başlar) → **yükselirken** jeti ateşle → sola süzül → balonu patlatma, fitil 5. sn'de kendi patlatır → uzun düşüşle Bex'e in. `par: 2` — yani **Kusursuz rozeti fitile güvenmeyi ödüllendiriyor** (elle patlatmak fazladan hamle sayılır).
  - Jeti hiç ateşlemeyen oyuncu sağ sütunda kalır ve Bex'i ıskalar: mekaniğin dersi temiz.
  - Doğrulandı: `npm test` **73/73** (Bölüm 52 iki ayrı turda da 3 yıldız).

- [x] **Bölüm 53 "Debris drift" + sürüklenen diken** (13 Eyl 2026, Dalga 1 · adım 6): Diken artık iki nokta arasında gidip gelebiliyor — veri: `{ type: 'spike', a: [...], b: [...], speed: 1.0 }`. `pos` ile verilen dikenler eskisi gibi sabit (1-50 etkilenmedi).
  - Bölüm: düşüş hattı dümdüz (x=4.5), iş iki taşın da yoldan çekildiği anı beklemek. Taşlar yavaş (1,0 ve 1,3 birim/sn) ve farklı hızda olduğu için açıklık kayarak geliyor; pencere cömert. `par: 1`.
  - Doğrulandı: doğru anda kesince 3 yıldız (üç ayrı turda), taş yoldayken kesince kapsül kırılıyor — tehlike gerçek.
  - **Arka plandaki moloz ile karıştırılmasın:** arka plan molozu sönük yeşil-gri ve fizikle teması yok; bu taşlar bildiğimiz kırmızı uçlu, haleli diken modeli.
  - `npm test` **74/74**.

- [x] **Bölüm 54 "Crossfire"** (13 Eyl 2026, Dalga 1 · adım 7): Üç yeni şey bir arada — fitil + sürüklenen moloz + hırsız dron. **Bex solda, ortada** (`goal: [2.8, 7.5]`).
  - Çözüm: taş yoldan çekilince kes → düş, balona takıl (fitil başlar) → yükselirken jeti ateşle → sola süzül → **Bex'in üstüne gelir gelmez balonu kendin patlat** → düşerek hırsızdan kaç. `par: 3`.
  - Tasarım kararı (ölçümle bulundu): dron ilk kurguda kapsülü her seferinde kapıyordu — kaçış payı yoktu. Dronun devriyesi yukarı alındı (y=14,0); artık **oyalanan** oyuncuyu cezalandırıyor, hemen davranan kurtuluyor. Yani fitilin kendi patlamasını beklemek burada tuzak.
  - Bu, fitilin ikinci dersi: patlatma zamanı da bir silah — hırsız gelirken kendin patlatıp düşerek kaçıyorsun.
  - Kararlılık: dron ve taş her turda farklı fazda başladığı için test **dört tur** çalıştırıldı, dördünde de 3 yıldız. `npm test` **75/75**.

- [x] **Bölüm 55 "Storm's eye" — Evren 3'ün kapanışı** (13 Eyl 2026, Dalga 1 · adım 8): Dört dersin hepsi arka arkaya + gezegen çekimi.
  - Rota: taş sağdayken kes → düş, balona takıl (fitil) → hemen jeti ateşle → sağa süzül → tepe noktasında balonu patlat (hırsız yukarıda bekliyor) → **gezegen son düşüşü bükerek Bex'e taşır**. `par: 3`.
  - Gezegen ayarı ölçümle bulundu: `pull: 22 / range: 3.6` kapsülü kendine çekip parçalıyordu; `pull: 11 / range: 3.0` düşüşü tam kıvamında büküyor.
  - Bölüm 55 bitince **evrenin kapanış sahnesi** çıkıyor: "Chapter three · final delivery / TO BE CONTINUED / THE STORM HOLDS" (doğrulandı).
  - Kararlılık: 51-55 arası beş bölüm de **üç ayrı turda** 3 yıldızla çözüldü. `npm test` **76/76**.

**Dalga 1'in bölümleri tamamlandı (51-55).** Kalan Dalga 1 işleri: gök cismi rozetleri (Ay/Dünya/Mars) ve "Chapter 4 - coming soon" kartı.

- [x] **Gök cismi rozetleri + "Chapter 4 - coming soon" kartı** (13 Eyl 2026, Dalga 1 · adım 9 — **Dalga 1 tamam**):
  - Rozetler: 🌙 **Ay** (1-21) · 🌍 **Dünya** (22-50) · ♂ **Mars** (51-55); sıradaki evren için **Jüpiter** kilitli duruyor.
  - İki kademeli: sönük = daha bitmedi · kendi rengiyle = evren bitti · altın halkalı = **kusursuz** (hepsi 3 yıldız + Kusursuz rozeti).
  - **Yeni kayıt anahtarı yok:** `chapterMedal(from, to)` mevcut ilerlemeden hesaplıyor. Yani güncellemeyi kuran eski oyuncular Ay ve Dünya rozetini açar açmaz hazır buluyor.
  - Rozetler emoji değil, CSS ile çiziliyor (her cihazda aynı görünsün, yazı tipine bağlı kalmasın).
  - Bölüm seçme ekranı artık evrenlere bölündü: her evrenin başlığı, aralığı ve rozeti var; en altta kilitli **"Chapter four · Coming soon · Jupiter badge"** kartı — oyuncu "bitti" yerine "devamı gelecek" görüyor.
  - Evren kapanış kartında da rozet takılıyor (Bölüm 55'te doğrulandı: "TO BE CONTINUED / THE STORM HOLDS / MARS BADGE").
  - `npm test` **76/76**, konsol hatası yok.

- [x] **Sürüm 1.9 paketlendi ve telefona kuruldu** (13 Eyl 2026): `BEX-1.9.apk` / `BEX-1.9.aab` (versionCode 10), depo klasörünün bir üstünde.
  - **APK 10,74 MB → 8,59 MB.** Ara film videosu kaldırıldığı için küçüldü; Evren 3 (5 bölüm + kaotik ortam + uyarı sahnesi + rozetler) pakete neredeyse hiç yük getirmedi — hepsi kod ve veri.
  - Galaxy M34'e kuruldu ve açıldı; cihazdan alınan ekran görüntüsünde menü: "CONTINUE · Level 51 · Wrong way up", "Levels 50 / 55 done", yıldız 144/165. Mevcut ilerleme korundu, çökme/konsol hatası yok.
  - **Not:** telefonda Bölüm 50 zaten bitmiş olduğu için CONTINUE doğrudan 51'e gidiyor; **uyarı sahnesini görmek için Bölüm 50 yeniden oynanıp bitirilmeli** (kapanış kartındaki "Next chapter" uyarı sahnesini açar, bayrak `progress.gate2` henüz yok).

## Yayin oncesi son duzeltmeler (18 Eyl 2026)

- [x] **Bolum 24 "Twin gates" zorlastirildi** (Emre: "fazla kolay, engel koyulabilir").
  - Eskiden tek kesim + 0,8 saniyelik serbest dusustu; hic zamanlama, hic ikinci hamle yoktu.
  - Eklendi: **manyetik ped** (2.0, 9.8) ve **kismi genislikte isin** (x 4.6->8.6, y 8.2; 1,4 yanik / 1,2 karanlik). `par: 2`.
  - Isin yalnizca **sag koridoru** kesiyor (portal cikisinin altinda), pedin sol seridine dokunmuyor — CLAUDE.md'deki ped/gecit cakismasi tuzagi boylece hic olusmuyor.
  - Yer acmak icin: kanca 13.2->13.4, portal cikisi (7, 10.0)->(7, 11.4), 2. yildiz 8.6->9.8. Isinin altinda ve ustunde 1,6 birim temiz koridor kaldi.
  - `tools/probe.mjs` ile olculdu: pedden birakis -> isin arasi **0,68 sn**. Yani oyuncu isin **hala yanarken** birakmayi ogrenmek zorunda; karanlik faz kapsul oraya varana kadar basliyor.
  - Dogrulandi: dogru pencerede 3/3 kazaniyor (3 yildiz), yanlis anda birakinca kapsul isinda parcaliniyor (kayip, 2 yildiz) — engel gercekten is goruyor.
  - `npm test` tamami gecti (55 bolum + 21 gunluk bolum, cikis kodu 0).

- [x] **Yedi bölüm zorlaştırıldı** (18 Eyl 2026, Emre'nin listesi). Hepsi `tools/probe.mjs` ile ölçülüp üçer kez doğrulandı; ayrıca her biri için **yanlış zamanlamanın kaybettirdiği** de test edildi.
  - **30 Pad ladder**: iki pedin ARASINA ışın (y 10.4). Kural: ışın alt pedin 2,8 birimlik alanının dışında kalmalı — ped 7.2 → alan tavanı 10.0, ışın 10.4. Üst ped 11.8'e çıkarıldı (1,8 birimlik düşüşü hâlâ yakalıyor).
  - **33 Night shift**: Bex ile üstündeki portal ağzı arasına kısmi ışın (x 0.4–3.8, y 6.2). Kesim artık hem hırsızın yerini hem karanlık vuruşu tutmalı (kesim → ışın 0,68 sn).
  - **36 Relay**: hiç engeli yoktu. İki kısmi ışın — orta koridor (y 9.3, döngü 3.0) ve Bex şeridi (y 6.6, döngü 2.6). Tek bırakış ikisini birden geçmeli.
  - **37 Ember run**: dron devriyesi Bex'in tam üstüne kadar uzatıldı (x 2.2→5.4). Dron y=3.7'ye kaldırıldı, yoksa kapsülü kazanma yarıçapının içinde kapıyor ve ölüm sayılmıyordu. Ped 7.4'e, jet açısı 0.3'e çıkarıldı — yoksa yaklaşma yayı 6.9'a sarkıp dronun 3,6 birimlik fark etme menziline giriyor ve pedde bekleyen kapsül çalınıyordu.
  - **43 Gauntlet**: dron 3,2 → 4,9 yüksekliğine ve x 1.6→4.5 devriyesine alındı (artık düşüş hattını kesiyor). 3. yıldız 5.0 → 5.9'a taşındı, dronun sağ ucuyla üst üste biniyordu.
  - **50 Ember's end**: sağdaki kısa ışın kaldırıldı, yerine geçidi tutan **asılı hırsız dron** (x 7.4, y 6.2–7.2). Karşı hamle onu sersemletmek; `par` 2 oldu. Üç ayrı koşulu tek kesime bindirmemek için bilerek böyle kuruldu.
  - **52 Short fuse**: fitil 5 → **3,6 sn** (sürüklenme artık doymuyor, jet zamanlaması gerçekten önemli: geç jet = 1 yıldız) + zemini koruyan kısmi ışın (y 5.0, x 0.4–5.2).
  - `npm test` tamamı geçti (55 bölüm + 21 günlük bölüm, çıkış kodu 0).

- [x] **Evrenler gezegen görevi oldu**: `CHAPTERS` adları **Moon mission / Earth mission / Mars mission** (eski adlar `sub` alanında duruyor). Mars görevi **Bölüm 51–70**'e uzatıldı (`to: 69`). Sonraki gezegenler `FUTURE_CHAPTERS`'ta (Jupiter, Saturn, Uranus, Neptune) — bölümü olmadığı için rozet ekranında kilitli görünürler.

- [x] **Rozet sistemi gezegen görevine çevrildi** (18 Eyl 2026, Emre'nin isteği).
  - **Menüde "Badges" ekranı**: yedi gezegen kartı (Moon · Earth · Mars · Jupiter · Saturn · Uranus · Neptune). Kazanılan rozet kendi rengiyle parlar, kazanılmayan sönük gri + kilit simgesi; bölümü olmayan gezegenler "Coming soon". Üstte "1 of 7 badges earned" özeti.
  - Rozet görselleri CSS küreleri (`.medal.moon/.earth/.mars/...`). Yeni eklenenler: **Saturn (halkalı), Uranus, Neptune**. Satürn'ün halkası `::after` ile çizilen ince elips.
  - **Kapanış sahnesinde "Badge earned" animasyonu**: küre bir altın halkadan doğar (`medalPop` + `medalRing`), altında gezegen adı. Kazanılmamışsa "Badge locked" yazar.
  - **"Next mission" satırı**: kapanışta sıradaki gezegenin küresi + adı ("Ay bitti → sırada Dünya"). Geçiş sahnesinde (`js/gate.js`) de aynı küre çıkıyor (50 → 51'de Mars).
  - **Z-index tuzağı (yaşandı)**: `#badges` 6, `#menu` 8 — menü açıkken rozet ekranının düğmeleri basılamıyordu. Çözüm: `Levels` ekranıyla aynı desen — açılırken menü kapanır, kapanınca geri açılır. Z-index'lere dokunulmadı.
  - Tarayıcıda doğrulandı: rozet ekranı, Bölüm 21 kapanışı (Moon · perfect → Next mission Earth), Bölüm 50 kapanışı + geçiş sahnesi (Earth → Next mission Mars). Konsol hatası yok.

- [x] **Sürüm 2.0 paketlendi ve telefona kuruldu** (18 Eyl 2026): `BEX-2.0.apk` / `BEX-2.0.aab` (versionCode 11), depo klasörünün bir üstünde.
  - `npm test` **76/76**, çıkış kodu 0.
  - İmza 1.9 ile **birebir aynı sertifika** (SHA-256 85f53d4d…) — telefondaki sürümün üstüne güncelleniyor, ilerleme korunuyor.
  - APK 8,59 MB (1.9 ile aynı boyut; yedi bölüm değişikliği ve rozet ekranı pakete yük getirmedi — hepsi kod ve veri).
  - Galaxy (R6CW901DM4V) cihazına `adb install -r` ile kuruldu, kurulu sürüm 2.0 / versionCode 11 olarak doğrulandı.

- [x] **Rozet ekrani ayri bir ekrana tasindi + Bolum 50'ye ogretici el** (18 Eyl 2026, Emre'nin geri bildirimi).
  - **Yeni `#mission` ekrani**: kapanis sahnesinin ardindan gelen KENDİ ekrani — buyuk gezegen kuresi bir altin halkadan dogar, altinda gorev ozeti, en altta "Next mission" + siradaki gezegenin kuresi. Rozet ve siradaki gorev kapanis kartindan cikarildi.
  - **Emre "Mars kuresini goremedim" dedi**: sebebi gecis sahnesinin (`js/gate.js`) `progress.gate2` bayragiyla **omurde bir kez** oynamasi; bayrak zaten set oldugu icin atlanmisti. Yeni ekran her gorev sonunda ciktigi icin siradaki gezegen artik her zaman goruluyor (gate2 set iken de dogrulandi).
  - **Ogretici dokunma eli (`#teach`)**: bolumun `teach: { item: n }` alani varsa o nesnenin ustunde nabiz gibi atan halka + el durur. Bolum 50'de hirsiz dronun uzerinde; bolum ilk kez bitince (`progress.done<i>`) bir daha cikmaz. Bolum 1'deki kaydirma elinin kardesi.
  - Gezegen kureleri duzeltildi: **Dunya'nin kitalari** okyanusun altinda kaliyordu (CSS'te ilk katman ustte cizilir) — duz mavi top gorunuyordu. Jupiter'e kusaklar + kirmizi leke eklendi.

- [x] **Bolum 44 "Split second" kararsizligi giderildi** (bu oturumda ortaya cikti, SEBEBI ONCEDEN VARDI).
  - Belirti: test 8 kosudan yalnizca 2'sini geciyordu. Onceki commit'te de ayni — yani daha once raporlanan "76/76" bu bolumde sansa gecmis.
  - Sebep: isin dongusu 3.2 sn, dronun devriye periyodu 2.0 sn. Ikisi birbirine gore kaydigi icin hirsiz **bazen hic kovalamiyordu**; kovalamayinca plandaki sersemletme adimi 12 sn zaman asimina dusuyor, balon patlatilmiyor ve kapsul tavandan cikip kayboluyordu. Oyuncu icin de ayni kumar vardi.
  - Cozum: isin dongusu dronun periyoduna esitlendi (on 0.8 / off 1.2 = 2.0 sn). Iki tehlike artik sabit ritimde. Dogrulama: 8/8 kazaniyor.

- [x] **Sürüm 2.1 paketlendi ve telefona kuruldu** (18 Eyl 2026): `BEX-2.1.apk` / `BEX-2.1.aab` (versionCode 12). `npm test` 76/76, çıkış kodu 0. İmza yine aynı sertifika.

- [x] **Ogretici el yeniden yazildi** (18 Eyl 2026, Emre "Bolum 50'de el gormedim" dedi).
  - Sebep: el yalnizca bolum HIC bitirilmemisse cikiyordu (`progress.done<i>`); Emre 50'yi coktan bitirmisti.
  - Yeni davranis: bolumun **basinda 3 saniye** cikar (`teach.time`, varsayilan 3) ve bolum daha once bitirilmis olsa da gosterilir — kisa oldugu icin yoldan cekiliyor. Nesneye dokunulunca (sersemleyince) hemen kaybolur.
  - Animasyon: el nesnenin uzerinde **uc kez bastirir**, her bastirista altindan halka dalgasi cikar (`kPress` + `kRipple`, 1 sn'lik dongu).
  - Dogrulandi: `done49` set haldeyken bile yuklemeden sonra ~3 sn goruluyor, sonra kayboluyor.

- [x] **60 bölüm, dört eşit gezegen görevi** (18 Eyl 2026, Emre'nin istegi).
  - **Ay 1-15 · Dünya 16-30 · Mars 31-45 · Jüpiter 46-60** — her görev tam 15 bölüm. Satürn/Uranüs/Neptün `FUTURE_CHAPTERS`'ta kilitli.
  - Emre'nin "sınırları değiştirirsek renkler tutmaz" endişesi yersizdi: gök/sis/toz/fırtına bölüme değil GÖREVE bağlı (`setBackdrop(chapterOf(i))`), bölümler otomatik yeniden boyanıyor. Fırtına molozu da sadece dekor (çarpışma yok).
  - **Beş yeni bölüm (56-60)**, hepsi `probe.mjs` ile ölçülüp üçer kez doğrulandı, yanlış zamanlamanın kaybettirdiği ayrıca test edildi:
    56 Belt runner (ped + iki kuşak ışını, ikisi de döngü 3.0) · 57 Belt thief (ped + devriyesi şeride değen hırsız) ·
    58 Deep pull (gezegen bükümü + ışın) · 59 Updraft (balon + jet, kayalar jet zamanlamasını cezalandırır) ·
    60 Eye of the giant (ped → ışın → geçit → geçidi tutan hırsızı sersemlet, `teach` ile el çıkar).
  - Jüpiter görevine kendi göğü (kehribar/mor), kendi geçiş sahnesi ve "TO BE CONTINUED" kapanışı verildi; Mars artık "Next mission" ile bitiyor.

- [x] **Bölüm 47 "Blind spot" kararsizligi giderildi** (44 ile aynı sınıf, sebebi önceden vardı).
  - Kesim hem dronun yerine (%6 pencere) hem ışın fazına (%10) bağlıydı; ikisi örtüşünceye kadar **ortalama 9,4 saniye** geçiyordu ve `waitCut`'ın 12 sn'lik sınırı yük altında aşılıyordu.
  - `probe.mjs` ile güvenli ışın aralığının tamamı ölçüldü (faz 0,35-2,25) ve pencereler açıldı. Bölüm artık 2,3 saniyede çözülüyor, 6/6 geçiyor. Bölüm verisine dokunulmadı, yalnızca test planı.
  - Aynı kirilganlik icin Bölüm 33'un penceresi de genisletildi.

- [x] **Sürüm 2.2 paketlendi ve telefona kuruldu** (18 Eyl 2026): `BEX-2.2.apk` / `BEX-2.2.aab` (versionCode 13). 60 bölüm, `npm test` 81/81, çıkış kodu 0. İmza yine aynı sertifika — ilerleme korunuyor.

## Gezegen mekanik planı (18 Eyl 2026)
- [x] **Analiz:** 9 mekaniğin hepsi Ay'da (Bölüm 2-9) tanıtılıyor, Dünya ve Mars hiç yeni şey getirmiyor, 58/60 bölüm tek ipli, müzik bütün gezegenlerde aynı. Gezegen gezegen yol haritası: `docs/gezegen-mekanik-plani.md`.
- [x] **Adım 1 — fitilli balonda okunur geri sayım:** balonun ortasında rakam + eriyen halka (beklerken turkuaz, binince altın, son 2 sn kırmızı). Yalnızca rakam/halka değişince yeniden çiziliyor. `npm test` 81/81.
- [x] **Karar 1: Seçenek A** — bölüm sırası sabit kalır, yeni mekanikli bölümler tekrar eden bölümlerin yerine aynı sıraya konur (kayıtlar bozulmaz).
- [x] **Adım 2 — gezegen başına müzik:** her görevin kendi parçası (`CHAPTERS[].music` → `js/audio.js` TRACKS). Ay = eski oyun dokusu (104 bpm), Dünya = C-G-Am-F majör 112 bpm + hafif hi-hat, Mars = Em-F-Em-D boğuk 96 bpm, Jüpiter = Dm-B♭-Gm-A ağır 84 bpm. Günlük/editör Ay dokusunu çalar. Parçalar artık kendi temposunu (`bpm`) ve arpej dalgasını (`arpType`) verebilir.
- [x] **Adım 3 — tutunma alanı (`grab`) + Dünya 16-18** (19 Eyl 2026): altın halka; kapsül yarıçapa girince merkezden, o anki mesafe uzunluğunda yeni ip çıkar (bir kez), hız korunur → salınım. Nesne ipi doğrudan kuramaz: `S.newRopes` kuyruğuna yazar, `main.js step()` ipe çevirir. Editöre **Grab** aracı eklendi.
  - Yerinde değiştirildi (Karar A): 16 Orbit hop → **Grapple** (tek kesim, salınım Bex'e götürür) · 17 Guard post → **Relay swing** (A'da sağa sallanırken kes, B yakalar; 3 yıldız = yükselirken bırak) · 18 Updraft → **Ring ladder** (A→B→C zinciri + kaya).
  - İlk taslakta "salınımdan Bex'e fırlat" denendi: bırakma anı 0,1 sn kaysa iniş 2 birim kayıyordu → tanışma için fazla hassas. Çözüm: hedef olarak **büyük halka** (affedici) ya da Bex'i **salınım yayının üstüne** koymak.
  - Yeni araç `tools/design.mjs`: bölüm taslağını derlemeden oynar (`__capsule.custom`), yol + ip/halka olaylarını yazar. Test kancasına `cut('live')` (ilk sağlam ip) ve `dbg().items[].used` eklendi.
  - `npm test` 81/81, seviye testi ek 2 tur.
- [x] **Adım 4 — meteor + Mars 31-33** (19 Eyl 2026): `{ type: 'meteor', a, b, speed, every, delay, warn }`. Her `every` sn'de a→b geçer; önce `warn` sn hat boyunca yanıp sönen turuncu uyarı çizgisi + ekrana girdiği kenarda işaret + iki notalı alarm. Kapsüle çarparsa kayıp; UÇARKEN dokunulursa parçalanır (o tur gelmez, `sfx.smash`). Editöre **Meteor** aracı (yatay hat, yukarı-aşağı sürüklenir).
  - 31 Crossfire → **Meteor lane** (tanışma: düşüş yolunu kesen hat) · 32 Gravity lane → **Incoming** (Bölüm 2'nin aynası, iki ip; meteor salınım yayını çapraz keser, ilki hemen gelir — aceleci vurulur) · 33 Night shift → **Ring of fire** (Dünya'nın halkası + meteor; "meteor halkanın ortasını geçince kes").
  - Ölçülen ders: düşen kapsül meteor hattını ~0,2 sn'de geçer, meteor ona nadiren değer. Meteor ancak kapsül **oyalanırken** (asılı / sallanan / halkada) tehdittir — bölümler buna göre kuruldu. İki meteorlu taslak 1,5 sn'nin yalnız ~0,3 sn'sini güvenli bırakıyordu → teke indirildi (2,6 sn'nin ~1,6'sı güvenli).
  - `npm test` 81/81 + ek 3 tur (bir turda dokunulmamış Bölüm 10 bir kez düştü — bilinen zamanlama kararsızlığı; sonraki tur temiz).
- [x] **Adım 5 — teslim sayacı** (19 Eyl 2026): bölüm verisine `time: sn`. Üst ortada yuvarlak rozet (büyük rakam + eriyen altın halka), son 5 sn kırmızı + nabız + tık sesi/titreşim; sıfırda kayıp, kartta "Time ran out — Bex needs it faster". Sayaç **fizik zamanıyla** işler (zaman yavaşlatma sayacı da yavaşlatır; testte kararlı).
  - 49 Last gate → **Countdown** (tanışma: tehlikesiz iki ped, kusursuz çözüm ~3,2 sn, süre 12). 50 Ember's end'e `time: 14` (kusursuz 1,9 sn), 51 Wrong way up'a `time: 12` (kusursuz 3,5 sn).
  - Süre kuralı: kusursuz çözümün ~3-4 katı (okuma + düşünme + bekleme payı). Tanışmada daha bol.
  - `npm test` 81/81 (bir turda dokunulmamış Bölüm 19 bir kez 1 yıldız aldı — bilinen zamanlama kararsızlığı; sonraki 2 tur temiz, günlük 21/21).
- [x] **Adım 6 — lazerin iki yeni davranışı** (19 Eyl 2026):
  - **Gizli lazer** `stealth: true`: yayıcılar da görünmez; ışın yalnız uyarıda (0,6 sn, normalde 0,35) ve açıkken belirir. Yalnız görünüm değişir → Mars'ın mevcut 35 Ember lock ve 38 Dark beat bölümlerine uygulandı, test planları aynen geçerli; ipuçları "gizli ışın" diye güncellendi.
  - **Süpüren lazer** `{ type: 'laser', pivot, len, spin }` (sürekli tur, derece/sn) ya da `swing: [a1, a2], period` (salınım). Çarpışma aynı `segDist`, uç her adımda hesaplanır. Editöre **Sweep** aracı.
  - 56 Belt runner → **Lighthouse** (tam tur atan ışın; güvenli kesim açısı 90°-240°; döner ilk taslakta x=1,0'daydı, ışın turun yarısında ekran dışındaydı → 2,1'e alındı) · 57 Belt thief → **Clockwork** (silecek ışın + ped + sayaç 14 sn; güvenli bırakma salınımın %40-80'i).
  - **Test kararsızlığı kanıtlandı:** aynı anda ekran görüntüsü/ölçüm/ikinci test turu çalışırken dokunulmamış bölümler (4, 20, 21, 28) düştü; yük yokken art arda iki tam `npm test` 81/81. Testleri **tek başına** çalıştır.
- [x] **Adım 7 — rüzgâr kuşağı + Jüpiter 46-48** (19 Eyl 2026): `{ type: 'wind', y, h, speed, x1?, x2? }`. Şeritteki kapsülün yatay hızını `speed`e çeker (`ITEM.windBlend` 6/sn); yalnız yatay hız değişir. Görünüm: yarı saydam kehribar bant + rüzgâr yönünde akan ok dokusu (sola esende doku döndürülür). Editöre **Wind** aracı.
  - Ölçülen ders: düşen kapsül kuşağı çabuk geçer (ilk taslak yalnız 0,9 birim kaydırdı). Rüzgâr kapsül **oyalanırken** etkili: ipte asılıyken ipi yatırır, balon yavaş yükseldiği için çok sürüklenir.
  - 46 High wire → **Trade winds** (asılı kapsül rüzgârda; her kesim zamanı 3 yıldız — rüzgâr inişi düzeltir) · 47 Blind spot → **Sky current** (balon iki zıt rüzgârdan yükselir; aradaki sakin boşlukta patlat, y 9,2-10,7 hepsi 3 yıldız) · 48 Crosswind → **Gale** (rüzgâr + halka + ters rüzgâr; halkadan sola giderken bırak, x 7,0-5,5).
  - Test kancası `waitTap` artık `'items[0].x'` gibi ifade koordinatı alır (hareketli balona dokunmak için).
  - İlk sürümde sağa esen kuşağın okları sola akıyordu — iki kare karşılaştırılarak yakalandı, düzeltildi.
  - Tek başına iki tam `npm test`: 81/81, 81/81.
- [x] **Adım 8 — sabırsız ped** (19 Eyl 2026): pede `hold: sn`. Kapsül pedin 1 birim içindeyken sayar, bitince ped kendisi kapanır (oyuncu yine önce dokunabilir). Pedin sağ üst köşesinde sayaç rozeti (bekleme turkuaz, sayarken altın, son 2 sn kırmızı; bırakınca kaybolur). Sayaç rozeti fitilli balonla ORTAK parça oldu (`makeCountBadge` / `drawCount`). Pedin dönen parçaları alt gruba (`padRot`) alındı ki sayaç dönmesin. Editöre **Timed pad** aracı.
  - 19 Escape route → **Impatient pad** (tanışma: ped 4 sn tutar, bırakınca jeti ateşle; jet y 9,4-6,6 hepsi 3 yıldız).
  - 22 First light, 30 Pad ladder'a `hold: 5`; 28 Ember gate'e `hold: 4.6`. Ölçüldü: hemen kesip hiç dokunmayan 22 ve 30'da kaybediyor. 28'de 5 sn'de ped tesadüfen karanlık fazda bırakıyordu (tembel oyuncu kazanıyordu) → 4,6'ya indirildi.
  - Tek başına tam `npm test`: 81/81 (üç tur).
- [x] **Sürüm 2.3 paketlendi ve telefona kuruldu** (19 Eyl 2026): `BEX-2.3.apk` / `BEX-2.3.aab` (versionCode 14), telefonun İndirilenler klasörüne de kopyalandı. İçinde gezegen mekanik planının 1-8. adımları. Aynı imza — ilerleme korunuyor.
- [x] **Adım 9a — Satürn açıldı + raylı kanca** (19 Eyl 2026):
  - `CHAPTERS`'a **Saturn mission** (61-75, "The ring road"): altın-mor gök, `saturn` müziği (F-Am-Dm-C, 92 bpm, sinüs arpej), "Rings ahead" geçiş sahnesi (`progress.gate4`), kapanış "TO BE CONTINUED". Satürn `FUTURE_CHAPTERS`'tan çıktı. Jüpiter kapanışı "GIANT CLEARED / Next mission" oldu.
  - **Yapım aşamasındaki görev rozet vermez:** rozet eskiden var olan son bölüme göre hesaplanıyordu → 3 bölümlük Satürn'ü bitiren rozet alır, bölüm eklenince kaybederdi. `js/ui.js · medalOf/chapterWip` (görev ekranı, menü sayacı, rozet ekranı, bölüm listesi hepsi bundan). Görev ekranında "More Saturn levels are coming".
  - **Raylı kanca** `{ type: 'rail', hook, center, spin }` (yörünge; yarıçap ve başlangıç açısı kancanın bölümdeki yerinden) ya da `{ type: 'rail', hook, to, speed }` (gidip gelen ray). Kancaya bağlı ipin sabit ucu (kesik parçası da) kancayla gider; ipler artık hangi kancaya bağlı olduklarını biliyor (`rope.hook`).
  - 61 **Ring rider** (yörünge 45°/sn; kanca 105°-210°'de kesilirse hepsi 3 yıldız) · 62 **Cable car** (ray 0,9 birim/sn — 1,8'de kapsül sallanıyor, iniş öğrenilemez çıktı; sağa giderken x 4,4-5,6) · 63 **Slingshot ring** (yörünge 95°/sn fırlatır, altın halka yakalar; 315°-15°).
  - Akış oynatılarak doğrulandı: Bölüm 60 → GIANT CLEARED → görev ekranı (Next: Saturn 61-63) → geçiş sahnesi → 61; 63 → TO BE CONTINUED → görev ekranı (rozet yok, sıradaki Uranüs).
  - `npm test` artık **84** (63 bölüm + 21 günlük): 84/84; bir turda dokunulmamış 24 bir kez düştü (tek başınayken de nadiren oluyor), sonraki iki tur temiz.
- [x] **Adım 9b — ip kemirgeni + Satürn 64-66** (19 Eyl 2026): `{ type: 'crawler', rope, delay, speed }`. `rope` = bölümün `ropes` sırası (ipler artık `rope.idx` taşıyor). Kanca ucunda `delay` sn bekler, sonra ip noktaları boyunca `speed` birim/sn iner; kapsüle varırsa kaçırır (kayıp, kart: "A crawler got to the capsule first"). İp kesilince ya da dokununca düşer. Mor gövde, yeşil gözler, 6 bacak (yürürken hızlı kıpırdar), yaklaştıkça parlar; ilk sürüm koyu gökte kayboluyordu → aydınlatıldı.
  - Tasarım ilkesi: "hemen kes" her zaman bir çözüm olduğundan kemirgen tek başına anlamsız; oyuncuyu BEKLETEN şeyle birleştirildi (uzun yanan lazer, yavaş teleferik, dönen kanca).
  - 64 **Crawler** (tanışma; lazer 2,4/1,6 bekletir, `teach` eli kemirgende; ilk karanlıkta kes ya da at + ikinci karanlık) · 65 **Night ferry** (62'nin aynası; kemirgen teleferikten hızlı → atmak şart) · 66 **Crawler ring** (61'in aynası, ters ve yavaş yörünge, aynı ipte iki kemirgen; ikisini at, 340°-60°'de kes).
  - Ölçüldü: hiçbir şey yapmayan / atmadan bekleyen kaybediyor; atan her kesim anında 3 yıldız.
  - `npm test` artık **87** (66 + 21): tek başına iki tur 87/87.
- [x] **Adım 9c — yörüngede dönen engeller + Satürn 67-69** (19 Eyl 2026): diken ve hırsız drona `center`, `r`, `orbit` (derece/sn), `angle`. Diken çember üstünde döner; dron hat yerine çemberde devriye gezer (kovalama/sersemletme aynı). Yolu soluk bir iz halkasıyla önceden görünür (diken kırmızı, dron mor; iz sahnede durur, `resetLevel` temizler). Alan adı `orbit` (dikenin kendi `spin`i kendi ekseninde dönüş, çakışmasın).
  - 67 **Rock wheel** (tanışma: çarkın ortasından düş; kayalar 105°-15°'de iken kes, yarı tur güvenli) · 68 **Moon thief** (dron çemberin uzak yarısındayken, 240°-90°, kes; yanlış anda kestiysen sersemlet) · 69 **Gears** (61'in kancası + kaya çarkı, ikisi de 45°/sn KİLİTLİ; kanca 135°-180°).
  - 69'da ölçülen tuzak: çarkın başlangıç açısı 90° olsa pencere HİÇ açılmıyor (bölüm çözülemez), 45°'de tur başına 0,7 sn; 0° seçildi (~1,2 sn).
  - `npm test` artık **90** (69 + 21): tek başına iki tur 90/90.
- [x] **Adım 9d — Satürn tamamlandı (70-75)** (19 Eyl 2026): 70 **Meteor ferry** (teleferik + meteor, parçalamak şart) · 71 **Ring gale** (yörünge + rüzgâr; kanca Bex'e varmadan bırak, 270°-330°) · 72 **Beacon crawler** (deniz feneri bekletir, kemirgen gelir) · 73 **Twin wheels** (üst üste iki ters çark, kilitli) · 74 **Ring and wheel** (16'nın halkası + yayın dibinde çark) · 75 **Ring road** (final: 63'ün sapanı + kemirgen + kilitli çark).
  - Vazgeçilen taslak: teleferik + çemberde dönen dron ("kes, sonra düşerken sersemlet"). Ölçüldü: kestikten sonra ~0,3 sn'de dokunmak ya da önce sersemletip 0,1 sn içinde kesmek gerekiyordu — insan parmağı için adil değil, bölüm çıkarıldı.
  - Taramada yakalanan ölçüm hatası: koşul dikenlerde olmayan `timer` alanına bakıyordu, kesim hiç yapılmadı ve her şey "kaybetti" göründü. Sonuç şüpheli derecede tekdüzeyse önce tek bir denemeyi ayrıntılı aç.
  - Satürn kapanışı "RINGS CLEARED" oldu; 61-75 bitince görev ekranı "Badge earned · All 15 levels delivered" (oynatılarak doğrulandı), sıradaki Uranüs "coming in a later update".
  - `npm test` artık **96** (75 + 21): tek başına iki tur 96/96.
- [x] **Sürüm 2.4 paketlendi ve telefona kuruldu** (19 Eyl 2026): `BEX-2.4.apk` / `BEX-2.4.aab` (versionCode 15), İndirilenler'e de kopyalandı. 75 bölüm (Satürn dahil). Aynı imza — ilerleme korunuyor.
  - Test notu: ilk turlarda 4 / 12 / 24 birer kez düştü (farklı bölümler, ikisi müziği hiç değişmeyen Ay'da). 7 turun 3'ü, eski sürümün 3 turu temiz; sonraki 3 tur + tam `npm test` 81/81 temiz → makine yükü kaynaklı zamanlama kararsızlığı, müzik değil. Test tarayıcısında ses gerçekten çalışıyor; kararsızlık tekrarlarsa testte müziği kapatmak ilk bakılacak yer.

- [x] **Satürn canlandırma 1 — 67 Rock wheel'e meteor** (19 Eyl 2026): geri bildirim "Satürn sıkıcı" (15 bölümün 8'i tek hamle, "bekle ve kes"). Asılı kapsüle iki yandan sırayla meteor gelir (hız 4, dönem 3,6 sn = çarkın yarım turu, kilitli); çark 170°'den başlar. Ölçüldü: soldakini patlatıp 2,3-3,5 sn'de kesen 3 yıldız; patlatmadan bekleyen ve erken kesen kaybeder; geç kalanı sağdaki meteor bulur, patlatmaya devam eden sonraki pencerede kazanır. par 1 → 2. `npm test` 96/96. Telefonda denenince aynı fikir 61/73'e uygulanacak.

- [x] **Sürüm 2.5 (versionCode 16)** (19 Eyl 2026): 67'nin meteorlu hali; imzalı APK/AAB (`BEX-2.5.apk/.aab`), telefona `adb install -r` ile kuruldu (ilerleme korunur).

- [x] **Satürn canlandırma 2 — 61/68/70/71/72/73** (19 Eyl 2026, 67'yi beğenen geri bildirim üzerine). Ortak kalıp: beklemeyi meteor/kemirgenle doldur, ilk tehdit pencere AÇILMADAN gelsin (şart), ikincisi geç kalanı yakalasın; dönem engelin döngüsüne kilitli.
  - 61 **Ring rider**: iki meteor (sağdaki şart; kes 105°-150°, geç kalan soldakini de patlatıp 215°'ye kadar). par 2.
  - 73 **Twin wheels**: iki meteor, dönem 3 sn = çark yarım turu; soldaki (uyarı 0,8) pencereden (1,8 sn) önce çarpar — ilk denemede 1,8'de kesen patlatmadan kurtuluyordu, meteor öne alındı. par 2.
  - 68 **Moon thief**: dron 180° -> 105° (90°'de hemen kesen kazanıyordu), iki meteor, dönem 4 sn. Patlatan 2,4-4,1 sn'de keser. par 2.
  - 70 **Meteor ferry**: asılı hatta alçak ikinci meteor; ilk denemede (gecikme 1,4) ikinciyi atlayıp x 4,2'de kesen kurtuluyordu -> gecikme 0,9 (çarpmalar ~2,2 / ~3,0 sn). par 3.
  - 71 **Ring gale**: yörünge 45 -> 60°/sn, kemirgen (~3,2 sn'de varır), geç bırakışın kaydığı yere kaya (7,95; 4,0). 3 yıldız 260°-290°, kazanç 255°-305°. Hemen kesen yıldızsız kazanır (rüzgâr taşır; eskiden de böyleydi). par 2.
  - 72 **Beacon crawler**: üç kemirgen (0,6 sn arayla; ~2,9/3,5/4,1 sn'de varır, hepsi pencereden önce). par 4.
  - `npm test` 96/96 (bir turda dokunulmamış Bölüm 4 bir kez düştü, tekrarında temiz — bilinen yük kararsızlığı).

- [x] **Sürüm 2.6 (versionCode 17)** (19 Eyl 2026): Satürn canlandırma (61/67/68/70/71/72/73); imzalı APK/AAB (`BEX-2.6.apk/.aab`), telefona `adb install -r` ile kuruldu.

- [x] **71 hemen kesme açığı kapandı** (19 Eyl 2026): ikinci kaya (6,9; 7,3). Ölçüldü: ilk 0,65 sn'de kesen kaybeder, iyi pencere (258°-290°) ve pencereyi kaçırıp ikinci turda kesme bozulmadı. (6,85; 7,4) açığı tamamen kapatıyordu ama dönen kapsülü ikinci turda vuruyordu. Kalan: ~0,05 sn'lik 2 yıldızlı an. `npm test` 96/96.

- [x] **Sürüm 2.7 (versionCode 18)** (20 Eyl 2026): 71'in ikinci kayası; imzalı APK/AAB (`BEX-2.7.apk/.aab`), telefona `adb install -r` ile kuruldu.

- [x] **Bölüm adları görevlere uyduruldu** (20 Eyl 2026, geri bildirim: "20'de Final yazıyor"). Adlar 15'erlik gezegen görevlerinden önce konmuştu. 15 Night watch → **Homecoming** (Ay finali, kapanış "YOU BROUGHT BEX HOME") · 20 Final run → **Double beat** · 21 Homecoming → **Step down** (ipucu: "every drop on the dark beat") · Mars'taki "Ember"ler (Ember = Dünya): 34 → **Storm climb**, 35 → **Dust lock**, 37 → **Red run**, 45 → **Storm chain** · 50 Ember's end (Jüpiter'in ortası) → **Gate thief** · 61 ipucu çoğul ("meteors"). Kayıtlar sıra numarasıyla tutulduğu için ilerleme etkilenmez. `npm test` 96/96.

- [x] **Sürüm 2.8 (versionCode 19)** (20 Eyl 2026): yeni bölüm adları; imzalı APK/AAB (`BEX-2.8.apk/.aab`), telefona `adb install -r` ile kuruldu.

- [x] **Mağaza malzemeleri 75 bölüme göre tazelendi** (20 Eyl 2026): `docs/store/magaza-metinleri.md` yeniden yazıldı (75 bölüm/beş gezegen görevi/rozetler, 15 mekanik listesi, sürüm notu, yüklenecek paket BEX-2.8.aab). Ekran görüntüleri yenilendi: tohumlanan ilerleme 30 → 66 bölüm, `05-ember-chain` → `05-storm-chain`, yeni `06-saturn-wheel` (67: meteor uçarken) ve `08-badges`; eskiyen `07-finale` çıkarıldı (Bölüm 21 artık görev finali değil, görevler 15'er bölüm). 67 karesinde beklemek kaybettiriyordu (ilk deneme 'TRY AGAIN' kartıyla çıktı) — araç önce meteoru patlatıyor. `docs/proje-ve-yayin-rehberi.md`'deki eskimiş yerler düzeltildi (uygulama adı BEX, 21 bölüm listesi, Capsule-1.0.aab).

- [x] **Gelir modeli kararı + gizlilik politikası sayfası** (20 Eyl 2026): Emre reklam sordu, **reklamsız + tek seferlik açma** seçildi (Ay görevi bedava, kalan 60 bölüm tek ödemeyle açılır; ödüllü reklam ileride isteğe bağlı olarak düşünülebilir). Gerekçe: reklam SDK'sı Avrupa onay penceresi + reklam kimliği izni + yeni veri beyanı getiriyor, oyunun izinsiz/çevrimdışı sadeliğini bozuyor ve bu ölçekte tek satın almadan az kazandırıyor. Politika sayfası `docs/privacy/index.html` (İngilizce + Türkçe, oyunun renkleri, açık/koyu tema). İletişim adresi ve yayın yeri bekliyor: Emre oyuna özel yeni bir e-posta açacak, sayfa ayrı bir HERKESE AÇIK GitHub deposunda Pages ile yayınlanacak (oyun deposu özel kalır). **Satın alma kilidi ilk yayından ÖNCE eklenmeli** — önce bedava yayınlayıp sonra bölüm kilitlemek ilk oyuncuları kızdırır.

- [x] **Gizlilik politikası yayında + satın alma planı** (20 Eyl 2026): sayfa `https://github.com/mrdemirci06/bex-privacy` deposunda (herkese açık, yalnızca `index.html`), iletişim adresi `bexgamecapsule@gmail.com`. Pages ayarı Emre'de. Satın alma kilidinin beş adımlık planı: `docs/satin-alma-plani.md` (hak katmanı → kilit arayüzü → Play Billing eklentisi → Console ürünü + gerçek cihaz testi → metinler).

- [x] **Satın alma Adım 1 — hak katmanı** (20 Eyl 2026): `js/store.js` (`isFull` / `setFull` / `isPaidLevel` / `isLockedByStore`, `FREE_LEVELS = 15`). Kayıt anahtarı `capsule.full.v1`, ilerlemeden ayrı; geliştirici anahtarı `capsule.dev.full`. `save.js · isUnlocked` kilidi dinliyor, `main.js` kilitli bölüme geçişte bölüm ekranına düşüyor (`goLevel`; Adım 2'de satın alma kartı olacak). Ölçüldü: 75 bölümü bitmiş ama satın almamış oyuncuda ilk kilitli 16, 60 bölüm kilitli, CONTINUE 15'te duruyor; dev/satın alma anahtarıyla hepsi açık. Günlük bölüm ve editör serbest. `npm test` 96/96 (test kancası `load()` kilidi dinlemiyor).

- [x] **Eski oyunculara hediye** (20 Eyl 2026, Emre'nin kararı): kilit gelmeden önce 15'ten ileride bölüm bitirmiş kayıtlara tam sürüm açık sayılır (`capsule.gift.v1`; `js/store.js` içinde açılışta bir kez çalışır, ilerlemeyi doğrudan localStorage'dan okur — `save.js` store'u içe aktardığı için ters yön döngü olurdu). Ölçüldü: yalnızca Ay'ı bitirene ve yalnızca günlük oynayana hediye YOK (günlük anahtarları `dly...` sayıya çevrilmediği için elenmiş), 16'yı bitirene ve 75'i bitirene hediye VAR. `npm test` 96/96.

- [x] **Bölüm 2 kolaylaştı** (14 Ara 2026, Emre'nin geri bildirimi: "3 yıldız çok zor"). Ölçüldü: eski hâlde 3 yıldız yalnızca ikinci ip salınımın en sol noktasında kesilirse geliyordu, pencere ~0,16 sn (1,22–1,38 sn); dışarıda bölüm hiç kazanılmıyordu. Yeni yerleşim: kanca 0 (3,5; 12,6) ip 5,5 · kanca 1 (6,6; 11,4) ip 4,4 · kapsül (5,0; 7,31) — daha dar ve alçak salınım, düşüş kısa, yana kayma az. Yıldızlar (2,25; 7,45) (2,4; 6,0) (2,5; 4,6), Bex (2,5; 2,6) ölçülen düşüş yoluna kondu. 3 yıldız penceresi ~0,5 sn (1,1–1,6 sn); erken kesen 2 yıldızla geçer. Test planı: `c.x < 2.8 && c.x > c.px`. `npm test` 96/96.

- [x] **Kumanda çubuğu Bex'i kapatmıyor** (14 Ara 2026, Emre'nin geri bildirimi). Bex hep dünyanın dibinde durduğu ve bölüme göre sağa sola kaydığı için çubuğu taşımak çözmüyordu. `fitCamera` artık dünyayı `#dock`'un üstünde kalan alana sığdırıyor (çubuğun üst kenarı sayfadan ölçülüyor, ölçülemezse 92 px) ve kamerayı o kadar aşağı kaydırıyor. Tuzak: `main.js` her karede kamerayı (sarsıntı için) `WORLD_H/2`'ye geri koyuyordu — artık `camBase` (scene.js) kullanıyor. 360×640'ta sahne ~%10 küçüldü, 390×844'te fark yok. `npm test` 96/96.

- [x] **İpucu ortada ve canlı** (14 Ara 2026, Emre'nin geri bildirimi). `#hint` ekranın ortasında; Baloo 19 px, turkuaz parlayan kenar, mor ışıltılı yarı saydam zemin (kapsül arkada seçilsin diye — koyu zemin 2. bölümde kapsülü saklıyordu). Zıplayarak gelir (`hintPop`), ekrandayken turkuaz-pembe nabızla parlar (`hintGlow`). 3,8 sn sonra kaybolur, dokunuşu geçirir. `uiHint` sınıfı kaldırıp yeniden ekliyor: bölüm 3,8 sn dolmadan yeniden başlarsa da zıplar. Bildirim yazısı (%26) ile çakışmıyor.

- [x] **Yıldızlar ışıldıyor** (14 Ara 2026, Emre'nin geri bildirimi). `js/stars.js`: bekleyen yıldızda 2,6 sn'de bir, her yıldız kendi anında, dört köşeli parıltı çakıp dönerek söner (0,55 sn); o anda yıldızın kendi parlaklığı ve halesi artar, hale aralarda nabız atar. Her yıldızın kendi malzemesi var (paylaşılan `starMat` klonlanıyor; bölüm değişince `dispose`). Toplayınca ~0,5 sn: yıldız şişip küçülür, hale beyazdan altına döner, parıltı dönerek büyür, dışa altın halka açılır. Yalnızca görünüm, oynanışa etkisi yok.

- [ ] **Profesyonel cila planı yazıldı** (14 Ara 2026): `TASARIM-PLANI.md` (proje kökünde) — 5 zayıf nokta, stil tokenları, juice listesi, 75 bölümlük tablo (10 bölüm yerinde yenilenecek: 25·27·28·34·36·40·41·51·58·59; Ay'a dokunulmuyor), bağlayıcı sistemler, 14 aşamalık sıra. Emre'nin onayı bekleniyor; koda dokunulmadı.

- [x] **Cila Aşama 0 — temizlik** (14 Ara 2026, `TASARIM-PLANI.md`). Bellek sızıntısı kapandı: `makeHaloTexture` tek doku döndürüyor; `scene.js`'te `disposeObject` + `keepShared` (paylaşılan malzeme/doku silinmez); `buildItems` eski nesneleri balon ipi/alev/yörünge izi dahil siliyor (main.js'teki yarım temizlik kaldırıldı); kancalar ve solan iplerin malzemesi siliniyor. Ölçüldü (`__capsule.mem`): 21/55/75 30'ar yeniden başlatma ve 75 bölüm gezintisi sonrası şekil/doku sayısı sabit (önce her başlatmada artıyordu). İpucu kazanınca/kaybedince söner (`uiHideHint`) — kartın üstünde kalıyordu. Test kancalarına `mem`, `reset`. `npm test` 96/96.

- [x] **Cila Aşama 1 — stil temeli** (14 Ara 2026). `:root`'a tokenlar: renk (`--danger`, `--ink`, `--bg-top` …), süre (`--t-micro/fast/base/slow`), eğri (`--ease-pop/out/in`); açılır ekranlar bunlara bağlandı. **Hata düzeldi:** menü/kart/görev düğmeleri basınca küçülmüyordu — giriş animasyonu (`subIn`, `gateIn`) `transform`'u kilitliyordu; artık ayrı `translate` özelliği kullanıyor (ölçüldü: 340→330 px). Ortak düğme hissi (hızlı basma + parlama, pop eğrisiyle geri yaylanma). Tık sesi + 8 ms titreşim tek bir belge dinleyicisinde: sonradan oluşan bölüm kutuları da ses veriyor (editör aracındaki çift ses kaldırıldı). Bölüm listesi kaldığın bölüme kayıyor, o kutu turkuaz nabızla işaretli, kutular oradan dışa dalga gibi geliyor; liste/rozet/istatistik kartları sonuç kartı gibi büyüyerek açılıyor. `npm test` 96/96.

- [x] **Cila Aşama 2 — oyun hissi I** (14 Ara 2026). Kesimde 35 ms hit-stop (`S.game.hitstop`; fizik yalnız bekler, adımlar aynı — testler 96/96), kesilen ipin kancada kalan parçası geri seker (`snapBack`, yalnız görsel: o parça kapsüle bağlı değil), kaydırma izi kesim anında kalınlaşıp parlar (`swipe.flash`), 700 ms içindeki ardışık kesimlerde ses perdesi yükselir (`sfx.cut(step)`). Yıldız toplanınca sayaçtaki yuvaya kavisli uçan ışık (`.starFly`, Web Animations; düşük kalitede kapalı, bölüm yenilenince iptal). Kazanma kartında yıldızlar düşerken tek tek `sfx.cardStar` (dolu: artan ding, boş: yumuşak tık; `S.game.runId` ile eski denemenin sesi çalmaz). Teslimde 50 ms durma + 0,3 sn ağır çekim (`impact`, görsel saat `vdt`), kapsül kubbeye oturunca squash & stretch + `sfx.catch`. **Eski hata düzeldi:** kazanınca kapsül her karede fizikteki donmuş yerine geri konuyordu, kubbeye hiç varmıyordu (0,85 birime kadar uzakta asılı kalıyordu). Ölçüm kancası `__capsule.juice()`.

- [x] **Cila Aşama 3 — Bex'in tepkileri** (14 Ara 2026). Bex: kapsül üstünde, yakınında ve düşerken kollarını yanlara açar, gözleri büyür, hedef halkası hızlanır (`antic`); yıldız toplanınca başını yıldıza çevirir, gözleri parlar + `sfx.bip` (`bexLookAt`); Bex'e dokununca sağ kolla el sallar + `sfx.wave` (`isOnBex`/`bexWave`; hamle sayılmaz, yalnız nesneye değmeyen dokunuşta). Kıl payı: diken/açık lazer/uçan meteor/gezegen yüzeyinin çarpma sınırına 0,4 birimden yakın geçip uzaklaşınca kapsülün yanında "CLOSE!" + `sfx.whoosh` + 0,15 sn ağır çekim (aynı tehlikede 2,5 sn bekleme, bölümde en fazla 2). Ölçüldü (test planlarıyla): 11 tehlikeli bölümün 7'sinde hiç, 13/27/73'te 1, 42'de 2 kez. Nesneler: dron sersemleyince başında dönen 3 buz beyazı yıldız (altın = ödül kuralı), meteor parçalanınca turuncu kor + kısa sarsıntı, ped bırakınca geniş turkuaz halka, balon kabuğu dışa açılır (`fx.ring` 4'lük havuz, `fx.embers`). Planlanan "uzaya kaçan kapsülü gözle izleme" ayrıca yapılmadı: baş zaten kapsülü izliyor. `npm test` 96/96.

- [x] **Cila Aşama 4 — bölüm geçişi** (14 Ara 2026). Yeni `js/transition.js` (`irisTo`): ekran eski bölümdeki Bex'in üstüne daire olarak kapanır (300 ms, yavaş başlayıp hızlanan), karanlıkta bölüm yüklenir (+90 ms), yeni Bex'in üstünden açılır (420 ms, yumuşak duran). Kenarda turkuaz parlayan halka (boyutla çizilir, ölçekle değil: kenar hep 3 px). `#iris` maske (radial-gradient), z-index 15, geçerken dokunuş yutulur, çift dokunuş yok sayılır. Bağlandığı yerler: Next level, bölüm listesinden seçim, menü Play/Continue/Daily, görev ekranı Start mission. Yeniden başlatma, Retry ve test kancası geçişsiz; telefonda "hareketi azalt" açıksa atlanır. `main.js`'teki üç tekrar `showLevelSelect(...)` çağrısı `openLevels()`'a toplandı. Ölçüldü: menü → Bölüm 21 akışı (kapanır, yüklenir, açılır, katman temizlenir). `npm test` 96/96.

- [x] **Cila Aşama 5 — par ekranda + Kusursuz sayacı** (14 Ara 2026). HUD'da yıldızların altında `#moves` "MOVES 1 / 3" (hamle = kesim + nesneye dokunuş, par'ı aşınca mercan; yalnız bölümlerde, günlük/editörde yok; her hamlede küçük sıçrama; yalnız değişince yazılır). Menüde Levels altında "✦ 5", bölüm listesinde her görev başlığında "✦ 5/15" (kusursuz bölüm sayısı). Hayalet ipucu Emre'nin kararıyla yapılmadı (TASARIM-PLANI.md §5.5). `npm test` 96/96.
- [x] **Denetim (1 Oca 2027)** — bütün proje incelendi, Playwright ile 8 ekran oranında ölçüldü (konsol hatası yok, oyun alanı her orana sığıyor). Bulunanlar: oynarken Levels açılınca bölüm arkada oynuyordu (ölçüldü), duraklatma yoktu, Android geri tuşu oyunu kapatıyordu, tek hızlı kaydırma iki ipi kesmiyordu, ip/iz geometrisi her karede yeniden üretiliyordu (~7,8 yeni GPU tamponu/kare), kalite otomatiği yalnız menüde ölçüyordu.
- [x] **Duraklatma + Android geri tuşu** (1 Oca 2027). Dock'ta yeni ❚❚ düğmesi ve `#pause` kartı (Resume · Restart · Levels · Main menu). Oynarken Levels açılınca ve uygulama arka plana geçince oyun duraklar (`S.game.paused`; oyun durumu play/win/lose değişmez, fizik/sayaç/çizim durur, müzik kısılır `music.duck`). `@capacitor/app` eklendi: geri tuşu en üstteki katmanı kapatır, oynarken duraklatır, duraklatılmışken devam ettirir, yalnız ana menüde çıkar (`handleBack`, test kancası `__capsule.back`). Arka plandan dönüşte ses artık her dokunuşta uyanıyor (eskiden yalnız düğmede). Ölçüldü: duraklatınca kapsül 2 sn yerinde, sayaç 12→12; debug APK derleniyor. `npm test` 96/96.
- [x] **Satın alma Adım 2 — kilit arayüzü** (1 Oca 2027, `docs/satin-alma-plani.md`). Yeni `#unlock` kartı (Moon badge earned · 60 level / 4 görev · gezegen kartları · Unlock full game · Restore purchase). Açıldığı yerler: ücretli kilitli bölüm kutusu, görev başlığındaki **Unlock** düğmesi, Ay görevinden sonra "Start mission", menüde CONTINUE (Ay bitmişse "Moon complete · unlock 60 more levels"). Geçiş sahnesi de artık kilidi atlamıyor (`goLevel`). `store.js`: `buyFull()` / `restorePurchases()` şimdilik dürüstçe "unavailable" döner → kart "Purchases are not available in this version yet" der; Adım 3'te yalnız bu iki fonksiyon değişecek. Bölüm listesinde görev başlığı iki satır oldu (ad üstte, açıklama altta). Playwright ile gerçek akış doğrulandı (Bölüm 15 çözüldü → kapanış → görev ekranı → Start mission → kart). `npm test` 96/96.
- [x] **Hızlı kaydırma + performans** (1 Oca 2027). (1) Tek hızlı kaydırma artık yolundaki **bütün** ipleri keser (eskiden ilk ipte duruyordu; ölçüldü: 2 ipin 1'i → 2'si). (2) İp, kaydırma izi ve balon ipi her karede yeni GPU tamponu açmıyor: geometri bir kez kuruluyor, yalnız konumlar yazılıyor (`scene.js · makeTubeGeo/writeTube`). Ölçüldü: kare başına yeni tampon 7,8 → 0 (yükleme ~45 KB/kare kaldı). (3) Kalite otomatiği artık yalnız ilk 3 sn'ye (çoğu zaman menüye) bakmıyor: oynarken 3 sn'lik pencerelerle ölçüyor, menü/duraklatma/takılma sayılmıyor, 45 FPS altında bir kez düşük kaliteye geçiyor. Ekran görüntüleriyle ip görünümü kontrol edildi. `npm test` 96/96.
- [x] **Arayüz tasarım sistemi** (1 Oca 2027, `css/ui.css` sonundaki "TASARIM SISTEMI" bölümü). Ortak ölçüler (köşe, yüzey, gölge, karartma, 44 px dokunma hedefi). Emoji/glif ikonlar yerine tek çizgi SVG ikon seti (`.ic .ic-pause/grid/restart/sound/mute/lock/close/play/home/spark/medal/pencil` — dosya yok, CSS maskesi). Bölüm/rozet/duraklatma/tam sürüm kartları aynı cam yüzeyde; kartlar 320 px ekranda artık taşmıyor (ölçüldü: 321 → sığıyor). Kısa ekranda menü sıkışıyor, logo tepeden kesilmiyor. Ses çipi 44 px, kart × ve Unlock düğmesinin basılabilir alanı büyüdü, menü düğmeleri en az 48 px. Klavye odak halkası, "animasyonları kaldır" ayarına uyum. **E1:** ipucu metin uzunluğuna göre 2,2–3,8 sn kalıyor ve ilk dokunuşta kayboluyor. 5 ekran oranında (320×568 → 800×1280) bütün ekranlar ölçüldü, konsol hatası yok. Duraklatma/geri tuşu/kilit denetimleri yeniden geçti. `npm test` 96/96.
- [x] **Görsel yenileme — Sleek Sci-Fi** (1 Oca 2027, Emre onayladı: stil Sleek Sci-Fi, Bex amber kalır, palet onaylı). (1) Tek palet kaynağı `js/palette.js` (PAL/LIGHT/GLOW) + CSS'te aynı değerler; parlama dokusu nötr beyaz (eskiden sarıya boyalıydı, turkuaz/magenta haleler kirli görünüyordu). (2) Nesne renkleri palete bağlandı: tutunma halkası ve raylar altın değil (altın = ödül), mini gezegen mor, düşman gözleri (dron, kemirgen) mercan, rüzgâr açık turkuaz. (3) Gökyüzü: alt ton her görevde aynı derin uzay, görev rengi tepeden iner; gökte görev renginde bulutsu (düşük kalitede kapalı); yıldız tozu yuvarlak ve farklı parlaklıkta (eskiden kare piksel). (4) Bex: şekil ve amber aynı; siluet kenar ışığı turkuaz, iniş halkası turkuaz. Kesim kıvılcımı ipin renginde. Editör araçları SVG ikon. Her adımda galeri ekran görüntüsü, `npm test` 96/96. (5) Android 7–11 açılış görselleri yeniden üretildi: uzay gradyanı + köşeleri temiz ikon (eskiden ikonun çevresinde koyu kare görünüyordu); PNG yerine JPEG, toplam 5,1 MB → 0,7 MB, debug APK 11,7 → 11,2 MB. Uygulama ikonu (Bex illüstrasyonu) bilerek değiştirilmedi: kodla çizilen SVG ondan zayıf kalırdı.
- [x] **Son denetim (1 Oca 2027)** — bütün oyun yeniden test edildi: `npm test` 96/96, Android debug derlemesi geçti, 7 ekran boyutunda taşma ve konsol hatası yok; duraklatma, geri tuşu, hızlı kaydırma, kilit ekranı düzeltmeleri yerinde. Yeni bulunup düzeltilenler: editörde alttaki çubuk araçların üstüne biniyordu (`body.editing`), nebula düz kenarlı görünüyordu (kenar maskesi + opaklık 0,2), 320 px'te kazanma kartındaki ışıklar alt satıra düşüyordu, bölüm listesinde nabız halkası kesiliyordu. Açık kalanlar: gerçek telefon/FPS/çentik denenmedi, Play Billing bağlı değil, `npm audit` 13 uyarı (düzeltilmedi).
- [x] **Sürüm 2.9 (1 Oca 2027)** — versionCode 20, imzalı `BEX-2.9.apk` (5,69 MB) `PROJELER\PAKETLER\bex` içinde; imza 2.8 ile aynı (üstüne kurulabilir). Telefonda henüz denenmedi.

## Durum
Yol haritasındaki bütün adımlar (1–19) bitti. Oyun: **50 bölüm, iki evren**, bölüm sonu sahnesi, günlük bölüm, seviye editörü, ana menü, sentez müzik; web (PWA) ve Android uygulaması olarak çalışıyor.

## Test notu
Chrome dikey emülasyon (390×844) ile render doğrulandı; konsol hatası yok.
