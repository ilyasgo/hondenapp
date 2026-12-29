/* Hondenapp R2: logica voor de vier toestanden, opslag, meldingen en het integrale ontwerp. */
(function () {
  'use strict';

  const OPSLAG_SLEUTEL = 'hondenapp:voeding:v1';
  const MAALTIJDEN = [
    { id: 'ochtend', titel: 'Ochtendeten', kort: 'ochtend', deadline: 10 * 60, deadlineTekst: '10:00' },
    { id: 'avond', titel: 'Avondeten', kort: 'avond', deadline: 22 * 60, deadlineTekst: '22:00' }
  ];
  const MELDING_DUUR_MS = 6000;
  const FOUT_DUUR_MS = 8000;
  const THEMA_KLEUR = { dag: '#FFF6E9', nacht: '#1B2030' };
  const ALT_TEKST = {
    'wachten': 'Spaanse waterhond met krullende bruine vacht die hoopvol naar boven kijkt, voor een lege voerbak.',
    'gegeven': 'Spaanse waterhond met krullende bruine vacht die blij kijkt met dichtgezette ogen, naast een volle voerbak met een zichtbaar vinkje.',
    'te-laat': 'Spaanse waterhond met krullende bruine vacht die hongerig en zielig kijkt, naast een scheve lege voerbak en een oranje waarschuwingsbanner.',
    'alles-gegeven': 'Spaanse waterhond met krullende bruine vacht die tevreden met dichtgezette ogen kijkt, naast twee volle voerbakken met vinkjes en waterdruppels en pootafdrukken.'
  };

  const elementen = {
    app: document.getElementById('app'),
    omhulsel: document.getElementById('omhulsel'),
    themeColor: document.getElementById('theme-color'),
    klok: document.getElementById('klok'),
    pill: document.getElementById('status-pill'),
    pillTekst: document.getElementById('pill-tekst'),
    titel: document.getElementById('titel'),
    inleiding: document.getElementById('inleiding'),
    mascotTitel: document.getElementById('mascot-titel'),
    infobalk: document.getElementById('infobalk'),
    infoTekst: document.getElementById('info-tekst'),
    bannerRegel1: document.getElementById('banner-regel1'),
    bannerRegel2: document.getElementById('banner-regel2'),
    ongedaan: document.getElementById('ongedaan'),
    hoofdknop: document.getElementById('hoofdknop'),
    notificatieKnop: document.getElementById('notificaties-knop'),
    notificatieStatus: document.getElementById('notificatie-status'),
    melding: document.getElementById('melding'),
    foutmelding: document.getElementById('foutmelding')
  };

  let opslag = { versie: 1, dagen: {} };
  let meldingTimer = null;
  let foutTimer = null;
  let laatsteMinuut = '';
  const animatieTimers = {};

  /* ===== Datum, opslag en toestand ===== */

  function datumSleutel(datum) {
    const jaar = datum.getFullYear();
    const maand = String(datum.getMonth() + 1).padStart(2, '0');
    const dag = String(datum.getDate()).padStart(2, '0');
    return jaar + '-' + maand + '-' + dag;
  }

  function legeDag() {
    return {
      ochtend: { gegeven: false, tijd: null },
      avond: { gegeven: false, tijd: null }
    };
  }

  function formatteerTijd(iso) {
    if (!iso) return '';
    const datum = new Date(iso);
    if (!Number.isFinite(datum.getTime())) return '';
    return String(datum.getHours()).padStart(2, '0') + ':' + String(datum.getMinutes()).padStart(2, '0');
  }

  function formatteerKlok(datum) {
    return String(datum.getHours()).padStart(2, '0') + ':' + String(datum.getMinutes()).padStart(2, '0');
  }

  function normaliseerDag(ruw) {
    const dag = legeDag();
    if (!ruw || typeof ruw !== 'object' || Array.isArray(ruw)) return dag;
    MAALTIJDEN.forEach(function (maaltijd) {
      const item = ruw[maaltijd.id];
      if (item && typeof item === 'object' && item.gegeven === true) {
        const geldigeTijd = typeof item.tijd === 'string' && Number.isFinite(Date.parse(item.tijd));
        dag[maaltijd.id] = { gegeven: true, tijd: geldigeTijd ? item.tijd : null };
      }
    });
    return dag;
  }

  function laadOpslag() {
    try {
      const ruw = window.localStorage.getItem(OPSLAG_SLEUTEL);
      if (!ruw) {
        opslag = { versie: 1, dagen: {} };
        return { gelukt: true };
      }
      const data = JSON.parse(ruw);
      if (!data || typeof data !== 'object' || !data.dagen || typeof data.dagen !== 'object' || Array.isArray(data.dagen)) {
        throw new Error('Ongeldige opslag');
      }
      const dagen = {};
      Object.keys(data.dagen).forEach(function (sleutel) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(sleutel)) {
          dagen[sleutel] = normaliseerDag(data.dagen[sleutel]);
        }
      });
      opslag = { versie: 1, dagen: dagen };
      return { gelukt: true };
    } catch (fout) {
      opslag = { versie: 1, dagen: {} };
      return { gelukt: false };
    }
  }

  function bewaarOpslag() {
    try {
      window.localStorage.setItem(OPSLAG_SLEUTEL, JSON.stringify(opslag));
      return true;
    } catch (fout) {
      return false;
    }
  }

  function krijgDag(sleutel) {
    if (!opslag.dagen[sleutel]) opslag.dagen[sleutel] = legeDag();
    return opslag.dagen[sleutel];
  }

  function tijdWaarde(iso) {
    const waarde = iso ? Date.parse(iso) : NaN;
    return Number.isFinite(waarde) ? waarde : 0;
  }

  function berekenToestand(dag, nu) {
    const minuten = nu.getHours() * 60 + nu.getMinutes();
    const kaarten = MAALTIJDEN.map(function (maaltijd) {
      const item = dag[maaltijd.id] || { gegeven: false, tijd: null };
      const gegeven = item.gegeven === true;
      const teLaat = !gegeven && minuten >= maaltijd.deadline;
      return {
        id: maaltijd.id,
        titel: maaltijd.titel,
        kort: maaltijd.kort,
        deadline: maaltijd.deadline,
        deadlineTekst: maaltijd.deadlineTekst,
        gegeven: gegeven,
        tijd: gegeven ? item.tijd : null,
        teLaat: teLaat,
        toestand: gegeven ? 'gegeven' : (teLaat ? 'te-laat' : 'wachten')
      };
    });

    const gegeven = kaarten.filter(function (kaart) { return kaart.gegeven; });
    const open = kaarten.filter(function (kaart) { return !kaart.gegeven; });
    let status = 'wachten';
    let focus = kaarten[0];

    if (gegeven.length === MAALTIJDEN.length) {
      status = 'alles-gegeven';
      focus = gegeven.slice().sort(function (a, b) {
        const verschil = tijdWaarde(b.tijd) - tijdWaarde(a.tijd);
        if (verschil !== 0) return verschil;
        return a.id === 'avond' ? -1 : 1;
      })[0];
    } else if (open.some(function (kaart) { return kaart.teLaat; })) {
      status = 'te-laat';
      const teLaat = open.filter(function (kaart) { return kaart.teLaat; });
      focus = teLaat.reduce(function (a, b) { return b.deadline >= a.deadline ? b : a; });
    } else if (gegeven.length === 1) {
      status = 'gegeven';
      focus = gegeven[0];
    } else {
      status = 'wachten';
      focus = open.reduce(function (a, b) { return b.deadline <= a.deadline ? b : a; });
    }

    return { status: status, kaarten: kaarten, focus: focus };
  }

  function maakTitel(regel1, regel2) {
    const titel = elementen.titel;
    titel.textContent = '';
    const eerste = document.createElement('span');
    eerste.textContent = regel1;
    const tweede = document.createElement('span');
    tweede.textContent = regel2;
    titel.appendChild(eerste);
    titel.appendChild(document.createElement('br'));
    titel.appendChild(tweede);
  }

  function tekstenVoor(toestand) {
    const status = toestand.status;
    const focus = toestand.focus;
    const ander = MAALTIJDEN.find(function (maaltijd) { return maaltijd.id !== focus.id; });
    const titelKlein = focus.titel.toLowerCase();

    if (status === 'wachten') {
      return {
        pill: 'NU / ' + focus.kort.toUpperCase(),
        kop: ['Nog geen', titelKlein],
        inleiding: 'Je hond heeft nog niet gegeten. Geef het eten en vink het aan.',
        soort: 'info',
        info: focus.titel + ' om ' + focus.deadlineTekst,
        knop: 'Geef ' + titelKlein,
        geeft: true
      };
    }

    if (status === 'gegeven') {
      return {
        pill: 'GEGEVEN / ' + focus.kort.toUpperCase(),
        kop: [focus.titel, 'gegeven'],
        inleiding: 'Mooi zo. Je hond heeft zijn ' + titelKlein + ' gehad.',
        soort: 'info',
        info: 'Volgende maaltijd: ' + ander.kort + ' ' + ander.deadlineTekst,
        knop: 'Mooi zo',
        geeft: false
      };
    }

    if (status === 'te-laat') {
      return {
        pill: 'TE LAAT / ' + focus.kort.toUpperCase(),
        kop: [focus.titel, 'is te laat'],
        inleiding: 'Het is al ' + focus.deadlineTekst + ' en je hond heeft nog niet gegeten. Geef het nu.',
        soort: 'waarschuwing',
        banner: [focus.titel + ' gemist om ' + focus.deadlineTekst, 'Geef het nu en vink aan.'],
        knop: 'Geef ' + titelKlein,
        geeft: true
      };
    }

    return {
      pill: 'ALLES / GEGEVEN',
      kop: ['Alles', 'geregeld'],
      inleiding: 'Ochtend en avondeten zijn binnen. Je hond is tevreden.',
      soort: 'info-dubbel',
      info: 'Ochtend 10:00 / Avond 22:00',
      knop: 'Mooi zo',
      geeft: false
    };
  }

  function render(nu, opties) {
    const moment = nu || new Date();
    const sleutel = datumSleutel(moment);
    const dag = opslag.dagen[sleutel] || legeDag();
    const toestand = berekenToestand(dag, moment);
    const teksten = tekstenVoor(toestand);
    const nacht = toestand.status === 'te-laat' || toestand.status === 'alles-gegeven';

    laatsteMinuut = sleutel + ' ' + formatteerKlok(moment);

    elementen.klok.textContent = formatteerKlok(moment);
    elementen.klok.setAttribute('datetime', moment.toISOString());
    elementen.app.dataset.status = toestand.status;
    document.body.dataset.thema = nacht ? 'nacht' : 'dag';
    elementen.themeColor.setAttribute('content', nacht ? THEMA_KLEUR.nacht : THEMA_KLEUR.dag);

    elementen.pill.dataset.status = toestand.status;
    elementen.pillTekst.textContent = teksten.pill;

    maakTitel(teksten.kop[0], teksten.kop[1]);
    elementen.inleiding.textContent = teksten.inleiding;
    elementen.mascotTitel.textContent = ALT_TEKST[toestand.status];

    elementen.infobalk.dataset.soort = teksten.soort;
    if (toestand.status === 'te-laat') {
      elementen.bannerRegel1.textContent = teksten.banner[0];
      elementen.bannerRegel2.textContent = teksten.banner[1];
      elementen.infoTekst.textContent = '';
    } else {
      elementen.infoTekst.textContent = teksten.info;
    }

    const magOngedaan = !teksten.geeft && toestand.focus.gegeven;
    elementen.ongedaan.hidden = !magOngedaan;
    elementen.ongedaan.dataset.meal = toestand.focus.id;
    elementen.ongedaan.setAttribute('aria-label', toestand.focus.titel + ' ongedaan maken');
    if (magOngedaan) elementen.ongedaan.textContent = 'Ongedaan';

    elementen.hoofdknop.dataset.action = teksten.geeft ? 'primary' : 'ok';
    elementen.hoofdknop.dataset.meal = toestand.focus.id;
    elementen.hoofdknop.dataset.stijl = teksten.geeft ? 'primair' : 'secundair';
    elementen.hoofdknop.textContent = teksten.knop;

    if (opties && opties.animatie === 'geven') {
      startAnimatie(toestand.status);
    }
  }

  /* ===== Animaties aan/uit ===== */

  function herstartKlasse(naam, duur) {
    elementen.app.classList.remove(naam);
    void elementen.app.offsetWidth;
    elementen.app.classList.add(naam);
    if (animatieTimers[naam]) window.clearTimeout(animatieTimers[naam]);
    animatieTimers[naam] = window.setTimeout(function () {
      elementen.app.classList.remove(naam);
      animatieTimers[naam] = null;
    }, duur);
  }

  function startAnimatie(status) {
    if (status === 'gegeven') {
      herstartKlasse('net-gegeven', 1100);
    } else if (status === 'alles-gegeven') {
      herstartKlasse('net-alles', 1100);
    } else if (status === 'te-laat') {
      herstartKlasse('net-te-laat', 600);
    }
  }

  /* ===== Meldingen in de app ===== */

  function toonMelding(tekst) {
    if (meldingTimer) {
      window.clearTimeout(meldingTimer);
      meldingTimer = null;
    }
    elementen.melding.textContent = tekst || '';
    if (tekst) {
      meldingTimer = window.setTimeout(function () {
        elementen.melding.textContent = '';
        meldingTimer = null;
      }, MELDING_DUUR_MS);
    }
  }

  function toonFout(tekst) {
    if (foutTimer) {
      window.clearTimeout(foutTimer);
      foutTimer = null;
    }
    if (!tekst) {
      elementen.foutmelding.textContent = '';
      elementen.foutmelding.hidden = true;
      return;
    }
    elementen.foutmelding.textContent = tekst;
    elementen.foutmelding.hidden = false;
    foutTimer = window.setTimeout(function () {
      elementen.foutmelding.textContent = '';
      elementen.foutmelding.hidden = true;
      foutTimer = null;
    }, FOUT_DUUR_MS);
  }

  /* ===== Browser-notificaties ===== */

  function meldingenOndersteund() {
    return typeof window.Notification === 'function';
  }

  function renderNotificaties() {
    const knop = elementen.notificatieKnop;
    const status = elementen.notificatieStatus;

    if (!meldingenOndersteund()) {
      knop.hidden = true;
      status.textContent = 'Meldingen worden niet ondersteund. Je ziet een bevestiging in de app.';
      return;
    }

    knop.hidden = false;
    const toestemming = window.Notification.permission;
    if (toestemming === 'granted') {
      knop.disabled = true;
      knop.textContent = 'Meldingen staan aan';
      status.textContent = 'Meldingen staan aan.';
    } else if (toestemming === 'denied') {
      knop.disabled = true;
      knop.textContent = 'Meldingen aanzetten';
      status.textContent = 'Meldingen zijn geblokkeerd in je browser.';
    } else {
      knop.disabled = false;
      knop.textContent = 'Meldingen aanzetten';
      status.textContent = 'Meldingen staan uit.';
    }
  }

  function vraagToestemming() {
    return new Promise(function (resolve, reject) {
      let afgehandeld = false;
      function klaar(antwoord) {
        if (!afgehandeld) {
          afgehandeld = true;
          resolve(antwoord);
        }
      }
      try {
        const resultaat = window.Notification.requestPermission(klaar);
        if (resultaat && typeof resultaat.then === 'function') {
          resultaat.then(klaar, function (fout) {
            if (!afgehandeld) {
              afgehandeld = true;
              reject(fout);
            }
          });
        }
      } catch (fout) {
        reject(fout);
      }
    });
  }

  async function zetMeldingenAan() {
    if (!meldingenOndersteund()) {
      renderNotificaties();
      return;
    }
    if (window.Notification.permission === 'granted' || window.Notification.permission === 'denied') {
      renderNotificaties();
      return;
    }
    elementen.notificatieKnop.disabled = true;
    try {
      const antwoord = await vraagToestemming();
      renderNotificaties();
      if (antwoord === 'granted') {
        toonFout('');
        toonMelding('Meldingen staan aan.');
      } else if (antwoord === 'denied') {
        toonFout('Meldingen zijn niet toegestaan.');
      } else {
        toonMelding('Meldingen staan nog uit.');
      }
    } catch (fout) {
      renderNotificaties();
      toonFout('Meldingen aanzetten is niet gelukt.');
    }
  }

  async function stuurMelding(maaltijd, tijdIso, dagSleutel) {
    if (!meldingenOndersteund() || window.Notification.permission !== 'granted') {
      return false;
    }
    const tijd = formatteerTijd(tijdIso);
    const titel = maaltijd.titel + ' gegeven';
    const opties = {
      body: tijd ? 'Vastgelegd om ' + tijd + '.' : 'Vastgelegd.',
      tag: 'hondenapp-' + maaltijd.id + '-' + dagSleutel,
      icon: new URL('./icon.svg', document.baseURI).href,
      lang: 'nl'
    };

    try {
      if ('serviceWorker' in navigator) {
        const registratie = await navigator.serviceWorker.getRegistration();
        if (registratie && typeof registratie.showNotification === 'function') {
          await registratie.showNotification(titel, opties);
          return true;
        }
      }
    } catch (fout) {
      // Val terug op de Notification-constructor.
    }

    try {
      new window.Notification(titel, opties);
      return true;
    } catch (fout) {
      return false;
    }
  }

  function tril() {
    try {
      if (typeof navigator.vibrate === 'function') navigator.vibrate(30);
    } catch (fout) {
      // Trillen is optioneel.
    }
  }

  /* ===== Acties ===== */

  function geefMaaltijd(id) {
    const maaltijd = MAALTIJDEN.find(function (item) { return item.id === id; });
    if (!maaltijd) return;

    const nu = new Date();
    const sleutel = datumSleutel(nu);
    const dag = krijgDag(sleutel);
    if (dag[id].gegeven === true) return;

    toonFout('');
    const tijdIso = nu.toISOString();
    dag[id] = { gegeven: true, tijd: tijdIso };
    const bewaard = bewaarOpslag();
    render(nu, { animatie: 'geven' });

    const tijdTekst = formatteerTijd(tijdIso);
    toonMelding(maaltijd.titel + ' gegeven' + (tijdTekst ? ' om ' + tijdTekst : '') + '.');

    if (!bewaard) {
      toonFout('Opslaan lukt niet. Je vinkje is niet bewaard.');
      return;
    }

    tril();
    stuurMelding(maaltijd, tijdIso, sleutel).then(function (verstuurd) {
      if (!verstuurd && meldingenOndersteund() && window.Notification.permission === 'granted') {
        toonFout('Melding niet verstuurd. Je vinkje is bewaard.');
      }
    });
  }

  function maakOngedaan(id) {
    const maaltijd = MAALTIJDEN.find(function (item) { return item.id === id; });
    if (!maaltijd) return;

    const nu = new Date();
    const sleutel = datumSleutel(nu);
    const dag = krijgDag(sleutel);
    if (dag[id].gegeven !== true) return;

    toonFout('');
    dag[id] = { gegeven: false, tijd: null };
    const bewaard = bewaarOpslag();
    render(nu);
    toonMelding(maaltijd.titel + ' ongedaan gemaakt.');
    if (!bewaard) toonFout('Opslaan lukt niet. Je vinkje is niet bewaard.');
  }

  function hoofdActie() {
    const status = elementen.app.dataset.status;
    if (status === 'wachten' || status === 'te-laat') {
      geefMaaltijd(elementen.hoofdknop.dataset.meal);
    } else {
      toonFout('');
      herstartKlasse('net-mooi', 800);
    }
  }

  /* ===== Service worker, schaal en traagheid ===== */

  function registreerServiceWorker() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./serviceworker.js').catch(function () {
        toonFout('Offline modus kon niet worden gestart.');
      });
    });
  }

  function pasSchaalAan() {
    const breedte = document.documentElement.clientWidth || window.innerWidth || 390;
    const schaal = Math.min(1, breedte / 390);
    elementen.app.style.setProperty('--schaal', String(schaal));
    elementen.omhulsel.style.width = Math.round(390 * schaal) + 'px';
    elementen.omhulsel.style.height = Math.round(844 * schaal) + 'px';
  }

  function detecteerTraagheid() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const nav = window.navigator || {};
    if ((typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency <= 2) ||
        (typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 2)) {
      elementen.app.classList.add('traag');
      return;
    }
    let start = null;
    let frames = 0;
    function meet(now) {
      if (start === null) {
        start = now;
        frames = 1;
        window.requestAnimationFrame(meet);
        return;
      }
      frames += 1;
      const duur = now - start;
      if (duur < 1400) {
        window.requestAnimationFrame(meet);
      } else if (frames / (duur / 1000) < 30) {
        elementen.app.classList.add('traag');
      }
    }
    window.requestAnimationFrame(meet);
  }

  /* ===== Events en start ===== */

  function tik() {
    const nu = new Date();
    const minuut = datumSleutel(nu) + ' ' + formatteerKlok(nu);
    if (minuut !== laatsteMinuut) render(nu);
  }

  function koppelEvents() {
    elementen.hoofdknop.addEventListener('click', hoofdActie);

    elementen.ongedaan.addEventListener('click', function () {
      maakOngedaan(elementen.ongedaan.dataset.meal);
    });

    elementen.notificatieKnop.addEventListener('click', zetMeldingenAan);

    window.addEventListener('storage', function (gebeurtenis) {
      if (gebeurtenis.key !== OPSLAG_SLEUTEL) return;
      const uitkomst = laadOpslag();
      render();
      renderNotificaties();
      if (!uitkomst.gelukt) toonFout('Gegevens niet leesbaar. Je begint opnieuw.');
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        render();
        renderNotificaties();
      }
    });
    window.addEventListener('focus', function () {
      render();
      renderNotificaties();
    });
    window.addEventListener('pageshow', function () {
      render();
      renderNotificaties();
    });
    window.addEventListener('resize', pasSchaalAan);
    window.addEventListener('orientationchange', pasSchaalAan);
  }

  function start() {
    pasSchaalAan();
    koppelEvents();
    const uitkomst = laadOpslag();
    render();
    renderNotificaties();
    if (!uitkomst.gelukt) {
      toonFout('Gegevens niet leesbaar. Je begint opnieuw.');
    }
    registreerServiceWorker();
    detecteerTraagheid();
    window.setInterval(tik, 1000);
    elementen.app.dataset.klaar = 'true';
  }

  start();
})();
