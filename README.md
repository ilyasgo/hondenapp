# Hondenapp

Simpele PWA die bijhoudt of de hond zijn ochtendeten (voor 10:00) en avondeten (voor 22:00) heeft gekregen.

## Status: fase A

Gebouwd: applicatieschil op 390x844, de vier toestanden (wachten, gegeven, te laat, alles gegeven), vinken en ongedaan maken voor ochtend en avond, opslag in localStorage, staat behouden na herladen, melding bij afvinken met in-app fallback, meldingen aanzetten, korte Nederlandse foutmeldingen en een service worker voor offline gebruik.

In afwachting van het ontwerp (fase B): mascotte, vier schermen en design-spec van Designer. `icon.svg` is een neutrale tijdelijke icoon in de huisstijl.

## Lokaal draaien

```
python -m http.server 8123
```

Open daarna http://localhost:8123 in een browser op 390x844.

## Bestanden

- `index.html` – schermstructuur, volledig Nederlands
- `style.css` – designtokens en neutrale schil
- `app.js` – toestandslogica, localStorage, meldingen, foutmeldingen
- `manifest.json` – PWA-manifest
- `serviceworker.js` – cache voor de app-schil
- `icon.svg` – neutrale tijdelijke icoon
- `fonts/Baloo2.woff2`, `fonts/Nunito.woff2` – lettertypen van Designer, verkleind tot woff2-subset (Latijn, 28 KB en 32 KB in plaats van 683 KB en 277 KB TTF). De originele TTF-bestanden staan lokaal in dezelfde map en worden niet meegeleverd in de repo.

## Toestanden

- **Nog wachten**: nog niets gegeven en geen deadline verstreken.
- **Gegeven**: minstens een maaltijd gegeven, geen deadline verstreken terwijl die maaltijd nog openstaat.
- **Te laat**: het is 10:00 of later en ochtendeten is niet gegeven, of het is 22:00 of later en avondeten is niet gegeven.
- **Alles gegeven**: ochtendeten en avondeten zijn beide gegeven.

Een nieuwe dag begint leeg; eerdere dagen blijven lokaal bewaard.

## Meldingen en beperking

Meldingen werken alleen als de app open of recent gebruikt is en toestemming is gegeven. Een webapp via GitHub Pages kan geen gegarandeerde melding sturen als de app volledig gesloten is; daarvoor is later een native app of push-server nodig. Zonder toestemming of zonder ondersteuning toont de app de bevestiging in de app zelf.

Alle gegevens blijven op het toestel (localStorage). Geen account, geen tracking, geen secrets.
