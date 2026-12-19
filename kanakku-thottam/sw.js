const CACHE_NAME = 'kanakku-thottam-v5';
const ASSETS = [
  './',
  './index.html',
  './kanakku_thottam.html',
  './manifest.json',
  './art/village-map.webp',
  './art/scene-add.webp',
  './art/scene-sub.webp',
  './art/scene-mul.webp',
  './art/scene-div.webp',
  './audio/common.js',
  './audio/add.js',
  './audio/sub.js',
  './audio/mul.js',
  './audio/div.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
