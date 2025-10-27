const CACHE_NAME = "rendiconta-v1.0.0";
const APP_SHELL = [
  "/",
  "/index.html",
  "/registro.html",
  "/bilancio.html",
  "/pianodeiconti.html",
  "/impostazioni.html",
  "/guida.html",
  "/rendiconto.html",
  "/css/style.css",
  "/js/app.js",
  "/images/rendiconta.jpg",
  "/images/nabha.png",
  "/manifest.json"
];

// Installazione del Service Worker
self.addEventListener("install", (event) => {
  console.log("[Service Worker] Installazione in corso...");
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[Service Worker] Caching shell e risorse statiche");
      return cache.addAll(APP_SHELL);
    })
  );
  self.skipWaiting();
});

// Attivazione del Service Worker
self.addEventListener("activate", (event) => {
  console.log("[Service Worker] Attivato");
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log(`[Service Worker] Elimino cache vecchia: ${key}`);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Gestione delle richieste
self.addEventListener("fetch", (event) => {
  const request = event.request;
  
  // Evita di cachare richieste speciali (es. API o POST)
  if (request.method !== "GET") {
    return;
  }

  event.respondWith(
    caches.match(request).then((response) => {
      if (response) {
        // Risorsa caricata dalla cache
        return response;
      }

      // Carico dal network e aggiorno la cache
      return fetch(request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200) {
            return networkResponse;
          }

          const clonedResponse = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, clonedResponse);
          });
          return networkResponse;
        })
        .catch(() => {
          // Risorsa offline di fallback
          if (request.destination === "document") {
            return caches.match("/index.html");
          }
        });
    })
  );
});
