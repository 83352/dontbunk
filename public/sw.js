/*
 * One job: when a page can't be loaded because the connection is down, show /offline/index.html (the last number
 * this device saw) instead of the browser's error page. Pages and data are never cached: everything that can come
 * from the network does, so a deploy is always live at once. Change VERSION when anything in /offline changes.
 */
const VERSION = 'offline-v1';
const FILES = ['/offline/index.html', '/offline/anton.woff2'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== VERSION) await caches.delete(key);
    // Page loads start while the worker wakes up, so it adds no wait.
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.mode === 'navigate' && request.method === 'GET') {
    event.respondWith((async () => {
      try {
        return (await event.preloadResponse) || (await fetch(request));
      } catch {
        return (await caches.match(FILES[0])) || Response.error();
      }
    })());
  } else if (new URL(request.url).pathname === FILES[1]) {
    event.respondWith(caches.match(FILES[1]).then((font) => font || fetch(request)));
  }
});
