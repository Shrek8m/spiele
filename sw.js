// Spielhalle – Service Worker (Offline-Cache)
// Bei Änderungen an Dateien die Versionsnummer erhöhen, z. B. v2.
const CACHE = 'spielhalle-v14';
const FILES = [
  './',
  './index.html',
  './shooter.html',
  './snake.html',
  './spaceio.html',
  './flotte.html',
  './burg.html',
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

// Erst aus dem Cache (schnell, offline), im Hintergrund aktualisieren.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(cached => {
      const net = fetch(e.request, { cache: 'no-cache' })
        .then(r => {
          if (r && r.ok && new URL(e.request.url).origin === location.origin) {
            const copy = r.clone();
            caches.open(CACHE).then(c => c.put(e.request, copy));
          }
          return r;
        })
        .catch(() => cached);
      return cached || net;
    })
  );
});
