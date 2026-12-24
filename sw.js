const version = 'ot404-v52';
const files = [
  './','./404.html','./styles.css?v=47','./script.js?v=35','./favicon.svg?v=52',
  './manifest.webmanifest?v=52','./assets/atelier/atelier.css?v=51',
  './assets/atelier/explorer.js?v=51','./assets/atelier/pieces.js?v=51',
  './assets/logo-ot404comp.png','./assets/fonts/ot404-trap.woff2','./assets/fonts/dm-sans-latin.woff2',
  './assets/apple-touch-icon.png?v=52','./assets/icon-192.png?v=52','./assets/portrait.webp?v=25','./assets/circuit-board-ot404.webp',
  './assets/technicien-ot404.jpg','./assets/poster-microsoudure.webp'
];
const absolute = path => new URL(path,self.registration.scope).href;
const allowed = new Set(files.map(absolute));
self.addEventListener('install',event => event.waitUntil(
  caches.open(version).then(cache => cache.addAll(files)).then(() => self.skipWaiting())
));
self.addEventListener('activate',event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => /^ot404-v\d+$/.test(key) && key !== version)
    .map(key => caches.delete(key)))).then(() => self.clients.claim())
));
// Le lecteur 3D n’est mis en cache qu’à sa première utilisation.
async function cached(req) {
  const cache = await caches.open(version);
  const hit = await cache.match(req);
  if (hit) return hit;
  const response = await fetch(req);
  if (response.ok) {
    try { await cache.put(req,response.clone()); } catch { /* Quota local atteint. */ }
  }
  return response;
}
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).catch(() => caches.match('./')));
  } else if (allowed.has(req.url) || req.url.startsWith(absolute('./assets/atelier/'))) {
    event.respondWith(cached(req).catch(() => fetch(req)));
  }
});
