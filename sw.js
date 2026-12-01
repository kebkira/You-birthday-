// Service worker : fonctionne hors ligne après la 1re ouverture.
// Change VERSION à chaque modification de l'app pour forcer la mise à jour.
const VERSION = 'v10';
const SHELL = ['./', 'index.html', 'style.css', 'config.js', 'core.js', 'story.js', 'gallery.js', 'agenda.js', 'journal.js', 'reads.js', 'envelopes.js', 'music.js', 'home.js', 'app.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  // cache:'reload' : va chercher la vraie dernière version sur le serveur (pas celle du cache HTTP de GitHub Pages)
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Réseau d'abord (toujours la dernière version quand il y a internet), cache en secours (hors ligne)
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/\.(mp3|m4a|wav|ogg|aac|mp4)$/i.test(url.pathname) || req.headers.has('range')) return; // l'audio est gardé dans IndexedDB par l'app
  const same = url.origin === location.origin;
  e.respondWith((same ? fetch(req, { cache: 'no-cache' }) : fetch(req)).then(res => {
    if (res.ok && (same || /fonts\.(googleapis|gstatic)/.test(url.hostname))) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('index.html'))));
});
// Toucher une notification ramène dans l'app
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(cs => cs.length ? cs[0].focus() : clients.openWindow('./'))); });
