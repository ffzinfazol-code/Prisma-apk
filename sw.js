/* PRISMA Zumbi - service worker (modo offline) */
const CN = 'pz-offline-v2';
const T3 = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (!same && req.url !== T3) return; // Firebase e o resto vão direto pela rede

  e.respondWith((async () => {
    const cache = await caches.open(CN);
    const hit = await cache.match(req, { ignoreSearch: true });
    const net = fetch(req).then(r => {
      if (r && r.ok) cache.put(req, r.clone());
      return r;
    }).catch(() => null);

    if (hit) { e.waitUntil(net); return hit; }          // usa o guardado e atualiza por trás
    const r = await net;
    if (r) return r;
    if (req.mode === 'navigate') {                       // sem internet: abre o jogo guardado
      return (await cache.match('index.html')) || (await cache.match('./')) || Response.error();
    }
    return Response.error();
  })());
});
