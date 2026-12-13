const CACHE = 'shop-it-v1.6.1-siri';
const ASSETS = ['./index.html','./manifest.json','./icon.png','./icon512.png'];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(ASSETS.map(path => new Request(new URL(path,self.registration.scope), {cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('shop-it-') && key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req, {cache:'no-cache'});
      if (response.ok) return response;
      const fallback = await cache.match(req.mode === 'navigate' ? './index.html' : req);
      return fallback || response;
    } catch {
      return (await cache.match(req.mode === 'navigate' ? './index.html' : req)) || Response.error();
    }
  })());
});
