/* Trips app service worker: keeps the empty shell on the phone so it opens with no internet.
   Trip details are never fetched or cached here: they live in the phone's IndexedDB. */
const V = 'trips-shell-v5', FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== V).map((x) => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/feed/')) return;
  /* saved copy first, so it opens at once on a weak signal; a newer copy is fetched behind it for next time */
  const net = fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(V).then((x) => x.put(e.request, c)); } return r; });
  net.catch(() => {}); e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r || net).catch(() => caches.match('index.html')));
});
