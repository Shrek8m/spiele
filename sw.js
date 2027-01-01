// Spielhalle – Service Worker (Offline-Cache)
// Bei Änderungen an Dateien die Versionsnummer erhöhen, z. B. v2.
const CACHE = 'spielhalle-v58';
const FILES = [
  './',
  './index.html',
  './shooter.html',
  './snake.html',
  './spaceio.html',
  './flotte.html',
  './burg.html',
  './breakout.html',
  './minen.html',
  './dungeon.html',
  './runner.html',
  './gleise.html',
  './zombieburg.html',
  './angeln.html',
  './minigolf.html',
  './billard.html',
  './igel.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// HTML-Seiten bei Navigation zuerst vom Server holen, damit Updates sofort
// sichtbar werden. Wenn das Gerät offline ist, dient der Cache als Rückfall.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' })
        .then(response => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(e.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(e.request).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cached => {
      const network = fetch(e.request, { cache: 'no-cache' })
        .then(response => {
          if (response && response.ok && new URL(e.request.url).origin === location.origin) {
            const copy = response.clone();
            caches.open(CACHE).then(cache => cache.put(e.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
