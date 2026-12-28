/* Kahawa Ver-0.002.2. Network-first public navigation, cache-first immutable assets. */
const VERSION = "0.002.2";
const PREFIX = "kahawa-";
const CACHE = PREFIX + VERSION;
const PUBLIC_PAGES = new Set(["/", "/coffee-shops", "/blog", "/about", "/submit"]);
const PRECACHE = ["/offline.html", "/fonts/comfortaa-latin-wght-normal.woff2", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/apple-touch-icon.png", "/manifest.webmanifest"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
function safe(response) { return response && response.ok && response.type !== "opaque" && !/private|no-store/i.test(response.headers.get("Cache-Control") || ""); }
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || url.search || request.headers.has("authorization") || request.headers.has("rsc")) return;
  if (request.mode === "navigate" && PUBLIC_PAGES.has(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try { const response = await fetch(request); if (safe(response)) await cache.put(request,response.clone()); return response; } catch { return (await cache.match(request)) || (await cache.match("/offline.html")); }
    })()); return;
  }
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") || url.pathname.startsWith("/images/") || url.pathname.startsWith("/fonts/") || url.pathname === "/offline.html" || url.pathname === "/manifest.webmanifest") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE); const found = await cache.match(request);
      if (found) return found;
      const response = await fetch(request);
      if (safe(response)) await cache.put(request,response.clone());
      return response;
    })());
  }
});
