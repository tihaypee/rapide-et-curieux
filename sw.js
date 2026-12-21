/* Service worker : l'appli s'ouvre même sans réseau (mode face à face).
   Réseau d'abord, copie en cache sinon. */
const CACHE = 'rc-v1';
const FILES = ['./', './index.html', './style.css', './config.js', './cartes.js', './js/core.js', './js/cartevue.js', './js/enligne.js', './js/local.js', './js/editeur.js', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('supabase.co')) return; // jamais de cache pour la synchro
  e.respondWith(
    fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(r, {ignoreSearch: u.origin === location.origin}).then(m => m || (r.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
