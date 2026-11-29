/* Offline support: the app opens without internet; a new version is picked up when online */
var CN = 'fx-app-v1';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(CN).then(function (c) { return c.addAll(FILES) })) });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== CN }).map(function (n) { return caches.delete(n) })) }).then(function () { return self.clients.claim() })) });
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET') return;
  var u = new URL(r.url); if (u.origin !== location.origin) return;           // server calls are never cached
  if (r.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname)) {           // page: newest when online, cached when offline
    e.respondWith(fetch(r).then(function (res) { var c = res.clone(); caches.open(CN).then(function (x) { x.put('./index.html', c) }); return res })
      .catch(function () { return caches.match('./index.html').then(function (m) { return m || caches.match('./') }) }));
    return;
  }
  e.respondWith(caches.match(r).then(function (m) { return m || fetch(r).then(function (res) { var c = res.clone(); caches.open(CN).then(function (x) { x.put(r, c) }); return res }) }));
});
