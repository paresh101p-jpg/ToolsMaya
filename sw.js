/*
 * Tools Maya Service Worker — offline-first PWA shell.
 *
 * Precaches the app shell (index.html, CSS, JS, manifest, icons) so the app
 * installs and loads without a network. Tool modules and the catalog are
 * cached at runtime with expiry so each opened tool works offline too.
 * Unknown navigation requests fall back to index.html so ?tool=<slug> deep
 * links keep working when offline.
 */

const CACHE_NAME = 'toolsmaya-shell-v73';
const TOOLS_CACHE = 'toolsmaya-tools-v73';

// App shell: everything needed to show the directory + install prompt.
const SHELL_URLS = [
  './index.html',
  './styles.css?v=20261227d',
  './hyperspace.css?v=desktop-actions-v1',
  './hyperspace.js?v=desktop-actions-v1',
  './maya-magic-scroll.css?v=7',
  './maya-magic-scroll.js?v=7',
  './app.js?v=neon-v7f',
  './grammar-assistant.js?v=20261204g',
  './manifest.webmanifest',
  './favicon.svg',
  './apple-touch-icon.png',
  './icon-192.png',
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
  return cache.addAll(SHELL_URLS.map(url => new Request(url)));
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

// Avoid a network revalidation on every visit. Use stale data only on failure.
const inFlight = new Map();
async function timedCache(request, name, ttl) {
  const cache = await caches.open(name);
  const cached = await cache.match(request);
  const age = Date.now() - Date.parse(cached?.headers.get('date') || '');
  if (cached && age >= 0 && age < ttl && request.cache !== 'reload') return cached;
  const key = request.url;
  if (!inFlight.has(key)) {
    const update = fetch(request).then(async response => {
      if (!response.ok) return response.status >= 500 && cached ? cached : response;
      try { await cache.put(request, response.clone()); } catch {}
      return response;
    }).catch(error => {
      if (cached) return cached;
      throw error;
    }).finally(() => inFlight.delete(key));
    inFlight.set(key, update);
  }
  return (await inFlight.get(key)).clone();
}

self.addEventListener('install', (e) => {
  e.waitUntil(precacheShell().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => /^toolsmaya-(shell|tools)-/.test(k) && k !== CACHE_NAME && k !== TOOLS_CACHE).map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (new URL(e.request.url).origin !== location.origin) return;

  const url = normalize(e.request.url);

  // Never cache admin documents, authorization scripts, or Firebase config.
  // Old emailed links also bypass the shell cache and cannot approve offline.
  if (url.startsWith('/admin') || /^\/paresh101p(?:[./]|$)/i.test(url) || url.startsWith('/assets/js/admin-') ||
      url === '/__/firebase/init.json' ||
      new URL(e.request.url).searchParams.has('approve_sug')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
    return;
  }

  // Never serve stale cached files during local preview.
  if (self.location.hostname === '127.0.0.1' || self.location.hostname === 'localhost') {
    e.respondWith(fetch(e.request, { cache: 'no-store' }));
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

  const hour = 3600000;
  const version = new URL(e.request.url).searchParams.get('v');
  if (['/assets/stats-snapshot.json', '/assets/reviews-snapshot.json', '/assets/suggestions-status.json', '/assets/festival-nav.json'].includes(url)) {
    e.respondWith(timedCache(e.request, CACHE_NAME, hour));
    return;
  }
  if (url === '/tools_catalog.json' || url === '/tools_catalog_lite.json' ||
      url.startsWith('/assets/tool-features/')) {
    e.respondWith(timedCache(e.request, CACHE_NAME, 4 * hour));
    return;
  }
  if (/\.(?:css|js)$/i.test(url)) {
    // Content-derived URLs change when the deployed runtime changes.
    const ttl = /^[0-9a-f]{24}$/.test(version || '') ? 7 * 24 * hour : 4 * hour;
    e.respondWith(timedCache(e.request, url.startsWith('/tools/') ? TOOLS_CACHE : CACHE_NAME, ttl));
    return;
  }
  if (/\.(?:woff2?|ttf|otf|png|webp|avif|jpe?g|svg|ico|gif)$/i.test(url)) {
    e.respondWith(timedCache(e.request, TOOLS_CACHE, 7 * 24 * hour));
    return;
  }
  if (SHELL_URLS.some((s) => normalize(new URL(s, location.origin).href) === url)) {
    e.respondWith(cacheFirst(e.request, CACHE_NAME));
    return;
  }
  // Never retain unrelated API, status or administrative responses indefinitely.
  if (url.startsWith('/assets/') && !url.endsWith('.json')) {
    e.respondWith(cacheFirst(e.request, TOOLS_CACHE));
  }
});
