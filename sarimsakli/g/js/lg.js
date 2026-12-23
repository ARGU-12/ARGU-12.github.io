// The whole game in Polish or English. Dialogues are always Polish, with English subtitles if wanted.
'use strict';
const LG = { en: QS.en, T: {}, X: [] };
{ try { const v = localStorage.getItem('gta-sar-lang'); if (v) LG.en = v === 'en'; } catch (e) { } if (!MAP.quests) LG.en = true;
  const T_ = `Play|Oyna
Resume|Oyuna dön
In the air|Havada
On the water|Suda
Headlights|Farlar
Left click|Sol tık
Right click|Sağ tık
Your progress here is saved|İlerlemen kaydedildi
Menu|Menü
Map|Harita
Close|Kapat
Garage|Garaj
Pick anything. It appears in front of you.|İstediğini seç, önünde belirsin.
Spawn|Getir
Paused|Duraklatıldı
Cheats|Hileler
Cars, lorry, bus, monster truck, motorbikes|Arabalar, kamyon, otobüs, canavar kamyon, motorlar
Cars, lorry, bus, monster truck, motorbikes, or press N|Arabalar, kamyon, otobüs, canavar kamyon, motorlar. Kısayol: N
Open|Aç
Appears in front of you|Önünde belirir
Appears in front of you, or press G|Önünde belirir. Kısayol: G
Appears in front of you, or press T|Önünde belirir. Kısayol: T
Helicopter|Helikopter
Fly anywhere|İstediğin yere uç
Fast sports saloon|Hızlı spor sedan
Fastback coupe, 560 hp, nitro|Kupe, 560 beygir, nitro
Big off-roader|Büyük arazi aracı
Bison pickup|Bison kamyonet
Large double-cab pickup|Çift kabinli büyük kamyonet
Monster truck|Canavar kamyon
Rolls over almost anything|Neredeyse her şeyin üstünden geçer
Wędrowiec camper|Gezgin karavan
High-roof camper with boards on top|Yüksek tavanlı karavan, üstünde sörf tahtaları
Cargo lorry|Kamyon
9 metres, heavy, pushes cars away|9 metre, ağır, arabaları iter
City bus|Şehir otobüsü
12 metres long|12 metre uzunluğunda
Sokolik sport bike|Şahin spor motor
Quickest thing here|Buranın en hızlısı
Szosa cruiser|Yolcu cruiser
Heavy twin, low seat|Ağır, alçak seleli
Osa scooter|Arı scooter
Small and nimble|Küçük ve çevik
e-scooter|elektrikli scooter
Green rental scooter, silent, about 30 km/h|Yeşil kiralık scooter, sessiz, saatte 30 km kadar
Cars|Arabalar
Big ones|Büyükler
Bikes|Motorlar
Two wheels|İki teker
Money|Para
A little help|Küçük bir yardım
Cheat|Hile
Cannot be hurt|Yaralanmazlık
On|Açık
Off|Kapalı
Turn off|Kapat
Turn on|Aç
Jobs|İşler
Guide me|Yol göster
Go|Git
Bag|Çanta
Empty. Markets and cafés sell food.|Boş. Marketlerde ve kafelerde yiyecek satılır.
Use|Kullan
Settings|Ayarlar
Time of day|Günün saati
Messages on screen|Ekrandaki mesajlar
Only important|Sadece önemliler
All|Hepsi
None|Hiçbiri
Look sensitivity|Kamera hassasiyeti
Sound|Ses
Car sound|Araba sesi
Graphics|Grafik
Low|Düşük
Medium|Orta
High|Yüksek
Graphics saved|Grafik ayarı kaydedildi
Applies after you reload the page|Sayfayı yenileyince geçerli olur
Controls|Kontroller
W A S D|W A S D
Mouse|Fare
Space|Boşluk
Left stick|Sol çubuk
Drag right side|Ekranın sağı
Centre button|Ortadaki düğme
Move, push fully to sprint|Yürü, sonuna kadar itersen koşarsın
Look around|Etrafa bak
Doors, cars, shelves|Kapılar, arabalar, raflar
Jump, swim up, fly up, handbrake|Zıpla, yüksel, el freni
Crouch, swim down, fly down, look back in a car|Çömel, alçal, arabada arkaya bak
Correct the building in front of you|Önündeki binayı düzelt
Move or drive|Yürü veya sür
Look|Bak
Sprint, swim faster|Koş, hızlı yüz
Crouch, dive, fly down, look back|Çömel, dal, alçal, arkaya bak
Camera in the car|Araba kamerası
Doors, cars, boats, helicopters|Kapılar, konuşma, araçlar
Spawn the Isar GT|Isar GT getir
Spawn a helicopter|Helikopter getir
Garage: 13 vehicles|Garaj: 13 araç
Hide or show everything on screen|Ekrandaki her şeyi gizle veya göster
Nitro in the Halny V8|Halny V8 nitro
Horn, hold it|Korna, basılı tut
Car lights|Farlar
Lights|Farlar
Eat or drink|Ye veya iç
Eat|Ye
Eat from your bag|Çantandan ye
Pause|Duraklat
Pause and menu|Duraklat ve menü
Menu, map, settings|Menü, harita, ayarlar
Correct the building you look at|Baktığın binayı düzelt
Jump|Zıpla
Crouch|Çömel
Dive|Dal
Up|Yukarı
Down|Aşağı
Brake|Fren
Back|Geri
View|Kamera
Horn|Korna
Edit|Düzelt
Gun|El
Tap the map to set a route. Tap a place you have found to travel there.|Rota için haritaya dokun. Bulduğun bir yere dokunursan oraya gidebilirsin.
Click the map to set a route. Click a place you have found to travel there.|Rota için haritaya tıkla. Bulduğun bir yere tıklarsan oraya gidebilirsin.
Clear route|Rotayı sil
Set route|Rota çiz
Travel here|Oraya git
You have arrived|Vardın
Get out|İn
Jump with a parachute|Paraşütle atla
Parachute open|Paraşüt açıldı
Steer it with the movement keys|Yürüme tuşlarıyla yön ver
Leave the market|Marketten çık
Walk up to a shelf to buy. The till has delivery work.|Almak için rafa yaklaş. Kasada teslimat işi var.
Take a delivery job|Teslimat işi al
Fly the helicopter|Helikoptere bin
Get in the boat|Tekneye bin
Borrow this bike|Bu motoru ödünç al
Borrow this bus|Bu otobüsü ödünç al
Borrow this car|Bu arabayı ödünç al
Drive|Bin
Not enough money|Paran yetmiyor
Deliveries, races and camps pay|Görevlerden ve yarışlardan para kazanırsın
Deliveries and races pay|Görevlerden ve yarışlardan para kazanırsın
Your bag is empty|Çantan boş
Buy food in a market or café|Marketten veya kafeden yiyecek al
Tap Eat to use it|Kullanmak için Ye’ye dokun
Press Q to eat or drink|Yemek veya içmek için Q
Delivery job|Teslimat işi
Finish your current job first|Önce elindeki işi bitir
Take an order to a customer in town|Kasabadaki bir müşteriye sipariş götür
Take job|İşi al
Delivered|Teslim edildi
Job failed|İş başarısız
Out of time|Süre doldu
Edge of the map|Haritanın sonu
The mapped area ends here|Harita burada bitiyor
Engine is smoking|Motordan duman çıkıyor
Get it fixed at the petrol station, or take another car|Benzinlikte tamir ettir veya başka araba al
Isar GT, 405 kW|Isar GT, 405 kW
Behind the wheel|Direksiyondasın
Drift slides the tail, View changes the camera|Drift arkayı kaydırır, Kamera görüşü değiştirir
Space slides the tail, V changes the camera, C looks back, L is the lights|Boşluk arkayı kaydırır, V kamera, C arkaya bak, L farlar
Boat|Tekne
Use the stick to steer|Çubukla yön ver
W and S for throttle, A and D to steer|W ve S gaz, A ve D dümen
Hold Up to take off, Down to land, stick to fly|Kalkmak için Yukarı’ya, inmek için Aşağı’ya basılı tut, çubukla uç
Hold Space to take off, C to go down, W A S D to fly|Kalkmak için Boşluk’a basılı tut, C ile alçal, W A S D ile uç
The car is flooded|Araba su aldı
Swim back to shore|Kıyıya yüz
Boats are moored just off the beach|Tekneler kıyının hemen açığında
Swim over and press E to get in|Yanına yüz, E’ye bas ve bin
Get in the helicopter beside you|Yanındaki helikoptere bin
Up and Down buttons to climb and descend|Yukarı ve Aşağı düğmeleriyle yüksel ve alçal
Space climbs, C descends|Boşluk yükselir, C alçalır
A helicopter and two cars are in front of you. Walk up and tap|Önünde bir helikopter ve iki araba var. Sarı ünlem, sana görevi olan biri demek
A helicopter and two cars are in front of you. Walk up and press E|Önünde bir helikopter ve iki araba var. Sarı ünlem, sana görevi olan biri demek (E)
Go outside first|Önce dışarı çık
No room here|Burada yer yok
Walk to a more open spot|Daha açık bir yere yürü
Press E to get in|Binmek için E
Walk up and tap to get in|Binmek için yaklaş ve dokun
The car is on fire|Araba yanıyor
Tap Get out|İn’e dokun
Press E to get out|İnmek için E
Off the bike|Motordan düştün!
Walk over and pick it up|Yanına git ve kaldır
Hit something hard and you fly off|Sert çarparsan uçarsın
Get off the tram first|Önce in
First-aid kit|İlk yardım çantası
Café|Kafe
Restaurant|Lokanta
Pharmacy|Eczane
Ice cream|Dondurma
Hotel|Otel
Petrol station|Benzinlik
Market|Pazar
Weekly bazaar|Semt pazarı
Bakery|Fırın
Corner shop|Bakkal
Cosmetics|Kozmetik
Spa|Hamam ve masaj
Sleep until morning|Sabaha kadar uyu
Wake at 08:00 fully rested|08:00’de dinlenmiş uyan
Nap until sunset|Günbatımına kadar kestir
Wake at 19:15|19:15’te uyan
Bath and massage|Hamam ve masaj
Full health and stamina|Tam sağlık ve enerji
Repair your car|Arabanı tamir ettir
Park within 30 m of the pumps|Pompaların 30 metre yakınına park et
Helicopter tour|Helikopter turu
Get out of the car first|Önce arabadan in
No building here|Burada bina yok
Walk up to one and look at it|Birine yaklaş ve ona bak
You passed out|Bayıldın
a side street|bir ara sokak
the petrol station|benzinlik
Petrol|Benzinlik
Two cars are in front of you. Walk up and tap Drive|Önünde iki araba var. Yaklaş ve Bin’e dokun
Two cars are in front of you. Walk up and press E|Önünde iki araba var. Yaklaş ve E’ye bas
All 40 balloons popped|40 balonun hepsi patladı
Watched the sunset from Şeytan Sofrası|Şeytan Sofrası’ndan günbatımını izledin
Water|Su
Ayran|Ayran
Simit|Simit
Chocolate|Çikolata
Cheese and olives|Peynir ve zeytin
Tomatoes|Domates
Tea|Çay
Ayvalık tostu|Ayvalık tostu
Adana kebap|Adana kebap
Olive oil|Zeytinyağı
Altınova to the shore|Altınova’dan sahile
From the edge of town across the plain to the İskele shore.|Kasabanın ucundan ovayı geçip İskele sahiline.
Altınova to Sarımsaklı|Altınova’dan Sarımsaklı’ya
The long coast road, about twelve kilometres.|Uzun sahil yolu, yaklaşık on iki kilometre.
Altınova back streets|Altınova ara sokakları
On foot through the narrow streets south of the main road.|Ana caddenin güneyindeki dar sokaklarda yaya.
Home to old Küçükköy|Tepeden eski Küçükköy’e
From the start point up to the stone village.|Yamaçtan yukarı, taş evli köye.
Küçükköy lanes|Küçükköy sokakları
On foot through the cobbled lanes of the old village.|Eski köyün arnavut kaldırımlı sokaklarında yaya.
Beach road to Badavut|Sahil yolundan Badavut’a
Drive the coast road from the centre to Badavut.|Merkezden Badavut’a sahil yolunu sür.
Climb to Şeytan Sofrası|Şeytan Sofrası tırmanışı
Race up to the Devil’s Table viewpoint.|Seyir tepesine kadar yarış.
Sarımsaklı swim|Sarımsaklı yüzme yarışı
Swim round the buoys off the main beach.|Ana plajın açığındaki şamandıraların etrafında yüz.
Boat to Çıplak Ada|Tekneyle Çıplak Ada’ya
Take a boat west around the cape to the island.|Tekneyle batıya, burnu dolaşıp adaya git.
Altınova shore to the beach by air|Altınova sahilinden plaja uçuş
Follow the coast from the Altınova shore to the Sarımsaklı beach.|Altınova sahilinden Sarımsaklı plajına kıyıyı izle.
Fly over Küçükköy, Şeytan Sofrası, Tuz Gölü and the beach.|Küçükköy, Şeytan Sofrası, Tuz Gölü ve plajın üstünde uç.
Correct this building|Bu binayı düzelt
Save|Kaydet
Cancel|Vazgeç
Reset|Sıfırla
Floors, ground floor included|Kat sayısı, zemin kat dahil
One floor more|Bir kat fazla
One floor less|Bir kat az
Building type|Bina tipi
Villa with garden|Bahçeli villa
Apartment block|Apartman
Modern block|Modern bina
Simple flats|Sade daireler
Stone house|Taş ev
Glass balconies|Cam balkonlar
Plain walls|Düz duvar
Wall colour|Duvar rengi
Roof|Çatı
Tiled|Kiremit
Flat|Düz
Roof colour|Çatı rengi
Balconies|Balkonlar
One side|Tek cephe
Two sides|İki cephe
All sides|Her cephe
Balcony colour|Balkon rengi
Trim colour|Pervaz rengi
Top floor colour|Üst kat rengi
Ground floor|Zemin kat
Homes|Konut
Shops|Dükkân
Solar water heaters|Güneş enerjisi
Yes|Var
No|Yok
Sign with a name|İsimli tabela
Leave empty for no sign|Tabela yoksa boş bırak
Sign text|Tabela yazısı
Sign colour|Tabela rengi
Same design nearby|Yakındaki aynı binalar
No similar buildings nearby|Yakında benzer bina yok
Paste copied look|Kopyalanan görünümü yapıştır
Copy look|Görünümü kopyala
Look copied|Görünüm kopyalandı
Building saved|Bina kaydedildi
Saved in this browser only|Yalnızca bu tarayıcıda kaydedildi
The shared copy could not be updated|Ortak kopya güncellenemedi
This one can’t be edited|Bu düzeltilemiyor
Mosques and canopies have a fixed model|Camilerin ve sundurmaların modeli sabit
Engine dying|Motor gidiyor`; for (const l of T_.split('\n')) { const i = l.indexOf('|'); LG.T[l.slice(0, i)] = l.slice(i + 1); }
  LG.T[MAP.text] = MAP.textPl || MAP.text; LG.T[MAP.small] = MAP.smallPl; LG.T[MAP.credit] = MAP.creditPl;
  const D = s => LG.t(s); LG.X = [[/^(.+) Pays (.+), best (.+) s$/, (m, a, b, c) => `${D(a)} Ödül ${b}, rekor ${c} sn`], [/^(.+) Pays (.+)$/, (m, a, b) => `${D(a)} Ödül ${b}`], [/^(?:Ride|Drive) the (.+)$/, (m, a) => 'Bin: ' + D(a)], [/^Buy (.+) for (.+)$/, (m, a, b) => `Al: ${D(a)}, ${b}`], [/^Enter (.+)$/, 'Gir: $1'], [/^Visit (.+)$/, (m, a) => 'Uğra: ' + D(a)], [/^Check in at (.+)$/, 'Yerleş: $1'], [/^Start: (.+)$/, (m, a) => 'Başla: ' + D(a)], [/^Reach every marker in (.+) s$/, 'Bütün işaretlere $1 saniyede ulaş'], [/^(.+): marker (\d+) of (\d+)$/, (m, a, b, c) => `${D(a)}: ${b}/${c}`], [/^Deliver(?:y)? to (.+)$/, (m, a) => 'Teslimat: ' + D(a)], [/^(.+) km, (.+) s, pays (.+)$/, '$1 km, $2 sn, ücret $3'], [/^\+(\d+) health, \+(\d+) stamina$/, 'Sağlık +$1, enerji +$2'], [/^\+(\d+) health$/, 'Sağlık +$1'], [/^\+(\d+) stamina$/, 'Enerji +$1'], [/^Jump there, (.+) km away$/, (m, a) => `Oraya geç, ${a.replace('.', ',')} km uzakta`], [/^(.+), (\d+) of (\d+) places found, (\d+) of (\d+) races finished$/, '$1, yerler $2/$3, yarışlar $4/$5'], [/^Found\. (\d+) m away$/, 'Bulundu, $1 m uzakta'], [/^Not visited yet\. (\d+) m away$/, 'Henüz gidilmedi, $1 m uzakta'], [/^Found (.+) \((\d+) of (\d+)\)$/, 'Bulundu: $1 ($2/$3)'], [/^Patched up for (.+)$/, 'Tedavi ücreti: $1'], [/^Condition (\d+)%$/, 'Durum: %$1'], [/^Body (\d+)%$/, 'Hasar durumu %$1'], [/^km\/h, (\d+) m up(.*)$/, (m, a, b) => `km/sa, ${a} m yüksekte${b ? ', hasarlı' : ''}`], [/^km\/h, damaged$/, 'km/sa, hasarlı'], [/^km\/h$/, 'km/sa'], [/^(\d+) s$/, '$1 sn'], [/^(.+): ([\d.]+) s(, your best time)?$/, (m, a, b, c) => `${D(a)}: ${b} sn${c ? ', rekorun' : ''}`], [/^(.+) ready$/, (m, a) => D(a) + ' hazır'], [/^(.+) in your bag$/, (m, a) => D(a) + ' çantanda'], [/^(.+) × (\d+)$/, (m, a, b) => `${D(a)} × ${b}`], [/^Use for (\d+) similar buildings$/, 'Benzer $1 binaya uygula'], [/^(\d+) buildings updated$/, '$1 bina güncellendi'], [/^(.+) (\d+)$/, (m, a, b) => LG.T[a] ? LG.T[a] + ' ' + b : m], [/^(.+), own colour$/, (m, a) => D(a) + ', kendi rengin']];
}
LG.t = function (s) { if (LG.en || typeof s !== 'string' || !s) return s; const a = LG.T[s]; if (a !== undefined) return a; for (const [r, f] of LG.X) if (r.test(s)) return s.replace(r, f); return s; };
if (MAP.quests) {
  { const e0 = el; el = function (t, c, x) { return e0(t, c, typeof x === 'string' ? LG.t(x) : x); }; }
  { const t0 = toast; toast = function (t, s, ms) { return t0(LG.t(t), LG.t(s), ms); }; const p0 = panel; panel = function (a, b, f) { return p0(LG.t(a), LG.t(b), f); }; const v0 = VEH.open; VEH.open = function () { v0.call(VEH); for (const i of ['ptitle', 'psub']) $(i).textContent = LG.t($(i).textContent); }; }
  LG.dom = function () { for (const b of document.querySelectorAll('.st button')) b.textContent = LG.en ? b._en : b._pl; document.documentElement.lang = LG.en ? 'en' : 'tr'; for (const q of ['#play', '#titlep', '#titles', '#pad button', '#spawn button span', '#pclose', '#mclose', '#s-gar span', '#ctl kbd', '#ctl span', '#ctl div']) for (const e of document.querySelectorAll(q)) { if (e.children.length) continue; e._en ??= e.textContent; e.textContent = LG.t(e._en); } const g = $('s-gar'); if (g) for (const n of g.childNodes) if (n.nodeType === 3 && n.data.trim()) { n._en ??= n.data; n.data = LG.t(n._en.trim()); } for (const b of document.querySelectorAll('.lang:not(.st) button')) b.setAttribute('aria-pressed', String((b.dataset.l === 'en') === LG.en)); };
  LG.set = function (en) { LG.en = QS.en = en; try { localStorage.setItem('gta-sar-lang', en ? 'en' : 'pl'); } catch (e) { } QS.save(); LG.dom(); };
  LG.sw = function () { const d = document.createElement('div'); d.className = 'lang'; for (const [l, n] of [['pl', 'Türkçe'], ['en', 'English']]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.l = l; b.textContent = n; b.setAttribute('aria-pressed', String((l === 'en') === LG.en)); b.onclick = () => { LG.set(l === 'en'); if (G.mode === 'panel') openMenu(); }; d.append(b); } return d; };
  { const s = document.createElement('style'); s.textContent = '.lang{display:inline-flex;border-radius:7px;overflow:hidden;border:2px solid #fff;flex:none}.lang button{border:0;background:rgba(9,26,34,.55);color:#fff;font-weight:600;font-size:17px;min-height:40px;padding:4px 14px;cursor:pointer}.lang button[aria-pressed=true]{background:#fff;color:#13292f}#title .lang{position:absolute;right:max(16px,env(safe-area-inset-right));top:calc(16px + env(safe-area-inset-top))}@media(max-width:760px){#title .lang{position:static;align-self:flex-start;order:0;margin:0 0 14px}}#panel .lang{border-color:#13292f}#panel .lang button{background:none;color:#13292f}#panel .lang button[aria-pressed=true]{background:#13292f;color:#fff}'; document.head.append(s); $('title').insertBefore(LG.sw(), $('play')); }
  { const t0 = txt; void t0; const h0 = hud; hud = function (dt) { h0(dt); if (LG.en) { if (LG.was) { LG.was = 0; for (const i of ['actt', 'gsm', 'jobt', 'jobs', 't-jump', 't-dive', 't-eat', 't-gun']) { const e = $(i); if (e && e._t) e.textContent = e._t; } } return; } LG.was = 1; for (const i of ['actt', 'gsm', 'jobt', 'jobs', 't-jump', 't-dive', 't-eat', 't-gun']) { const e = $(i); if (!e || !e._t) continue; const v = LG.t(e._t); if (e.textContent !== v) e.textContent = v; } }; }
  { const m0 = openMenu; openMenu = function () { m0(); const r = el('div', 'row'); r.append(el('b', '', 'Dil / Language'), LG.sw()); const b = $('pbody'); b.prepend(r); }; }
  { const b0 = $('title'); new MutationObserver(() => { if (!b0.hidden) LG.dom(); }).observe(b0, { attributes: true, attributeFilter: ['hidden'] }); LG.dom(); }
}
