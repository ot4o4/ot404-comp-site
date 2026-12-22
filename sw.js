const version = 'ot404-v14';
const files = [
  './','./404.html','./styles.css?v=14','./script.js?v=14','./favicon.svg?v=14',
  './manifest.webmanifest?v=14','./assets/phone3d.js?v=14','./assets/phone3d.wasm?v=14',
  './assets/logo-ot404comp.png','./assets/fonts/ot404-trap.woff2','./assets/fonts/dm-sans-latin.woff2',
  './assets/apple-touch-icon.png?v=14','./assets/portrait.webp','./assets/circuit-board-ot404.jpg',
  './assets/products/web/iphone-pro-black-warm.jpg','./assets/technicien-ot404.jpg','./assets/poster-microsoudure.jpg'
];
const allowed = new Set(files.map(path => new URL(path,self.registration.scope).href));
self.addEventListener('install',event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(files)).then(() => self.skipWaiting())
));
self.addEventListener('activate',event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => /^ot404-v\d+$/.test(key) && key !== version)
    .map(key => caches.delete(key)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('./')));
  } else if (allowed.has(req.url)) {
    event.respondWith(caches.open(version).then(cache => cache.match(req)).then(hit => hit || fetch(req)).catch(() => fetch(req)));
  }
});
