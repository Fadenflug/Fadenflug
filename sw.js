// Service Worker: App-Shell vorab cachen, HTML network-first, Assets cache-first.
// Das Bilderkennungsmodell cacht transformers.js selbst (eigener Cache), hier nicht.
// VERSION wird von tools/version.mjs aus dem Inhalt der Shell-Dateien berechnet.
const VERSION = 'fadenflug-673c46b4';

const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/app.css',
  './config.js',
  './final.js',
  './lib/schatz.js',
  './js/main.js',
  './js/zustand.js',
  './js/ui.js',
  './js/kopf.js',
  './js/drache.js',
  './js/erkennung.js',
  './js/extras.js',
  './js/szenen/install.js',
  './js/szenen/siegel.js',
  './js/szenen/begruessung.js',
  './js/szenen/garn.js',
  './js/szenen/labyrinth.js',
  './js/szenen/foto.js',
  './js/szenen/flug.js',
  './js/szenen/finale.js',
  './js/szenen/nochmal.js',
  './fonts/fraunces-400-normal.woff2',
  './fonts/fraunces-400-italic.woff2',
  './fonts/fraunces-600-normal.woff2',
  './fonts/fraunces-600-italic.woff2',
  './fonts/dm-sans-400-normal.woff2',
  './fonts/dm-sans-500-normal.woff2',
  './fonts/dm-sans-700-normal.woff2',
  './fonts/great-vibes-400-normal.woff2',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/apple-touch-icon.png',
  './img/favicon-32.png',
  './vendor/leaflet/leaflet.js',
  './vendor/leaflet/leaflet.css',
];

// Daten, die sich ändern können, immer zuerst frisch holen
const NETZ_ZUERST = /\/(final|config)\.js$/;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((namen) => Promise.all(namen.filter((n) => n.startsWith('fadenflug-') && n !== VERSION).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

function mitZeitlimit(versprechen, ms) {
  return Promise.race([versprechen, new Promise((_, nein) => setTimeout(() => nein(new Error('Zeitlimit')), ms))]);
}

async function netzZuerst(req, ersatz) {
  const cache = await caches.open(VERSION);
  try {
    const antwort = await mitZeitlimit(fetch(req), 5000);
    if (antwort.ok) cache.put(req, antwort.clone());
    return antwort;
  } catch {
    return (await cache.match(req, { ignoreSearch: true })) || (ersatz && (await cache.match(ersatz))) || Response.error();
  }
}

async function cacheZuerst(req) {
  const cache = await caches.open(VERSION);
  const treffer = await cache.match(req, { ignoreSearch: true });
  if (treffer) return treffer;
  const antwort = await fetch(req);
  if (antwort.ok) cache.put(req, antwort.clone());
  return antwort;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // CDN, Modell, Kartenkacheln: nicht anfassen
  const istHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (istHTML) e.respondWith(netzZuerst(req, './index.html'));
  else if (NETZ_ZUERST.test(url.pathname)) e.respondWith(netzZuerst(req));
  else e.respondWith(cacheZuerst(req));
});
