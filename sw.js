const CACHE_NAME = "best-lap-media-2027-online-first-v3";
const OFFLINE_MESSAGE_HTML = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Best Lap Media 2027 — Sem conexão</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      background: #0B1120;
      color: #F1F5F9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      text-align: center;
    }
    .box {
      max-width: 360px;
      background: #111827;
      border: 1px solid #243248;
      border-radius: 14px;
      padding: 24px 20px;
    }
    h1 {
      margin: 0 0 10px 0;
      font-size: 1.1rem;
      color: #FFFFFF;
    }
    p {
      margin: 0;
      font-size: 0.92rem;
      color: #94A3B8;
      line-height: 1.45;
    }
  </style>
</head>
<body>
  <div class="box">
    <h1>Preciso de internet para funcionar</h1>
    <p>Conecte-se à internet para carregar a Agenda Best Lap Media 2027.</p>
  </div>
</body>
</html>`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.put("./offline.html", new Response(OFFLINE_MESSAGE_HTML, {
        headers: { "Content-Type": "text/html; charset=utf-8" }
      }))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request, { cache: "no-store" })
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseClone));
        }
        return networkResponse;
      })
      .catch(async () => {
        if (event.request.mode === "navigate") {
          const cachedOffline = await caches.match("./offline.html");
          if (cachedOffline) return cachedOffline;
        }
        return new Response("Preciso de internet para funcionar", {
          status: 503,
          headers: { "Content-Type": "text/plain; charset=utf-8" }
        });
      })
  );
});
