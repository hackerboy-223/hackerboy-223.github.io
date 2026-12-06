/* H@CKERBOY service worker — offline shell and static asset caching. */
const VERSION = 'hb-v7';

const CORE = [
  '/',
  '/index.html',
  '/projects.html',
  '/competences.html',
  '/certifications.html',
  '/about.html',
  '/contact.html',
  '/cv.html',
  '/lab.html',
  '/404.html',
  '/offline.html',
  '/manifest.webmanifest',
  '/styles/minimal.css?v=8',
  '/styles/portfolio-refresh.css?v=3',
  '/styles/site-unification.css?v=3',
  '/styles/portfolio-pages.css?v=3',
  '/styles/enhance.css?v=2',
  '/styles/styles.css?v=17',
  '/styles/experience.css?v=1',
  '/styles/immersive.css?v=5',
  '/styles/diamond-editorial.css?v=14',
  '/styles/brand-polish.css?v=1',
  '/js/preloader.js?v=2',
  '/js/minimal.js?v=4',
  '/js/enhance.js?v=1',
  '/js/site.js?v=16',
  '/js/experience.js?v=11',
  '/js/immersive.js?v=6',
  '/js/gsap-motion.js?v=2',
  '/images/background.jpeg',
  '/images/hack8080.png',
  '/images/drissa-diarra.webp',
  '/images/icon-192.png',
  '/images/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await Promise.all(CORE.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'reload' });
        if (response.ok) await cache.put(url, response.clone());
      } catch (_) {
        /* Keep installing even if a single asset is unavailable. */
      }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(request);
        const cache = await caches.open(VERSION);
        cache.put(request, fresh.clone());
        return fresh;
      } catch (_) {
        const cache = await caches.open(VERSION);
        return (await cache.match(request))
          || (await cache.match('/offline.html'))
          || (await cache.match('/index.html'))
          || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const cached = await cache.match(request);
    const network = fetch(request)
      .then((response) => {
        if (response.ok) cache.put(request, response.clone());
        return response;
      })
      .catch(() => null);
    return cached || (await network) || Response.error();
  })());
});
