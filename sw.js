const CACHE = 'heatup-v2-cache-v1';
const FILES = ['/', '/index.html', '/styles.css', '/app_v2.js', '/manifest.json'];
self.addEventListener('install', evt=>{evt.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate', evt=>evt.waitUntil(self.clients.claim()));
self.addEventListener('fetch', evt=>evt.respondWith(caches.match(evt.request).then(r=>r||fetch(evt.request))));