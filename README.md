# Hondenapp

Simpele PWA die bijhoudt of de hond zijn ochtendeten (voor 10:00) en avondeten (voor 22:00) heeft gekregen.

Online: https://ilyasgo.github.io/hondenapp/

## Status: fase B

Gebouwd: applicatieschil op 390x844 volgens `design-spec.md`, mascotte als inline SVG met vier stemmingen (wachten, gegeven, te laat, alles gegeven), dag- en nachtthema, animaties met `prefers-reduced-motion` en een ruststand voor trage toestellen, vinken en ongedaan maken voor ochtend en avond, opslag in localStorage, staat behouden na herladen, melding bij afvinken met in-app bevestiging en browser-notificatie, meldingen aanzetten onder het scherm, korte Nederlandse foutmeldingen en een service worker voor offline gebruik.

## Lokaal draaien

```
python -m http.server 8123
```

Open daarna http://localhost:8123 in een browser op 390x844.

## Bestanden

- `index.html` - schermstructuur (één scherm, vier toestanden), mascotte inline, volledig Nederlands
- `style.css` - designtokens, dag- en nachtthema, indeling 390x844, animaties
- `app.js` - toestandslogica, localStorage, meldingen, ongedaan maken, foutmeldingen
- `manifest.json` - PWA-manifest
- `serviceworker.js` - cache `hondenapp-v3` voor de app-schil
- `icon.svg`
- `icons/192.png`, `icons/512.png`, `icons/512-maskable.png`, `apple-touch-icon.png` - PWA-icoontjes als PNG (192, 512, maskable 512 en 180 px)
- `design-spec.md`, `copydeck.md`, `mascot.svg` - ontwerp en teksten van Designer
- `01-wachten.png` t/m `04-alles-gegeven.png`, `contact-sheet.png` - visuele referenties op 390x844

## Testselectors

- `#app[data-status][data-klaar]` met `data-status` een van `wachten`, `gegeven`, `te-laat`, `alles-gegeven`
- `#hoofdknop` (geven of `Mooi zo`), `#ongedaan` (ongedaan maken)
- `#status-pill`, `#titel`, `#inleiding`, `#info-tekst`, `#banner-tekst`, `#klok`
- `#melding`, `#foutmelding` (toasts), `#notificaties-knop`, `#notificatie-status`
