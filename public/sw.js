/* Kahawa Ver-0.007. Offline public documents only; never store private pages. */
const VERSION = "0.007";
const PREFIX = "kahawa-";
const CACHE = PREFIX + VERSION;
const PUBLIC_PAGES = new Set(["/", "/blog", "/about", "/install"]);
const PRECACHE = [
  "/offline.html", "/install-prompt.js", "/fonts/comfortaa-latin-wght-normal.woff2",
  "/icons/icon-192.png", "/icons/icon-512.png", "/icons/maskable-512.png",
  "/icons/apple-touch-icon.png", "/manifest.webmanifest", "/images/hero.webp",
];

function safe(response) {
  return response && response.ok && !response.redirected &&
    response.type !== "opaque" && !/private|no-store/i.test(response.headers.get("Cache-Control") || "");
}
function publicAsset(url) {
  return url.origin === self.location.origin && !url.search &&
    (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/") ||
     url.pathname.startsWith("/images/") || url.pathname.startsWith("/fonts/") ||
     ["/offline.html", "/install-prompt.js", "/manifest.webmanifest", "/favicon.ico"].includes(url.pathname));
}
function html(response) {
  return safe(response) && /^text\/html\b/i.test(response.headers.get("Content-Type") || "");
}
// Fetch public content without cookies, and only cache successful public responses.
async function warmAsset(cache, path, reload = false) {
  const url = new URL(path,self.location.origin);
  if (!publicAsset(url)) return;
  if (await cache.match(url.href)) return;
  const response = await fetch(url.href,{credentials:"omit",cache:reload ? "reload" : "default"});
  if (safe(response)) await cache.put(url.href,response);
}
async function warmPage(cache, path) {
  const url = new URL(path,self.location.origin);
  const response = await fetch(url.href,{credentials:"omit",cache:"reload",headers:{Accept:"text/html"}});
  if (!html(response)) return;
  const markup = await response.clone().text();
  await cache.put(url.href,response);
  // Next's static scripts and styles referenced by the HTML are safe shared
  // assets. Warm these too so the app can open after installation without Wi-Fi.
  const assets = new Set([...markup.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map(match => match[1]).filter(path=>path.startsWith("/_next/static/") && publicAsset(new URL(path,self.location.origin))));
  await Promise.allSettled([...assets].map(path=>warmAsset(cache,path)));
}
self.addEventListener("install", event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(CACHE);
    // The standalone offline screen is essential. Public pages are best effort.
    await Promise.all(PRECACHE.map(path=>warmAsset(cache,path,true).catch(()=>{})));
    if (!(await cache.match("/offline.html"))) throw new Error("Offline screen unavailable");
    await Promise.allSettled([...PUBLIC_PAGES].map(path=>warmPage(cache,path)));
    // Existing installations wait for explicit update acceptance or for all
    // old tabs to close. Do not reload users in the middle of a form.
  })());
});
self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") event.waitUntil(self.skipWaiting());
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin ||
      request.headers.has("authorization") || request.headers.has("rsc") ||
      request.headers.has("next-router-state-tree") || request.headers.has("next-router-prefetch")) return;
  // Live directory pages are never cached: archived listings must not linger.
  if (request.mode === "navigate" && (url.pathname === "/near-me" || /^\/coffee-shops(?:\/|$)/.test(url.pathname))) {
    event.respondWith((async () => {
      try { return await fetch(request); }
      catch {
        const cache = await caches.open(CACHE);
        return (await cache.match("/offline.html")) || new Response("Kahawa is offline. Please reconnect.",{status:503});
      }
    })()); return;
  }
  if (url.search) return;
  if (request.mode === "navigate" && PUBLIC_PAGES.has(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (html(response)) { try { await cache.put(url.href,response.clone()); } catch {} }
        return response;
      } catch {
        return (await cache.match(url.href)) || (await cache.match("/offline.html")) || new Response("Kahawa is offline. Please reconnect.",{status:503});
      }
    })()); return;
  }
  // Non-allowlisted navigations (including submit, account, admin and auth)
  // are deliberately network-only. Never cache RSC, queries or user uploads.
  if (publicAsset(url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const found = await cache.match(url.href);
      if (found) return found;
      const response = await fetch(request);
      if (safe(response)) { try { await cache.put(url.href,response.clone()); } catch {} }
      return response;
    })());
  }
});
