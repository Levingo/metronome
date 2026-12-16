/* Keeps the app and its sounds on the device, so it also opens without internet.
   The newest version is always tried first, so updates arrive as soon as you are online. */
const CACHE = 'metronome-v1';
const FILES = ['./', 'index.html', 'click2.mp3', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png',
  ...['C','Cis','D','Dis','E','F','Fis','G','Gis','A','B','H'].map(n => 'drones/' + n + '.mp3')];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok && res.status === 200) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
