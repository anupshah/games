// worker.js - Service Worker for Mini Games PWA
// Caches all static assets for offline use and updates cache on new deploy

const CACHE_NAME = 'mini-games-v45';

// Dynamically determine base path from service worker location to support
// localhost vs GitHub Pages deployment without hardcoding paths
const getBasePath = () => {
  const pathname = self.location.pathname;
  return pathname.substring(0, pathname.lastIndexOf('/') + 1);
};

const basePath = getBasePath();

const ASSETS = [
  basePath,
  basePath + 'index.html',
  basePath + 'block-drop.html',
  basePath + 'maths-quest.html',
  basePath + 'bunny-hop.html',
  basePath + 'meadow-hop.html',
  basePath + 'meadow-hop/style.css',
  basePath + 'meadow-hop/main.js',
  basePath + 'meadow-hop/controls.js',
  basePath + 'meadow-hop/course.js',
  basePath + 'meadow-hop/tree.js',
  basePath + 'meadow-hop/slide.js',
  basePath + 'meadow-hop/crossing.js',
  basePath + 'meadow-hop/deer-motion.js',
  basePath + 'meadow-hop/hud.js',
  basePath + 'meadow-hop/session.js',
  basePath + 'meadow-hop/state.js',
  basePath + 'meadow-hop/gold.js',
  basePath + 'meadow-hop/audio.js',
  basePath + 'meadow-hop/music.js',
  basePath + 'meadow-hop/entities.js',
  basePath + 'meadow-hop/landscape.js',
  basePath + 'meadow-hop/meadow-models.js',
  basePath + 'meadow-hop/menu.js',
  basePath + 'meadow-hop/particles.js',
  basePath + 'meadow-hop/rabbit-motion.js',
  basePath + 'manifest.webmanifest',
  basePath + 'worker.js',
  basePath + 'icon.svg',
  basePath + 'screenshots/block-drop/block-drop-light-desktop.webp',
  basePath + 'screenshots/block-drop/block-drop-dark-desktop.webp',
  basePath + 'screenshots/block-drop/block-drop-light-mobile.webp',
  basePath + 'screenshots/block-drop/block-drop-dark-mobile.webp',
  basePath + 'screenshots/maths-quest/maths-quest-desktop.webp',
  basePath + 'screenshots/bunny-hop/bunny-hop.webp',
  basePath + 'screenshots/meadow-hop/meadow-hop.webp',
];

// Keep this module graph in sync with the import map in meadow-hop.html.
const THREE_MODULES = [
  'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js',
  'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.core.js',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // A new cache must use the deployed files even when the old ones are still fresh in the HTTP cache.
      await cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })));
      try {
        await cache.addAll(THREE_MODULES.map(url => new Request(url, { mode: 'cors' })));
      } catch (error) {
        console.warn('Meadow Hop modules could not be cached during installation', error);
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(async cached => {
      if (cached) return cached;

      if (THREE_MODULES.includes(event.request.url) && event.request.mode === 'cors') {
        const response = await fetch(event.request);
        if (response.ok) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(event.request, response.clone());
          } catch (error) {
            console.warn('Meadow Hop module could not be cached', error);
          }
        }
        return response;
      }

      // For navigation requests (HTML pages), try the URL with index.html appended
      // This handles cases like /games/ resolving to /games/index.html
      if (event.request.mode === 'navigate') {
        const url = new URL(event.request.url);
        if (url.pathname.endsWith('/')) {
          const indexMatch = await caches.match(url.pathname + 'index.html');
          if (indexMatch) return indexMatch;
        }
      }

      return fetch(event.request).catch(() => {
        // If offline and we have no cache match, serve index.html as a fallback
        // for navigation requests so the app shell loads instead of a browser error
        if (event.request.mode === 'navigate') {
          return caches.match(basePath + 'index.html');
        }
      });
    })
  );
});
