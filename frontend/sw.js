/* Decidly service worker.

   Deliberately small: the app needs the server for everything it does, so
   nothing here caches pages, scripts or API responses - a stale copy of any
   of those would be worse than a short wait. Its one job is to show a proper
   "can't reach Decidly" page instead of the browser's error screen when a
   page load fails (no connection, or the server is still waking up). */

const CACHE = "decidly-offline-v1";
const OFFLINE_URL = "/static/offline.html";
const PRECACHE = [OFFLINE_URL, "/static/assets/icons/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  // Only page loads are intercepted. Every other request goes straight to
  // the network exactly as it would without a service worker.
  if (event.request.mode !== "navigate") return;
  event.respondWith(
    fetch(event.request).catch(() => caches.match(OFFLINE_URL)),
  );
});
