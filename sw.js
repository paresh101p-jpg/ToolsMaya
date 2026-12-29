/*
 * Tools Maya Service Worker — offline-first PWA shell.
 *
 * Precaches the app shell (index.html, CSS, JS, manifest, icons) so the app
 * installs and loads without a network. Tool modules and the catalog are
 * cached at runtime (network-first) so each opened tool works offline too.
 * Unknown navigation requests fall back to index.html so ?tool=<slug> deep
 * links keep working when offline.
 */

const CACHE_NAME = 'toolsmaya-shell-v74';
const TOOLS_CACHE = 'toolsmaya-tools-v74';

// App shell: everything needed to show the directory + install prompt.
const SHELL_URLS = [
  './',
  './index.html',
  './styles.css?v=20261227d',
  './hyperspace.css?v=neon-v7f',
  './hyperspace.js?v=neon-v7f',
  './preview-effects.js?v=neon-v7f',
  './maya-magic-scroll.css?v=7',
  './maya-magic-scroll.js?v=7',
  './app.js?v=neon-v7f',
  './grammar-assistant.js?v=20261204g',
  './manifest.webmanifest',
  './favicon.svg',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  '/assets/analytics.js?v=20261227d',
];

// Strip query strings / origin for cache-key matching.
function normalize(url) {
  try {
    const u = new URL(url, location.origin);
    return u.pathname;
  } catch {
    return url;
  }
}

async function precacheShell() {
  const cache = await caches.open(CACHE_NAME);
  return cache.addAll(SHELL_URLS.map(url => new Request(url, { cache: 'reload' })));
}

async function cacheFirst(request, cacheName = CACHE_NAME) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch {
    return cached || new Response('Offline', { status: 503, statusText: 'Offline' });
  }
}

async function networkFirst(request, cacheName = TOOLS_CACHE) {
  try {
    const fresh = await fetch(request, { cache: 'no-cache' });
    if (fresh.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    throw new Error('offline');
  }
}

async function staleWhileRevalidate(request, cacheName = CACHE_NAME) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((fresh) => {
      if (fresh && fresh.ok) {
        cache.put(request, fresh.clone());
      }
      return fresh;
    })
    .catch(() => null);
  if (cached) return cached;
  const fresh = await networkPromise;
  if (fresh) return fresh;
  throw new Error('offline');
}

self.addEventListener('install', (e) => {
  e.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE_NAME && k !== TOOLS_CACHE).map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (!e.request.url.startsWith(location.origin)) return;

  const url = normalize(e.request.url);

  // Never serve stale cached files during local preview.
  if (self.location.hostname === '127.0.0.1' || self.location.hostname === 'localhost') {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }

  // UI/runtime shell assets: stale-while-revalidate for instant loads and low origin bandwidth.
  if (
    url === '/assets/analytics.js' ||
    url === '/assets/maya-jarvis.js' ||
    url === '/assets/stats-snapshot.json' ||
    /^\/(?:app|hyperspace|preview-effects|maya-magic-scroll)\.js$/.test(url) ||
    /^\/(?:styles|hyperspace|maya-magic-scroll)\.css$/.test(url)
  ) {
    e.respondWith(staleWhileRevalidate(e.request, CACHE_NAME));
    return;
  }

  // HTML navigations: try network, then cache, then shell fallback (SPA).
  if (e.request.mode === 'navigate' || url.endsWith('.html')) {
    e.respondWith(
      (async () => {
        try {
          return await networkFirst(e.request, CACHE_NAME);
        } catch {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
          throw new Error('offline');
        }
      })()
    );
    return;
  }

  // App shell: cache-first for non-navigation requests.
  if (SHELL_URLS.some((s) => normalize(new URL(s, location.origin).href) === url)) {
    e.respondWith(cacheFirst(e.request, CACHE_NAME));
    return;
  }

  // Static assets under /assets/: cache-first.
  if (url.startsWith('/assets/')) {
    e.respondWith(cacheFirst(e.request, TOOLS_CACHE));
    return;
  }

  // Tool modules: stale-while-revalidate so returning users load instantly.
  if (/^\/tools\/.+\.js$/.test(url)) {
    e.respondWith(staleWhileRevalidate(e.request, TOOLS_CACHE));
    return;
  }

  // Catalog JSON: stale-while-revalidate (respects Cloudflare CDN cache instead of no-store).
  if (url === '/tools_catalog.json' || url === '/tools_catalog_lite.json') {
    e.respondWith(staleWhileRevalidate(e.request, CACHE_NAME));
    return;
  }

  // HTML navigations: stale-while-revalidate with SPA shell fallback.
  if (e.request.mode === 'navigate' || url.endsWith('.html')) {
    e.respondWith(
      (async () => {
        try {
          return await staleWhileRevalidate(e.request, CACHE_NAME);
        } catch {
          const shell = await caches.match('./index.html');
          if (shell) return shell;
          throw new Error('offline');
        }
      })()
    );
    return;
  }
  // Everything else: cache-first.
  e.respondWith(cacheFirst(e.request, TOOLS_CACHE));
});
