/* Network first, so every update shows up; the saved copy is used only when offline. */
const C = 'dailyhub-v8';
const CORE = ['./', 'index.html', 'app.css', 'kit.js', 'motion.js', 'water.js', 'stage.js', 'apps.js', 'settings.js', 'sound.js', 'vendor/manrope.woff2', 'vendor/bodoni.woff2', 'vendor/tamil.woff2', 'vendor/tamil-serif.woff2', 'nila.js', 'main.js', 'manifest.webmanifest', 'icon-192.png', 'vendor/pdf-lib.min.js', 'vendor/three.min.js', 'vendor/man.bin', 'vendor/man-body.webp', 'vendor/man-head.webp', 'vendor/man-hair.webp', 'vendor/man-bodyn.webp', 'vendor/man-headn.webp'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('dailyhub-') && x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then((c) => c.put(e.request, k))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then((l) => l[0] ? l[0].focus() : self.clients.openWindow('./'))); });
