/* La Prez 27 : service worker minimal.
   Réseau d'abord : en ligne, on a toujours la dernière mise à jour. La copie locale ne sert que hors connexion.
   Change CACHE seulement si la liste CORE ou la logique ci-dessous change (les anciennes copies sont alors effacées). */
const CACHE = 'laprez27-v6';
const CORE = ['./', './app.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg', './favicon.ico', './fonts/inter.woff', './fonts/plus-jakarta-sans.woff', './candidats/', './404.html'];
/* Une seule copie par fichier : app.css?v=11 et ?utm_source=… partagent la même entrée */
const cle = u => { const x = new URL(u); return x.origin + (x.pathname.endsWith('/index.html') ? x.pathname.slice(0, -10) : x.pathname) };
/* cache:'reload' : la première copie vient vraiment du site, pas de la mémoire du navigateur */
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => fetch(new Request(u, { cache: 'reload' })).then(r => { if (!r.ok && !u.includes('404')) throw new Error(u + ' ' + r.status); return c.put(cle(new URL(u, location)), r) })))).then(() => self.skipWaiting())) });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener('fetch', e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== 'GET' || url.origin !== location.origin) return;
  /* Les pages sont toujours revérifiées auprès du site (sinon le navigateur peut garder la même 10 minutes) */
  e.respondWith((r.mode === 'navigate' ? fetch(r, { cache: 'no-cache' }) : fetch(r)).then(res => {
    if (res.ok && res.type === 'basic') { const copie = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(cle(r.url), copie)).catch(() => { })) }
    return res;
  }).catch(async () => {
    const c = await caches.open(CACHE), m = await c.match(cle(r.url));
    if (m) return m;
    if (r.mode !== 'navigate') return Response.error();
    /* Hors connexion, une page fixe jamais ouverte renvoie vers sa version dans l'appli, qui a toutes les données */
    const p = url.pathname.match(/\/candidats\/([a-z0-9]+)\/?$/);
    return Response.redirect(new URL(p ? './#candidat-' + p[1] : './', location), 302);
  }));
});
