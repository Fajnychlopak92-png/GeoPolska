const prefix = 'geopolska:' + self.registration.scope + ':';
const cacheName = prefix + '3b6cca39e96f55';
const home = new URL('./index.html', self.registration.scope).href;
const paths = ['./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(paths.map(path =>
    new Request(new URL(path, self.registration.scope), {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (request.mode === 'navigate') {
      try {
        const response = await fetch(request, {cache:'no-cache'});
        if (response.ok && !response.redirected && response.headers.get('content-type')?.includes('text/html')) {
          await cache.put(home, response.clone());
          return response;
        }
      } catch {}
      return (await cache.match(home)) || Response.error();
    }
    return (await cache.match(request, {ignoreSearch:true})) || fetch(request);
  })());
});
