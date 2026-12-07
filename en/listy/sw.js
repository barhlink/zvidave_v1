// Listy – offline režim. Uloží appku do tabletu při prvním otevření.
// Text z QR kódu je za znakem #, takže každý odkaz se otevře z uložené kopie.
// __LANG__ doplní build.py: '' pro češtinu (listy-v2), 'en-' pro angličtinu (listy-en-v2).
// Při nasazení nové verze zvyš číslo na konci.
const CACHE = 'listy-en-v2';
// maže jen starší cache stejného jazyka – česká a anglická verze běží na jedné doméně
const FAMILY = CACHE.replace(/\d+$/, '');
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k.startsWith(FAMILY) && /^\d+$/.test(k.slice(FAMILY.length))).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) {
    // Google Fonts: z cache, když je offline
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit =>
      hit || fetch(req).then(res => { c.put(req, res.clone()); return res; }).catch(() => hit))));
    return;
  }
  // stránka: zkus síť (kvůli aktualizacím), offline vrať uloženou
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      caches.open(CACHE).then(c => c.put('./index.html', res.clone()));
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
