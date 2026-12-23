const CACHE_NAME = "hope-uganda-v4";
const CORE_FILES = [
    "./",
    "./deepseek_html_20261223_24c2d3.html",
    "./manifest.json",
    "./config.js",
    "./hope-uganda-mark.svg"
  ];

self.addEventListener("install", event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_FILES)));
    self.skipWaiting();
});

self.addEventListener("activate", event => {
    event.waitUntil(
          caches.keys().then(keys =>
                  Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))
                                 )
        );
    self.clients.claim();
});

self.addEventListener("fetch", event => {
    const request = event.request;
    const url = new URL(request.url);
    if (request.method !== "GET" || url.origin !== self.location.origin ||
              url.pathname.startsWith("/api/") || url.pathname.startsWith("/media/")) {
          return;
    }

    event.respondWith(
          caches.match(request).then(cached => cached || fetch(request).then(response => {
                  if (response.status === 200) {
                            const copy = response.clone();
                            caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
                  }
                  return response;
          }).catch(() => caches.match("./deepseek_html_20261223_24c2d3.html")))
        );
});
