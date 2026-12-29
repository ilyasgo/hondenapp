/* Hondenapp, fase A: logica voor de vier toestanden, opslag en meldingen. */
(function () {
  'use strict';

  const OPSLAG_SLEUTEL = 'hondenapp:voeding:v1';
  const MAALTIJDEN = [
    { id: 'ochtend', titel: 'Ochtendeten', deadline: 10 * 60, deadlineTekst: '10:00' },
    { id: 'avond', titel: 'Avondeten', deadline: 22 * 60, deadlineTekst: '22:00' }
  ];
  const STATUS_TEKST = {
    'wachten': 'Nog wachten',
    'gegeven': 'Gegeven',
    'te-laat': 'Te laat',
    'alles-gegeven': 'Alles gegeven'
  };
  const CONTROLE_INTERVAL_MS = 20000;
  const MELDING_DUUR_MS = 6000;
  const FOUT_DUUR_MS = 8000;

  const elementen = {
    app: document.getElementById('app'),
    statusWaarde: document.getElementById('status-waarde'),
    kaarten: {
      ochtend: document.querySelector('[data-meal="ochtend"]'),
      avond: document.querySelector('[data-meal="avond"]')
    },
    knoppen: {
      ochtend: document.querySelector('[data-action="toggle"][data-meal="ochtend"]'),
      avond: document.querySelector('[data-action="toggle"][data-meal="avond"]')
    },
    notificatieKnop: document.getElementById('notificaties-knop'),
    notificatieStatus: document.getElementById('notificatie-status'),
    melding: document.getElementById('melding'),
    foutmelding: document.getElementById('foutmelding')
  };

  let opslag = { versie: 1, dagen: {} };
  let meldingTimer = null;
  let foutTimer = null;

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

  function berekenToestand(dag, nu) {
    const minuten = nu.getHours() * 60 + nu.getMinutes();
    const kaarten = MAALTIJDEN.map(function (maaltijd) {
      const item = dag[maaltijd.id] || { gegeven: false, tijd: null };
      const gegeven = item.gegeven === true;
      const teLaat = !gegeven && minuten >= maaltijd.deadline;
      return {
        id: maaltijd.id,
        gegeven: gegeven,
        tijd: gegeven ? item.tijd : null,
        teLaat: teLaat,
        toestand: gegeven ? 'gegeven' : (teLaat ? 'te-laat' : 'wachten')
      };
    });
    const aantalGegeven = kaarten.filter(function (kaart) { return kaart.gegeven; }).length;
    let status = 'wachten';
    if (aantalGegeven === MAALTIJDEN.length) {
      status = 'alles-gegeven';
    } else if (kaarten.some(function (kaart) { return kaart.teLaat; })) {
      status = 'te-laat';
    } else if (aantalGegeven > 0) {
      status = 'gegeven';
    }
    return { status: status, kaarten: kaarten };
  }

  function render(nu) {
    const moment = nu || new Date();
    const dag = opslag.dagen[datumSleutel(moment)] || legeDag();
    const toestand = berekenToestand(dag, moment);

    elementen.app.dataset.status = toestand.status;
    elementen.statusWaarde.dataset.status = toestand.status;
    elementen.statusWaarde.textContent = STATUS_TEKST[toestand.status];

    toestand.kaarten.forEach(function (kaart) {
      const maaltijd = MAALTIJDEN.find(function (item) { return item.id === kaart.id; });
      const kaartElement = elementen.kaarten[kaart.id];
      const knop = elementen.knoppen[kaart.id];
      const statusElement = kaartElement.querySelector('[data-role="state"]');

      kaartElement.dataset.state = kaart.toestand;
      statusElement.dataset.state = kaart.toestand;

      if (kaart.gegeven) {
        const tijd = formatteerTijd(kaart.tijd);
        statusElement.textContent = tijd ? 'Gegeven om ' + tijd : 'Gegeven';
      } else if (kaart.teLaat) {
        statusElement.textContent = 'Te laat, nog niet gegeven';
      } else {
        statusElement.textContent = 'Nog wachten';
      }

      knop.setAttribute('aria-pressed', kaart.gegeven ? 'true' : 'false');
      if (kaart.gegeven) {
        knop.textContent = 'Ongedaan maken';
        knop.setAttribute('aria-label', maaltijd.titel + ' ongedaan maken');
      } else {
        knop.textContent = 'Geef ' + maaltijd.titel.toLowerCase();
        knop.setAttribute('aria-label', 'Geef ' + maaltijd.titel.toLowerCase());
      }
    });
  }

  function toonMelding(tekst) {
    if (meldingTimer) {
      clearTimeout(meldingTimer);
      meldingTimer = null;
    }
    elementen.melding.textContent = tekst || '';
    if (tekst) {
      meldingTimer = setTimeout(function () {
        elementen.melding.textContent = '';
        meldingTimer = null;
      }, MELDING_DUUR_MS);
    }
  }

  function toonFout(tekst) {
    if (foutTimer) {
      clearTimeout(foutTimer);
      foutTimer = null;
    }
    if (!tekst) {
      elementen.foutmelding.textContent = '';
      elementen.foutmelding.hidden = true;
      return;
    }
    elementen.foutmelding.textContent = tekst;
    elementen.foutmelding.hidden = false;
    foutTimer = setTimeout(function () {
      elementen.foutmelding.textContent = '';
      elementen.foutmelding.hidden = true;
      foutTimer = null;
    }, FOUT_DUUR_MS);
  }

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

  function wisselMaaltijd(id) {
    const maaltijd = MAALTIJDEN.find(function (item) { return item.id === id; });
    if (!maaltijd) return;

    const nu = new Date();
    const sleutel = datumSleutel(nu);
    const dag = krijgDag(sleutel);
    const wasGegeven = dag[id].gegeven === true;

    toonFout('');

    if (wasGegeven) {
      dag[id] = { gegeven: false, tijd: null };
      const bewaard = bewaarOpslag();
      render(nu);
      toonMelding(maaltijd.titel + ' ongedaan gemaakt.');
      if (!bewaard) toonFout('Opslaan lukt niet. Je vinkje is niet bewaard.');
      return;
    }

    const tijdIso = nu.toISOString();
    dag[id] = { gegeven: true, tijd: tijdIso };
    const bewaard = bewaarOpslag();
    render(nu);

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

  function registreerServiceWorker() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./serviceworker.js').catch(function () {
        toonFout('Offline modus kon niet worden gestart.');
      });
    });
  }

  function koppelEvents() {
    Object.keys(elementen.knoppen).forEach(function (id) {
      elementen.knoppen[id].addEventListener('click', function () {
        wisselMaaltijd(id);
      });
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
  }

  function start() {
    koppelEvents();
    const uitkomst = laadOpslag();
    render();
    renderNotificaties();
    if (!uitkomst.gelukt) {
      toonFout('Gegevens niet leesbaar. Je begint opnieuw.');
    }
    registreerServiceWorker();
    setInterval(function () {
      render();
    }, CONTROLE_INTERVAL_MS);
    elementen.app.dataset.klaar = 'true';
  }

  start();
})();
