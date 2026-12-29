/* Works with no signal. The newest files are used when there is a connection, the saved ones when there is not. Your log is never kept here (see store.js). */
const CACHE = 'gym-buddy-8', FILES = ['./', 'style.css', 'moves.js', 'food.js', 'plan.js', 'poses.js', 'figure.js', 'body.js', 'store.js', 'app.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/192.png', 'fonts/gabarito.woff2', 'fonts/hanken.woff2'];
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('gym-buddy-') && x !== CACHE).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request, saved = () => caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true })), font = u.pathname.endsWith('.woff2');
  const net = () => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 4000); return fetch(e.request, e.request.mode === 'navigate' ? {} : { signal: stop.signal }).then(r => { clearTimeout(t); if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; }); };
  e.respondWith(font ? saved().then(r => r ?? net()) : net().catch(() => saved().then(r => r ?? Response.error()))); });
