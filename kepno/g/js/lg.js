// The whole game in Polish or English. Dialogues are always Polish, with English subtitles if wanted.
'use strict';
const LG = { en: QS.en, T: {}, X: [] };
{ try { const v = localStorage.getItem('gta-kep-lang'); if (v) LG.en = v === 'en'; } catch (e) { } if (!MAP.quests) LG.en = true;
  const T_ = `Play|Graj
Resume|Wróć do gry
In the air|W powietrzu
On the water|Na wodzie
Headlights|Światła
Spawn a helicopter|Przywołaj helikopter
Fly over the station, Sky Tower, the Odra islands and the cathedral.|Lot nad dworcem, Sky Tower, wyspami na Odrze i katedrą.
Under Most Pokoju and Most Grunwaldzki.|Pod mostem Pokoju i mostem Grunwaldzkim.
Ammo|Amunicja
Left click|Lewy przycisk
Right click|Prawy przycisk
Shoot|Strzał
Aim|Celowanie
Reload|Przeładowanie
1 to 7|1 do 7
Hands, pistol, shotgun, rifle, SMG, sniper, rocket|Broń
Change map|Zmień mapę
Your progress here is saved|Postęp jest zapisany
Menu|Menu
Map|Mapa
Close|Zamknij
Garage|Garaż
Pick anything. It appears in front of you.|Wybierz, co chcesz. Pojawi się przed tobą.
Spawn|Wybierz
Paused|Pauza
Cheats|Kody
Cars, lorry, bus, monster truck, motorbikes|Samochody, ciężarówka, autobus, monster truck, motocykle
Cars, lorry, bus, monster truck, motorbikes, or press N|Samochody, ciężarówka, autobus, monster truck, motocykle. Klawisz N
Open|Otwórz
Appears in front of you|Pojawi się przed tobą
Appears in front of you, or press G|Pojawi się przed tobą. Klawisz G
Appears in front of you, or press T|Pojawi się przed tobą. Klawisz T
Helicopter|Helikopter
Fly anywhere|Leć, gdzie chcesz
Fast sports saloon|Szybka limuzyna sportowa
Fastback coupe, 560 hp, nitro|Coupé, 560 KM, nitro
Big off-roader|Duża terenówka
Bison pickup|Pickup Bison
Large double-cab pickup|Duży pickup z podwójną kabiną
Rolls over almost anything|Przejedzie prawie po wszystkim
Wędrowiec camper|Kamper Wędrowiec
High-roof camper with boards on top|Wysoki kamper z deskami na dachu
Cargo lorry|Ciężarówka
9 metres, heavy, pushes cars away|9 metrów, ciężka, spycha auta
City bus|Autobus miejski
12 metres long|12 metrów długości
Sokolik sport bike|Motocykl Sokolik
Quickest thing here|Najszybszy w mieście
Szosa cruiser|Motocykl Szosa
Heavy twin, low seat|Ciężki, z niskim siodłem
Osa scooter|Skuter Osa
Small and nimble|Mały i zwinny
e-scooter|hulajnoga elektryczna
Green rental scooter, silent, about 30 km/h|Zielona, na wynajem, cicha, około 30 km/h
Cars|Samochody
Big ones|Duże
Bikes|Jednoślady
Two wheels|Jednoślady
Money|Pieniądze
A little help|Mała pomoc
Cheat|Kod
Cannot be hurt|Nieśmiertelność
On|Tak
Off|Nie
Turn off|Wyłącz
Turn on|Włącz
Jobs|Zlecenia
Guide me|Prowadź
Go|Jedź
Bag|Plecak
Empty. Markets and cafés sell food.|Pusty. Jedzenie kupisz w sklepach i kawiarniach.
Use|Użyj
Settings|Ustawienia
Time of day|Pora dnia
Messages on screen|Komunikaty na ekranie
Only important|Tylko ważne
All|Wszystkie
None|Żadne
Look sensitivity|Czułość kamery
Sound|Dźwięk
Car sound|Dźwięk auta
Graphics|Grafika
Low|Niska
Medium|Średnia
High|Wysoka
Graphics saved|Zapisano grafikę
Applies after you reload the page|Zadziała po odświeżeniu strony
Controls|Sterowanie
Trams|Tramwaje
Nearest Żabka|Najbliższa Żabka
W A S D|W A S D
Mouse|Mysz
Space|Spacja
Left stick|Lewy drążek
Drag right side|Prawa strona ekranu
Centre button|Przycisk na środku
Move, push fully to sprint|Ruch, wychyl do końca, by biec
Look around|Rozglądanie się
Doors, cars, shelves|Drzwi, auta, półki
Jump, swim up, fly up, handbrake|Skok, w górę, hamulec ręczny
Crouch, swim down, fly down, look back in a car|Kucanie, w dół, widok do tyłu w aucie
Correct the building in front of you|Popraw budynek przed tobą
Move or drive|Ruch i jazda
Look|Rozglądanie się
Sprint, swim faster|Bieg
Crouch, dive, fly down, look back|Kucanie, w dół, widok do tyłu
Camera in the car|Kamera w aucie
Doors, cars, boats, helicopters|Drzwi, rozmowy, auta, helikoptery
Doors, cars, trams, boats, helicopters|Drzwi, rozmowy, auta, tramwaje, helikoptery
Spawn the Isar GT|Przywołaj Isar GT
Spawn a helicopter|Przywołaj helikopter
Garage: 13 vehicles|Garaż: 13 pojazdów
Hide or show everything on screen|Ukryj lub pokaż wszystko na ekranie
Nitro in the Halny V8|Nitro w Halnym V8
Horn, hold it|Klakson, przytrzymaj
Car lights|Światła
Lights|Światła
Eat or drink|Jedz lub pij
Eat|Jedz
Eat from your bag|Jedz z plecaka
Pause|Pauza
Pause and menu|Pauza i menu
Menu, map, settings|Menu, mapa, ustawienia
Correct the building you look at|Popraw budynek, na który patrzysz
Jump|Skok
Crouch|Kucnij
Dive|W dół
Up|Góra
Down|Dół
Brake|Ręczny
Back|Tył
View|Widok
Horn|Klakson
Edit|Edycja
Gun|Ręce
Tap the map to set a route. Tap a place you have found to travel there.|Dotknij mapy, by wyznaczyć trasę. Dotknij odkrytego miejsca, by się tam przenieść.
Click the map to set a route. Click a place you have found to travel there.|Kliknij mapę, by wyznaczyć trasę. Kliknij odkryte miejsce, by się tam przenieść.
Clear route|Usuń trasę
Set route|Wyznacz trasę
Travel here|Przenieś się tutaj
You have arrived|Jesteś na miejscu
Get out|Wysiądź
Jump with a parachute|Skocz ze spadochronem
Parachute open|Spadochron otwarty
Steer it with the movement keys|Steruj klawiszami ruchu
Leave the market|Wyjdź ze sklepu
Walk up to a shelf to buy. The till has delivery work.|Podejdź do półki, by kupić. Przy kasie czekają zlecenia.
Take a delivery job|Weź zlecenie dostawy
Fly the helicopter|Leć helikopterem
Get in the boat|Wsiądź do łodzi
Borrow this bike|Pożycz ten motocykl
Borrow this bus|Pożycz ten autobus
Borrow this car|Pożycz to auto
Drive|Jedź
Enter Żabka|Wejdź do Żabki
Not enough money|Za mało pieniędzy
Deliveries, races and camps pay|Zarobisz na zadaniach i wyścigach
Deliveries and races pay|Zarobisz na zadaniach i wyścigach
Your bag is empty|Plecak jest pusty
Buy food in a market or café|Kup jedzenie w sklepie lub kawiarni
Tap Eat to use it|Dotknij Jedz, by użyć
Press Q to eat or drink|Klawisz Q: jedz lub pij
Delivery job|Zlecenie dostawy
Finish your current job first|Najpierw dokończ obecne zlecenie
Take an order to a customer in town|Zawieź zamówienie klientowi
Take job|Biorę
Delivered|Dostarczono
Job failed|Zlecenie nieudane
Out of time|Koniec czasu
Edge of the map|Koniec mapy
The mapped area ends here|Dalej już nic nie ma
Engine is smoking|Silnik dymi
Get it fixed at the petrol station, or take another car|Napraw auto na stacji albo weź inne
Isar GT, 405 kW|Isar GT, 405 kW
Behind the wheel|Za kierownicą
Brake slides the tail, View changes the camera|Ręczny zarzuca tyłem, Widok zmienia kamerę
Space slides the tail, V changes the camera, C looks back, L is the lights|Spacja zarzuca tyłem, V zmienia kamerę, C patrzy do tyłu, L włącza światła
Boat|Łódź
Use the stick to steer|Steruj drążkiem
W and S for throttle, A and D to steer|W i S to gaz, A i D to ster
Hold Up to take off, Down to land, stick to fly|Przytrzymaj Góra, by wystartować, Dół, by wylądować. Drążek steruje
Hold Space to take off, C to go down, W A S D to fly|Przytrzymaj spację, by wystartować, C w dół, W A S D lot
The car is flooded|Auto zalane
Swim back to shore|Płyń do brzegu
Boats are moored just off the beach|Łodzie czekają przy brzegu
Swim over and press E to get in|Podpłyń i naciśnij E
Get in the helicopter beside you|Wsiądź do helikoptera obok
Up and Down buttons to climb and descend|Góra i Dół zmieniają wysokość
Space climbs, C descends|Spacja w górę, C w dół
Rynek, Wrocław|Rynek, Wrocław
A helicopter and two cars are in front of you. Walk up and tap|Przed tobą helikopter i dwa auta. Żółty wykrzyknik to ktoś, kto ma dla ciebie zadanie
A helicopter and two cars are in front of you. Walk up and press E|Przed tobą helikopter i dwa auta. Żółty wykrzyknik to ktoś, kto ma dla ciebie zadanie (E)
Go outside first|Najpierw wyjdź na zewnątrz
No room here|Tu nie ma miejsca
Walk to a more open spot|Przejdź w bardziej otwarte miejsce
Press E to get in|Naciśnij E, by wsiąść
Walk up and tap to get in|Podejdź i dotknij, by wsiąść
The car is on fire|Auto się pali
Tap Get out|Dotknij Wysiądź
Press E to get out|Naciśnij E, by wysiąść
Off the bike|Gleba!
Walk over and pick it up|Podejdź i podnieś motocykl
Hit something hard and you fly off|Uderzysz mocniej i zlatujesz
Get off at the last stop|Wysiądź na ostatnim przystanku
Last stop ahead|Zbliżamy się do ostatniego przystanku
The doors open there|Tam otworzą się drzwi
Get off the tram first|Najpierw wysiądź z tramwaju
Walk around inside. Tap View to see it from outside|Możesz chodzić po wagonie. Widok pokazuje tramwaj z zewnątrz
Walk around inside. V shows it from outside, E gets off at a stop|Możesz chodzić po wagonie. V pokazuje go z zewnątrz, E wysiada na przystanku
No coins left|Nie masz już drobnych
Talk to Antek the moose|Porozmawiaj z łosiem Antkiem
Antek the moose|Łoś Antek
Cześć! The tree behind me is 23 metres tall. I am shorter.|Cześć! Choinka za mną ma 23 metry. Ja jestem niższy.
My antlers are lit until ten in the evening.|Moje poroże świeci do dwudziestej drugiej.
Have you heard the old man singing by the south side? Give him a coin.|Słyszysz pana, który śpiewa przy Ratuszu? Wrzuć mu monetę.
Have you heard the old man singing by the Town Hall? Give him a coin.|Słyszysz pana, który śpiewa przy Ratuszu? Wrzuć mu monetę.
The windmill is on the north side, past the big gnome.|Wiatrak stoi po północnej stronie, za wielkim krasnalem.
Christmas market stall|Stoisko na jarmarku
Santa hat|Czapka Mikołaja
You are wearing it|Masz ją na głowie
You wear it straight away|Od razu na głowę
Take off|Zdejmij
Christmas market|Jarmark
Grzaniec (mulled wine)|Grzaniec
Hot chocolate|Gorąca czekolada
Winter tea|Herbata zimowa
Piernik (gingerbread)|Piernik
Oscypek with cranberry|Oscypek z żurawiną
Bread with lard|Chleb ze smalcem
First-aid kit|Apteczka
Hot dog|Hot dog
Café|Kawiarnia
Restaurant|Restauracja
Pharmacy|Apteka
Ice cream|Lodziarnia
Hotel|Hotel
Petrol station|Stacja paliw
Market|Targ
Bakery|Piekarnia
Corner shop|Sklep
Cosmetics|Kosmetyki
Spa|Spa
Sleep until morning|Śpij do rana
Wake at 08:00 fully rested|Pobudka o 8:00
Nap until sunset|Drzemka do wieczora
Wake at 19:15|Pobudka o 19:15
Bath and massage|Kąpiel i masaż
Full health and stamina|Pełne zdrowie i siły
Repair your car|Napraw auto
Park within 30 m of the pumps|Zaparkuj bliżej dystrybutorów
Rynek to the main station|Z Rynku na Dworzec Główny
Out of the old town and down to the orange station.|Ze Starego Miasta do pomarańczowego dworca.
Old town to the cathedral|Ze Starego Miasta do katedry
On foot past the university to Ostrów Tumski.|Pieszo, obok uniwersytetu, na Ostrów Tumski.
Legnicka sprint|Sprint Legnicką
West along the wide avenue.|Na zachód szeroką aleją.
Station to Sky Tower|Z dworca do Sky Tower
Down Powstańców Śląskich to the tallest tower.|Powstańców Śląskich do najwyższej wieży.
Over the Odra|Za Odrę
Across Most Grunwaldzki to the big roundabout.|Przez most Grunwaldzki do ronda.
Helicopter tour|Lot helikopterem
Odra boat run|Łodzią po Odrze
Your best time|Twój rekord
Main station|Dworzec Główny
Get out of the car first|Najpierw wysiądź z auta
No building here|Tu nie ma budynku
Walk up to one and look at it|Podejdź do budynku i spójrz na niego
Rynek, Kępno|Rynek, Kępno
Rynek to the station|Z Rynku na dworzec
From the market square north to the red-brick station.|Z Rynku na północ, do ceglanego dworca.
Old town lanes|Uliczki starego miasta
On foot round the old streets to the synagogue.|Pieszo starymi ulicami do synagogi.
Ring road|Droga 482
West to east on the 482, over the viaducts.|Z zachodu na wschód drogą 482, przez wiadukty.
Kępno to Baranów|Z Kępna do Baranowa
Down Wrocławska to the neighbours.|Na południe, do sąsiadów.
West side sprint|Sprint na zachód
Out past the park to the western edge.|Obok parku na zachodni skraj.
Fly over the station, Baranów, the western villages and St Martin’s.|Lot nad dworcem, Baranowem, wioskami na zachodzie i kościołem św. Marcina.
a side street|boczna uliczka
All 40 balloons popped|Wszystkie 40 balonów pękło
You passed out|Zemdlałeś
Engine dying|Silnik ledwo zipie`; for (const l of T_.split('\n')) { const i = l.indexOf('|'); LG.T[l.slice(0, i)] = l.slice(i + 1); }
  LG.T[MAP.text] = MAP.textPl || MAP.text; LG.T[MAP.small] = MAP.smallPl || MAP.small;
  const D = s => LG.t(s); LG.X = [[/^Body (\d+)%$/, 'Karoseria $1%'], [/^Ride the (.+)$/, (m, a) => 'Jedź: ' + D(a)], [/^Drive the (.+)$/, (m, a) => 'Jedź: ' + D(a)], [/^Buy (.+) for (.+)$/, (m, a, b) => `Kup: ${D(a)}, ${b}`], [/^Enter (.+)$/, 'Wejdź: $1'], [/^Visit (.+)$/, (m, a) => a === 'the petrol station' ? 'Zajrzyj na stację' : 'Zajrzyj: ' + a], [/^Check in at (.+)$/, 'Zamelduj się: $1'], [/^Start: (.+)$/, (m, a) => 'Start: ' + D(a)], [/^Get off at (.+)$/, 'Wysiądź: $1'], [/^Next stop: (.+)$/, 'Następny przystanek: $1'], [/^Get on tram (.+)$/, 'Wsiądź do tramwaju $1'], [/^Tram (.+) to (.+)$/, 'Tramwaj $1, kierunek $2'], [/^Lines? (.+)$/, 'Linie: $1'], [/^Give the singer (.+)$/, 'Daj panu Staszkowi $1'], [/^(.+): look at the stall$/, (m, a) => `Zobacz stoisko: ${a}`], [/^Reach every marker in (.+)$/, 'Zalicz wszystkie znaczniki w $1'], [/^(.+): marker (\d+) of (\d+)$/, (m, a, b, c) => `${D(a)}: ${b} z ${c}`], [/^Deliver(?:y)? to (.+)$/, 'Dostawa: $1'], [/^(.+) km, (.+) s, pays (.+)$/, '$1 km, $2 s, płatne $3'], [/^(.+) Pays (.+), best (.+) s$/, (m, a, b, c) => `${D(a)} Nagroda ${b}, rekord ${c} s`], [/^(.+) Pays (.+)$/, (m, a, b) => `${D(a)} Nagroda ${b}`], [/^\+(\d+) health, \+(\d+) stamina$/, 'Zdrowie +$1, siły +$2'], [/^\+(\d+) health$/, 'Zdrowie +$1'], [/^\+(\d+) stamina$/, 'Siły +$1'], [/^(.+) m away, (\d+) in the city$/, '$1 m stąd, $2 w mieście'], [/^Jump there, (.+) km away$/, 'Przenieś się, $1 km stąd'], [/^(.+), (\d+) of (\d+) places found, (\d+) of (\d+) races finished(?:, (\d+) of (\d+) dwarfs)?$/, (m, a, b, c, d, e, f, g) => `${a}, miejsca ${b} z ${c}, wyścigi ${d} z ${e}` + (f ? `, krasnale ${f} z ${g}` : '')], [/^Dwarf: (.+)$/, 'Krasnal: $1'], [/^(\d+) of (\d+), (.+)$/, '$1 z $2, $3'], [/^Found\. (\d+) m away$/, 'Odkryte, $1 m stąd'], [/^Not visited yet\. (\d+) m away$/, 'Jeszcze nieodkryte, $1 m stąd'], [/^Found (.+) \((\d+) of (\d+)\)$/, 'Odkryto: $1 ($2 z $3)'], [/^Patched up for (.+)$/, 'Opatrzono za $1'], [/^(\d+) m away, lines? (.+)$/, '$1 m stąd, linie $2'], [/^Condition (\d+)%$/, 'Stan: $1%'], [/^km\/h, (\d+) m up(.*)$/, (m, a, b) => `km/h, ${a} m nad ziemią${b ? ', uszkodzony' : ''}`], [/^km\/h, damaged$/, 'km/h, uszkodzone'], [/^(.+): ([\d.]+) s(, your best time)?$/, (m, a, b, c) => `${D(a)}: ${b} s${c ? ', rekord' : ''}`], [/^(.+) ready$/, (m, a) => D(a) + ' czeka'], [/^(.+) in your bag$/, '$1 w plecaku'], [/^(.+) × (\d+)$/, (m, a, b) => `${D(a)} × ${b}`]];
}
LG.t = function (s) { if (LG.en || typeof s !== 'string' || !s) return s; const a = LG.T[s]; if (a !== undefined) return a; for (const [r, f] of LG.X) if (r.test(s)) return s.replace(r, f); return s; };
if (MAP.quests) {
  { const e0 = el; el = function (t, c, x) { return e0(t, c, typeof x === 'string' ? LG.t(x) : x); }; }
  { const t0 = toast; toast = function (t, s, ms) { return t0(LG.t(t), LG.t(s), ms); }; const p0 = panel; panel = function (a, b, f) { return p0(LG.t(a), LG.t(b), f); }; const v0 = VEH.open; VEH.open = function () { v0.call(VEH); for (const i of ['ptitle', 'psub']) $(i).textContent = LG.t($(i).textContent); }; }
  LG.dom = function () { document.documentElement.lang = LG.en ? 'en' : 'pl'; for (const q of ['#play', '#titlep', '#titles', '#pad button', '#spawn button span', '#pclose', '#mclose', '#s-gar span', '#ctl kbd', '#ctl span', '#ctl div']) for (const e of document.querySelectorAll(q)) { if (e.children.length) continue; e._en ??= e.textContent; e.textContent = LG.t(e._en); } const g = $('s-gar'); if (g) for (const n of g.childNodes) if (n.nodeType === 3 && n.data.trim()) { n._en ??= n.data; n.data = LG.t(n._en.trim()); } for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String((b.dataset.l === 'en') === LG.en)); };
  LG.set = function (en) { LG.en = QS.en = en; try { localStorage.setItem('gta-kep-lang', en ? 'en' : 'pl'); } catch (e) { } QS.save(); LG.dom(); };
  LG.sw = function () { const d = document.createElement('div'); d.className = 'lang'; for (const [l, n] of [['pl', 'Polski'], ['en', 'English']]) { const b = document.createElement('button'); b.type = 'button'; b.dataset.l = l; b.textContent = n; b.setAttribute('aria-pressed', String((l === 'en') === LG.en)); b.onclick = () => { LG.set(l === 'en'); if (G.mode === 'panel') openMenu(); }; d.append(b); } return d; };
  { const s = document.createElement('style'); s.textContent = '.lang{display:inline-flex;border-radius:7px;overflow:hidden;border:2px solid #fff;flex:none}.lang button{border:0;background:rgba(9,26,34,.55);color:#fff;font-weight:600;font-size:17px;min-height:40px;padding:4px 14px;cursor:pointer}.lang button[aria-pressed=true]{background:#fff;color:#13292f}#title .lang{position:absolute;right:max(16px,env(safe-area-inset-right));top:calc(16px + env(safe-area-inset-top))}@media(max-width:760px){#title .lang{position:static;align-self:flex-start;order:0;margin:0 0 14px}}#panel .lang{border-color:#13292f}#panel .lang button{background:none;color:#13292f}#panel .lang button[aria-pressed=true]{background:#13292f;color:#fff}'; document.head.append(s); $('title').insertBefore(LG.sw(), $('play')); }
  { const t0 = txt; void t0; const h0 = hud; hud = function (dt) { h0(dt); if (LG.en) { if (LG.was) { LG.was = 0; for (const i of ['actt', 'gsm', 'jobt', 't-jump', 't-dive', 't-eat', 't-gun']) { const e = $(i); if (e && e._t) e.textContent = e._t; } } return; } LG.was = 1; for (const i of ['actt', 'gsm', 'jobt', 't-jump', 't-dive', 't-eat', 't-gun']) { const e = $(i); if (!e || !e._t) continue; const v = LG.t(e._t); if (e.textContent !== v) e.textContent = v; } }; }
  { const m0 = openMenu; openMenu = function () { m0(); const r = el('div', 'row'); r.append(el('b', '', 'Język / Language'), LG.sw()); const b = $('pbody'); b.prepend(r); }; }
  { const b0 = $('title'); new MutationObserver(() => { if (!b0.hidden) LG.dom(); }).observe(b0, { attributes: true, attributeFilter: ['hidden'] }); LG.dom(); }
}
