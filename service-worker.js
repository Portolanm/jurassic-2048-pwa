const CACHE_NAME = "jurassic-2048-v1";

const FILES = [
  "./",
  "./index.html",
  "./style.css",
  "./game.js",
  "./storage.js",
  "./manifest.json"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(FILES);
    })
  );
});

self.addEventListener("fetch", e => {
  e.respondWith(
    caches.match(e.request).then(res => {
      return res || fetch(e.request);
    })
  );
});