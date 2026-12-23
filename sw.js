const version = 'ot404-v18';
const files = [
  './','./404.html','./styles.css?v=18','./script.js?v=18','./favicon.svg?v=18',
  './manifest.webmanifest?v=18','./assets/atelier/explorer.js?v=18',
  './assets/logo-ot404comp.png','./assets/fonts/ot404-trap.woff2','./assets/fonts/dm-sans-latin.woff2',
  './assets/apple-touch-icon.png?v=18','./assets/portrait.webp?v=18','./assets/circuit-board-ot404.jpg',
  './assets/technicien-ot404.jpg','./assets/poster-microsoudure.jpg',
  ...['phone','laptop','headphones','console'].map(key=>'./assets/atelier/'+key+'-small.webp')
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
// Les maquettes et le moteur ne sont mis en cache qu’à leur première utilisation.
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
  } else if (allowed.has(req.url) || req.url.startsWith(absolute('./assets/atelier/')) ||
             req.url.startsWith(absolute('./assets/tex-')) || req.url === absolute('./assets/phone3d.js')) {
    event.respondWith(cached(req).catch(() => fetch(req)));
  }
});
