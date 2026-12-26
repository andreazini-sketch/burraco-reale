const CACHE_NAME = 'burraco-reale-v19-my4idwum';
const CORE_ASSETS = [
  './',
  './index.html',
  './app.css?v=my4idwum',
  './app.js?v=my4idwum',
  './app.css',
  './app.js',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];

function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: res.headers
  });
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of CORE_ASSETS) {
        const res = await fetch(url, { cache: 'reload' });
        if (res.ok) {
          await cache.put(url, cleanResponse(res));
        }
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const isNav = req.mode === 'navigate';
  const cacheKey = isNav ? './index.html' : req;

  event.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((netRes) => {
        if (netRes && netRes.status === 200) {
          const cleaned = cleanResponse(netRes);
          const clone = cleaned.clone();
          caches.open(CACHE_NAME).then((c) => c.put(cacheKey, clone));
          return cleaned;
        }
        return caches.match(cacheKey, { ignoreSearch: true }).then((c) => cleanResponse(c) || netRes);
      })
      .catch(() =>
        caches.match(cacheKey, { ignoreSearch: true }).then((cached) => cleanResponse(cached))
      )
  );
});
