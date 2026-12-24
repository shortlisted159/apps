/* Works with no signal. The newest files are used when there is a connection, the saved ones when there is not. */
const CACHE = 'axiom-1', FILES = ["./", "app.js", "extra.js", "fonts/archivo-latin-wght-normal.woff2", "fonts/dseg7.woff2", "games.js", "live.js", "look.css", "progress.js", "relay.js", "styles.css", "manifest.webmanifest", "icons/192.png"];
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('axiom-') && x !== CACHE).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request, saved = () => caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true })), font = u.pathname.endsWith('.woff2');
  const net = () => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 4000); return fetch(e.request, e.request.mode === 'navigate' ? {} : { signal: stop.signal }).then(r => { clearTimeout(t); if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; }); };
  e.respondWith(font ? saved().then(r => r ?? net()) : net().catch(() => saved().then(r => r ?? Response.error()))); });
