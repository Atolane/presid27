/* La Prez 27 : service worker minimal.
   Réseau d'abord (pour toujours avoir la mise à jour du jour), copie locale en secours hors connexion. */
const CACHE = 'laprez27-v5';
const CORE = ['./', './index.html', './app.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg', './fonts/inter.woff', './fonts/plus-jakarta-sans.woff'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
