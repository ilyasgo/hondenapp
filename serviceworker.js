/* Hondenapp service worker: app-schil offline beschikbaar, netwerk eerst voor eigen bestanden. */
const CACHE_NAAM = 'hondenapp-v3';
const KERN = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon.svg',
  './apple-touch-icon.png',
  './icons/192.png',
  './icons/512.png',
  './icons/512-maskable.png',
  './fonts/Baloo2.woff2',
  './fonts/Nunito.woff2'
];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (gebeurtenis) {
  gebeurtenis.waitUntil(
    caches.open(CACHE_NAAM)
      .then(function (cache) { return cache.addAll(KERN); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (gebeurtenis) {
  gebeurtenis.waitUntil(
    caches.keys()
      .then(function (namen) {
        return Promise.all(namen.map(function (naam) {
          if (naam.indexOf('hondenapp-') === 0 && naam !== CACHE_NAAM) {
            return caches.delete(naam);
          }
          return Promise.resolve(false);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (gebeurtenis) {
  const verzoek = gebeurtenis.request;
  if (verzoek.method !== 'GET') return;

  const url = new URL(verzoek.url);
  const eigenOorsprong = url.origin === self.location.origin;

  if (verzoek.mode === 'navigate') {
    gebeurtenis.respondWith(
      fetch(verzoek)
        .then(function (antwoord) {
          const kopie = antwoord.clone();
          caches.open(CACHE_NAAM).then(function (cache) {
            return cache.put('./index.html', kopie);
          });
          return antwoord;
        })
        .catch(function () {
          return caches.match('./index.html');
        })
    );
    return;
  }

  if (eigenOorsprong) {
    gebeurtenis.respondWith(
      fetch(verzoek)
        .then(function (antwoord) {
          if (antwoord && antwoord.ok) {
            const kopie = antwoord.clone();
            caches.open(CACHE_NAAM).then(function (cache) {
              return cache.put(verzoek, kopie);
            });
          }
          return antwoord;
        })
        .catch(function () {
          return caches.match(verzoek).then(function (gecacht) {
            return gecacht || Response.error();
          });
        })
    );
    return;
  }

  if (FONT_HOSTS.indexOf(url.hostname) !== -1) {
    gebeurtenis.respondWith(
      caches.match(verzoek).then(function (gecacht) {
        if (gecacht) return gecacht;
        return fetch(verzoek).then(function (antwoord) {
          if (antwoord && (antwoord.ok || antwoord.type === 'opaque')) {
            const kopie = antwoord.clone();
            caches.open(CACHE_NAAM).then(function (cache) {
              return cache.put(verzoek, kopie);
            });
          }
          return antwoord;
        });
      })
    );
  }
});
