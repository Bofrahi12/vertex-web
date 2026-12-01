const C = 'tchoco-v1';
const CORE = ['tchoco-bacha.html', 'tchoco-bacha/favicon.svg', 'tchoco-bacha/og-tchoco.jpg', 'tchoco-bacha.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate' || u.pathname.endsWith('tchoco-bacha.html')) {
    e.respondWith(fetch(e.request).then(r => { const cl = r.clone(); caches.open(C).then(c => c.put('tchoco-bacha.html', cl)); return r; }).catch(() => caches.match('tchoco-bacha.html')));
  } else {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { const cl = r.clone(); caches.open(C).then(c => c.put(e.request, cl)); return r; })));
  }
});
