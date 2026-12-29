// Red primero para recibir siempre la última versión; la copia guardada solo se usa sin conexión.
const CACHE = 'canicas-1';
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('canicas-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const { request } = e;
  const { origin } = new URL(request.url);
  if (request.method !== 'GET' || (origin !== location.origin && !FONTS.includes(origin))) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(request);
      if (fresh.ok || fresh.type === 'opaque') e.waitUntil(cache.put(request, fresh.clone()));
      return fresh;
    } catch {
      return (await cache.match(request)) || (request.mode === 'navigate' && await cache.match('./')) || Response.error();
    }
  })());
});
