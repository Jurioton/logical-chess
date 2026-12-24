// Keeps a copy of the site in the browser, so it opens at once and works without internet.
const NAME = 'logical-chess-523b6e805a', FILES = ['./', 'style.css?v=20ef964f', 'site.js?v=4d1e7428', 'three.js?v=87d03416', 'ideas.js?v=79c5abf7', 'stockfish.js', 'players-brown.webp', 'players-green.webp', 'fonts/cormorant-garamond-latin-600-italic.woff2', 'fonts/cormorant-garamond-latin-600-normal.woff2', 'fonts/cormorant-garamond-latin-700-italic.woff2', 'fonts/cormorant-garamond-latin-700-normal.woff2', 'fonts/eb-garamond-latin-400-italic.woff2', 'fonts/eb-garamond-latin-400-normal.woff2', 'fonts/eb-garamond-latin-500-normal.woff2', 'fonts/eb-garamond-latin-600-italic.woff2', 'fonts/eb-garamond-latin-600-normal.woff2', 'fonts/eb-garamond-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('logical-chess-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // The page itself comes from the internet first, so updates arrive. Everything else comes from the copy first.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.open(NAME).then(c => c.match('./'))));
  else e.respondWith(caches.open(NAME).then(c => c.match(e.request)).then(r => r || fetch(e.request)));
});
