/* Service Worker - Mi Panel de Ventas */
const CACHE_NAME = "panel-ventas-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./config.json",
  "./fondo.png",
  "./icon-192.png",
  "./icon-512.png"
];

// Instalar: precachear archivos principales
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(ASSETS).catch((err) => {
        // Continúa aunque falte algún archivo
        console.warn("[SW] Cache parcial:", err);
      })
    )
  );
  self.skipWaiting();
});

// Activar: limpiar cachés viejos
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: cache-first para recursos locales, network-first para el resto
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          // Guardar copia en cache si es del mismo origen
          if (res && res.status === 200 && req.url.startsWith(self.location.origin)) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
