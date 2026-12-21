// Guarda la app para que abra sin conexión. Los datos van aparte (copia local + hoja de Google).
const CACHE = "sesiones-v22";
const FILES = ["./", "index.html", "org.html", "release.html", "org.webmanifest", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "release.webmanifest", "release-180.png", "release-192.png", "release-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  // versión nueva: recarga las ventanas abiertas para que nadie se quede con la antigua
  .then(() => self.clients.matchAll({type: "window"})).then(cs => cs.forEach(c => { try { c.navigate(c.url); } catch (e) {} }))));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return; // la hoja de Google y las fuentes van directas
  // Primero la red (para recibir versiones nuevas), y si no hay conexión, la copia guardada.
  e.respondWith(fetch(u.href, {cache: "no-store"}).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
