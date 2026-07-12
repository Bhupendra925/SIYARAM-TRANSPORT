/*
 * Siyaram Transport — service worker
 *
 * Strategy:
 * - Static assets (HTML/CSS/JS/images): stale-while-revalidate
 * - API requests (/api/*): network-first with a small fallback for GET
 * - Precache the app shell so drivers can open the app on flaky connections
 */

const VERSION = "st-v1.0.0";
const APP_SHELL = `${VERSION}-shell`;
const RUNTIME  = `${VERSION}-runtime`;

const APP_SHELL_URLS = [
  "/",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/icon.svg",
  "/apple-touch-icon.png",
];

// ---------- install ----------
self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(APP_SHELL).then((cache) => cache.addAll(APP_SHELL_URLS).catch(() => {}))
  );
});

// ---------- activate ----------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

// ---------- fetch ----------
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return; // let non-GET pass through

  const url = new URL(req.url);

  // Skip cross-origin and websocket / eventsource
  if (url.origin !== self.location.origin) return;

  // API: network-first
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(networkFirst(req));
    return;
  }

  // Navigation requests: shell fallback
  if (req.mode === "navigate") {
    event.respondWith(navigationHandler(req));
    return;
  }

  // Static: stale-while-revalidate
  event.respondWith(staleWhileRevalidate(req));
});

async function networkFirst(request) {
  const cache = await caches.open(RUNTIME);
  try {
    const fresh = await fetch(request);
    // Only cache successful basic responses for GET
    if (fresh && fresh.ok) cache.put(request, fresh.clone()).catch(() => {});
    return fresh;
  } catch (_) {
    const cached = await cache.match(request);
    if (cached) return cached;
    return new Response(
      JSON.stringify({ offline: true, detail: "You are offline. Please reconnect." }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((res) => { if (res && res.ok) cache.put(request, res.clone()).catch(() => {}); return res; })
    .catch(() => null);
  return cached || (await network) || new Response("", { status: 504 });
}

async function navigationHandler(request) {
  try {
    const fresh = await fetch(request);
    return fresh;
  } catch (_) {
    const cache = await caches.open(APP_SHELL);
    const shell = await cache.match("/");
    if (shell) return shell;
    return new Response("<h1>Offline</h1><p>Reconnect to load the app.</p>", {
      status: 503, headers: { "Content-Type": "text/html" }
    });
  }
}
