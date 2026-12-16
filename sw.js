// Service worker : hors-ligne, stratégie "stale-while-revalidate".
const CACHE = 'deskbreak-v1';
const CORE = [
  './', 'index.html', 'css/style.css', 'icon.svg', 'manifest.webmanifest',
  'js/app.js', 'js/worker.js', 'js/core/rng.js', 'js/core/store.js', 'js/core/confetti.js', 'js/core/generate.js', 'js/core/gen-client.js',
  'js/ui/icons.js', 'js/games/index.js', 'js/games/common.js',
  'js/games/queens.js', 'js/games/tango.js', 'js/games/zip.js', 'js/games/sudoku.js', 'js/games/patches.js', 'js/games/fusion.js',
  'js/gen/queens.js', 'js/gen/tango.js', 'js/gen/zip.js', 'js/gen/sudoku.js', 'js/gen/patches.js', 'js/gen/fusion.js',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isFont = url.hostname.endsWith('fonts.googleapis.com') || url.hostname.endsWith('fonts.gstatic.com');
  if (url.origin !== location.origin && !isFont) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(e.request, { ignoreSearch: url.origin === location.origin });
    const net = fetch(e.request).then((res) => {
      if (res.ok || res.type === 'opaque') cache.put(e.request, res.clone());
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
