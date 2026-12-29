# Hondenapp - design-spec R2

Scope: visueel ontwerp voor een simpele PWA op de gsm die bijhoudt of een Spaanse waterhond eten heeft gehad. Ochtendeten om 10:00 en avondeten om 22:00. Melding bij een gemiste maaltijd. Geen nieuwe functies, geen Play Store, geen advertenties, geen echte gebruikers.

Alle schermen zijn 390 x 844 px. De vier PNG's zijn exact 390 x 844 px. Ontwerp is gebaseerd op een 8-pt grid: 4, 8, 12, 16, 24, 32, 40, 48 en 64 px. Buiten marge 24 px, inhoud 342 px breed.

## 1. Design tokens

Gebruik alleen deze waarden via CSS-variabelen. Geen losse kleuren, radius, schaduwen of animatieduren in components.

```css
:root {
  /* Kleuren */
  --cream: #FFF6E9;
  --cream-deep: #FFE8CB;
  --paper: #FFFBF2;
  --orange: #F2762E;
  --orange-deep: #D95F1D;
  --orange-night: #F58A3C;
  --ink: #2B2118;
  --ink-soft: #5B4A3C;
  --night: #1B2030;
  --night-deep: #111522;
  --water: #4C8FD6;

  /* Vormen */
  --radius-sm: 16px;
  --radius-md: 20px;
  --radius-lg: 32px;

  /* Schaduwen */
  --shadow-sm: 0 6px 18px rgba(43, 33, 24, 0.08);
  --shadow-md: 0 12px 32px rgba(43, 33, 24, 0.10);
  --shadow-lg: 0 24px 64px rgba(43, 33, 24, 0.14);
  --shadow-night: 0 12px 32px rgba(0, 0, 0, 0.35);

  /* Ruimte */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 40px;
  --space-8: 48px;
  --space-9: 64px;

  /* Typografie */
  --font-display: "Baloo 2", "Nunito", system-ui, sans-serif;
  --font-body: "Nunito", system-ui, sans-serif;
  --size-pill: 12px;
  --size-body: 16px;
  --size-small: 13px;
  --size-banner: 15px;
  --size-headline: 36px;
  --size-button: 22px;

  /* Touch en knoppen */
  --tap-min: 56px;
  --button-height: 64px;

  /* Animaties */
  --dur-fast: 120ms;
  --dur-base: 240ms;
  --dur-slow: 600ms;
  --dur-idle-tail: 2400ms;
  --dur-idle-blink: 4500ms;
  --dur-idle-curls: 6000ms;
  --ease: cubic-bezier(0.2, 0.8, 0.2, 1);
}
```

Kleurgebruik:

- Crème `#FFF6E9` is de standaarddagachtergrond.
- `#FFE8CB` is de diepe onderkant van een dagachtergrond en de zachte glow achter de mascotte.
- Papier `#FFFBF2` is de kaart en de secundaire knop.
- Oranje `#F2762E` is de hoofdactie, de waarschuwingsbanner en de focus.
- Inkt `#2B2118` is primaire tekst en tekenlijnen.
- Inkt-zacht `#5B4A3C` is secundaire tekst.
- Nacht `#1B2030` tot `#111522` is de avond- en late-achtergrond.
- Nacht-oranje `#F58A3C` is de warme nachtaccentkleur en de glow in de nacht.
- Water `#4C8FD6` is alleen voor waterdruppels in de viering.

Contrast: inkt op oranje, inkt op crème en crème op nacht zijn de kernparen. Geen wittekst op oranje. Geen tekst op de volledige nachtachtergrond zonder kaart of paneel.

## 2. Typografie

- Koppen en knoppen: Baloo 2, gewichten 600, 700 en 800.
- Body, labels en kleine tekst: Nunito, gewichten 400, 600 en 700.
- Koppen: 36 px, regelhoogte 40 px, max twee regels, ink.
- Knop: 22 px, regelhoogte 28 px, Baloo 2 700, gecentreerd.
- Statuspill: 12 px, regelhoogte 16 px, Baloo 2 700, letterspacing 0.08 em, hoofdletters.
- Body: 16 px, regelhoogte 24 px, Nunito 400, ink-soft.
- Klein: 13 px, regelhoogte 20 px, Nunito 600, ink-soft.
- Banner: 15 px, regelhoogte 24 px, Nunito 700, ink op oranje.
- Fallback: system-ui, sans-serif. Zorgen dat koppen niet smaller dan 32 px worden op 390 px breed.

## 3. Schermopbouw en exacte posities

Geldt voor alle vier toestanden, tenzij een toestand anders staat.

| Element | Positie en maat |
|---|---|
| Bovenbalk | y 28, hoogte 24, tekst 13 px. Links "Hondenapp", rechts kloktijd. |
| Statuspill | y 76, hoogte 32, radius 16, padding 0 14, breedte volgens tekst min. 96 px. |
| Koppen | y 126, max breedte 342, Baloo 2 36/40, ink, max twee regels. |
| Inleiding | Direct onder de koppen plus 12 px, max breedte 320, Nunito 16/24, ink-soft, max twee regels. |
| Mascottekaart | x 24, y 286, breedte 342, hoogte 324, radius 32, vulling paper, 2 px rand `#F0DDC4` in dag, geen rand in nacht, schaduw `--shadow-md`. |
| Mascotte binnen kaart | Mascotte 240 x 300 px op x 66, y 292; zichtbare inhoud ongeveer 179 x 242, van y 337 tot 579. |
| Voerbak binnen kaart | Eén bak: x 120, y 530, breedte 150, hoogte 60. Twee bakken bij alles gegeven: elk 96 x 54, posities x 78 en x 216, y 536. |
| Informatie- of bannerbalk | y 626, hoogte 64, breedte 342, x 24. Radius 20. |
| Hoofdknop | x 24, y 706, breedte 342, hoogte 64, radius 32. |
| Onderbalk | y 790, hoogte 22, Nunito 13/20, gecentreerd, ink-soft. |
| Ondersafe marge | 32 px tot y 844. |

De kaart heeft een zachte cirkel achter de mascotte: x 90, y 320, diameter 210, vulling `#FFE8CB` met 55% dekking in dag, en `#F58A3C` met 18% dekking in nacht. Deze cirkel is decoratief en verschuift de lay-out niet.

De knoop heeft een schaduw `--shadow-md`. Bij aanraking schuift hij naar `--scale 0.98` in 120 ms, niet in hoogte of positie.

## 4. De vier toestanden

### 4.1 Wachten

- Achtergrond: geleidelijke overgang van `#FFF6E9` boven naar `#FFE8CB` onder. Zachte zonsopgangs-glow boven de kop, geen maan en geen sterren.
- Statuspill: "NU / OCHTEND", oranje vulling met ink-tekst of paper vulling met oranje-tekst. Kies paper vulling `#FFFBF2`, oranje tekst en een 2 px oranje rand voor een zachte look.
- Koppen: "Nog geen ochtendeten".
- Inleiding: "Je hond heeft nog niet gegeten. Geef het eten en vink het aan."
- Mascotte: hoopvol. Ogen naar boven kijken, tot de helft onder de vacht uitgekomen, wenkbrauen licht omhoog, oren rechtop, staart omhoog en zacht bewegend. Kleine open mond die hoop laat zien.
- Voerbak: leeg, met een diepe donkere binnenkant. Geen kruimels.
- Informatie-balk: paper met 1 px rand `#F0DDC4`, 13 px icoon van een klok, tekst "Ochtendeten om 10:00".
- Knop: primair, oranje `#F2762E`, inkt-tekst, "Geef ochtendeten".
- Onderbalk: "Je keuze wordt automatisch opgeslagen."
- Animaties: rustige staartbeweging 2400 ms, ogen knipperen om de 4500 ms, krullen bewegen 6000 ms. Bij tik: knop 120 ms in na 98% schaal, hond springt 12 px omhoog in 240 ms, oren flappen 6 graden, bak vult zich over 320 ms, vinkje tekent zich over 240 ms, hartjes en pootafdrukken stijgen 24 px en verdwijnen over 600 ms met 60 ms overlap. Daarna rustige terugweg naar wachten in 240 ms. Alleen transform en opacity.
- Alt-tekst: "Spaanse waterhond met krullende bruine vacht die hoopvol naar boven kijkt, voor een lege voerbak."

### 4.2 Gegeven

- Achtergrond: zelfde dag als 4.1.
- Statuspill: "GEGEVEN / OCHTEND", paper vulling met groene of oranje controle? De opdracht noemt geen groen. Gebruik oranje vulling `#F2762E` met ink-tekst en een witte controle in de pill. Oranje is de hoofdactiekleur; een extra groen introduceert een nieuwe kleur. Wil groen, dan is dat een expliciete keuze van Ilyas.
- Koppen: "Ochtendeten gegeven".
- Inleiding: "Mooi zo. Je hond heeft zijn ochtendeten gehad."
- Mascotte: blij. Ogen dicht als gelukkige boog, grote glimlach, oren ontspannen, staart omhoog.
- Voerbak: vol met kruimels, met een witte controle-opluchter rechtsboven op de bak. Het vinkje is zichtbaar.
- Informatie-balk: paper met 1 px rand, icoon van een klok, tekst "Volgende maaltijd: avond 22:00".
- Knop: secundair, paper vulling, 2 px inkt-rand met 18% dekking, inkt-tekst, "Mooi zo".
- Onderbalk: "Je keuze wordt automatisch opgeslagen."
- Animaties: het vinkje pop in 240 ms, twee hartjes stijgen 600 ms, daarna rust. Geen blijvende confetti.
- Alt-tekst: "Spaanse waterhond met krullende bruine vacht die blij kijkt met dichtgezette ogen, naast een volle voerbak met een zichtbaar vinkje."

### 4.3 Te laat

- Achtergrond: nachtgradiënt van `#1B2030` boven naar `#111522` onder, met witte sterren op 50 tot 75% dekking, een maan rechtsboven en een warme oranje onderglow onderaan.
- Statuspill: "TE LAT / AVOND", oranje vulling met ink-tekst.
- Koppen: "Avondeten is te laat".
- Inleiding: "Het is al 22:00 en je hond heeft nog niet gegeten. Geef het nu."
- Mascotte: hongerig en zielig. Ogen naar beneden of zijwaarts, wenkbrauen naar beneden aan de binnenkant, oren lager, staart laag en bijna stil. Kleine onzeker mond.
- Voerbak: leeg, met een scheve hoek van 4 graden en drie korte trillijnen links en rechts. De bak trilt in beweging.
- Banner: oranje vulling, inkt-tekst, cirkel met "!" op 44 x 44. Twee regels: "Avondeten gemist om 22:00" en "Geef het nu en vink aan."
- Knop: primair, oranje, inkt-tekst, "Geef avondeten".
- Onderbalk: "Je keuze wordt automatisch opgeslagen."
- Animaties: de banner heeft een statische oranje basis en een binnenste overlay `#F58A3C` die de dekking zacht pulst tussen 25% en 55% in 1600 ms. Alleen opacity. De bak schuift met transform 3 px links en rechts in 120 ms, drie keer, dan rust. Oren zakken 6 graden in 240 ms, staart slowelt. Geen agressief knipperen en geen roterend alarm.
- Alt-tekst: "Spaanse waterhond met krullende bruine vacht die hongerig en zielig kijkt, naast een scheve lege voerbak en een oranje waarschuwingsbanner."

### 4.4 Alles gegeven

- Achtergrond: nacht zoals 4.3, maar met een sterkere warme oranje-glow onderaan en meer sterren. Dezelfde maan.
- Statuspill: "ALLES / GEGEVEN", oranje vulling met ink-tekst.
- Koppen: "Alles geregeld".
- Inleiding: "Ochtend en avondeten zijn binnen. Je hond is tevreden."
- Mascotte: tevreden of ontspannen. Ogen dicht als zachte boog, kleine milde glimlach, oren ontspannen, staart laag. Geen slapende O's, want de opdracht laat tevreden of slapend toe; kies tevreden.
- Voerbakken: twee volle bakjes naast elkaar, elk met een zichtbaar vinkje. Eén voor ochtend, één voor avond. Geen onderscheidende tekst op de bakken.
- Informatie-balk: paper met 1 px rand, twee kleine klokken, tekst "Ochtend 10:00 / Avond 22:00". Slash is geen streepje.
- Knop: secundair, paper vulling, 2 px inkt-rand met 18% dekking, inkt-tekst, "Mooi zo".
- Onderbalk: "Je keuze wordt automatisch opgeslagen."
- Viering: waterdruppels in `#4C8FD6`, pootafdrukken in `#F2762E` en kleine confetti-stukjes in `#F2762E` en `#F58A3C`. Ze stijgen 24 px, verdwijnen over 600 ms, met 60 ms overlap. Daarna rustige tevreden hond. De viering duurt maximaal 900 ms en blokkeert geen knop.
- Animaties: viering 600 ms per element, totaal 900 ms, dan idle. De knop blijft binnen 120 ms responsive.
- Alt-tekst: "Spaanse waterhond met krullende bruine vacht die tevreden met dichtgezette ogen kijkt, naast twee volle voerbakken met vinkjes en waterdruppels en pootafdrukken."

## 5. Mascotte

Eigen SVG, vectordefinitie, geen rasterbeeld, geen tekst in het beeld. Viewbox 0 0 512 640, doorzichtige achtergrond. Groepen met id's voor animatie: `staart`, `ore-link`, `ore-rechts`, `ogen`, `baard`, `snor`, `lichaamslokken`.

Vorm:

- Dik krullend wollen pak met zichtbare lokken en kuilen over lijf en kop.
- Driehoekige hangoren met krullen aan beide kanten.
- Baard en snor rond de snuit.
- Ogen die deels onder de vacht uitkomen, met een vachtplaat over de bovenkant.
- Atletisch middelgroot lichaam, geen puppyverhoudingen en geen poedelkapsel.
- Staart als apart animeerbaar element, niet in het lijf ingemeld.
- Geen nieuwe details op klein formaat; op 390 px blijven krullen, baard en oren groter en leesbaar.

Kleur:

- Standaard bruin: vacht `#8B5A3C`, donker `#5E3A27`, licht `#B98560`, lijnen en ogen `#2B2118`.
- Zwart: vacht `#3A322C`, donker `#241F1B`, licht `#6B5B4D`.
- Beige: vacht `#C9A47A`, donker `#94704C`, licht `#E0C39C`.
- Wit-bont: vacht `#F3E9DC`, donker `#B9A995`, licht `#FFFFFF`.

De kleur verandert alleen, niet de vorm. De SVG gebruikt CSS-variabelen `--fur`, `--fur-dark`, `--fur-light` en `--ink` zodat Bouwer de variant kan overschakelen zonder paden te veranderen. De standaard is bruin.

De mascotte staat op een lichte kaart, ook in de nacht. Zo blijven de inktlijnen en de krullen leesbaar. Geen schaduw onder de mascotte die de lay-out verandert.

## 6. Animaties en beweging

Alleen `transform` en `opacity`. Geen `width`, `height`, `top`, `left`, `margin` of `box-shadow` in animatie. Geen animatie die een tik blokkeert of de lay-out schuift.

- Snel: 120 ms, basis: 240 ms, langzaam: 600 tot 700 ms, rust: 2400 ms, 4500 ms en 6000 ms.
- Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Aanraken: knop 0.98 schaal in 120 ms, daarna terug.
- Tik: hond 12 px omhoog in 240 ms, oren 6 graden, bak schaalY 0.96 naar 1 in 320 ms, vinkje lijnen 240 ms, hartjes en pootafdrukken 600 ms met 60 ms overlap.
- Te laat: banner-overlay opacity 25% tot 55% in 1600 ms, bak 3 px schuiven in 120 ms drie keer, oren 6 graden omlaag in 240 ms. Geen flikkering.
- Alles gegeven: viering 600 ms per element, 900 ms totaal, daarna rustige idle.
- Traagheid: stop de idle-beweging van staart en ogen, houd de toestand en de overgangen. Nooit een toestand verloren laten gaan door traagheid.
- `prefers-reduced-motion: reduce`: geen beweging, directe toestandswissel, geen idle-animatie, viering toont de finales positie.

## 7. Copy - alle zichtbare tekst

01 Wachten:

- Bovenbalk links: "Hondenapp"
- Bovenbalk rechts: kloktijd "10:07"
- Pill: "NU / OCHTEND"
- Kop: "Nog geen ochtendeten"
- Inleiding: "Je hond heeft nog niet gegeten. Geef het eten en vink het aan."
- Informatie: "Ochtendeten om 10:00"
- Knop: "Geef ochtendeten"
- Onderbalk: "Je keuze wordt automatisch opgeslagen."

02 Gegeven:

- Bovenbalk links: "Hondenapp"
- Bovenbalk rechts: kloktijd "10:12"
- Pill: "GEGEVEN / OCHTEND"
- Kop: "Ochtendeten gegeven"
- Inleiding: "Mooi zo. Je hond heeft zijn ochtendeten gehad."
- Informatie: "Volgende maaltijd: avond 22:00"
- Knop: "Mooi zo"
- Onderbalk: "Je keuze wordt automatisch opgeslagen."

03 Te laat:

- Bovenbalk links: "Hondenapp"
- Bovenbalk rechts: kloktijd "22:14"
- Pill: "TE LAT / AVOND"
- Kop: "Avondeten is te laat"
- Inleiding: "Het is al 22:00 en je hond heeft nog niet gegeten. Geef het nu."
- Banner regel 1: "Avondeten gemist om 22:00"
- Banner regel 2: "Geef het nu en vink aan."
- Knop: "Geef avondeten"
- Onderbalk: "Je keuze wordt automatisch opgeslagen."

04 Alles gegeven:

- Bovenbalk links: "Hondenapp"
- Bovenbalk rechts: kloktijd "22:26"
- Pill: "ALLES / GEGEVEN"
- Kop: "Alles geregeld"
- Inleiding: "Ochtend en avondeten zijn binnen. Je hond is tevreden."
- Informatie: "Ochtend 10:00 / Avond 22:00"
- Knop: "Mooi zo"
- Onderbalk: "Je keuze wordt automatisch opgeslagen."

Alle tekst is Nederlands. Geen Engels labels, geen "OK", geen "Submit". De kloktijd is voorbeeldtijd op het scherm en verandert met de werkelijke tijd van de app.

## 8. Bewust niet gedaan

- Geen Play Store, geen advertenties, geen echte gebruikers, geen nieuwe functies.
- Geen wijziging aan NextMealAI of andere mappen.
- Geen login, geen synchronisatie, geen push-server in dit ontwerp; de melding is een gedragseis die Bouwer implementeert.
- Geen extra onderdelen zoals navigatie, profiel, history of instellingen.
- Geen omslag naar een ander model of geen Hermes-configuratie.

## 9. Bestanden in deze map

- `01-wachten.png` - 390 x 844, toestand 1.
- `02-gegeven.png` - 390 x 844, toestand 2.
- `03-te-laat.png` - 390 x 844, toestand 3.
- `04-alles-gegeven.png` - 390 x 844, toestand 4.
- `contact-sheet.png` - 1620 x 844, de vier schermen naast elkaar met 20 px ruite.
- `mascot.svg` - vectorontwerp, viewbox 0 0 512 640.
- `design-spec.md` - deze specificatie.

De bronfonts `Baloo2.ttf` en `Nunito.ttf` en het script `make_screens.py` staan erbij voor herhaling; ze zijn geen onderdelen van de app.