/**
 * CraftEgon Corporate Services (CCS) - Offline-First Service Worker
 * Strictly excludes API/portal/admin routes from caching while providing
 * immutable hashed asset reuse and network-first navigation with /offline.html fallback.
 */
'use strict';

const CACHE_VERSION = 'ccs-v-dev-1';
const RUNTIME_IMG_CACHE = 'ccs-img-v1';
const PRECACHE_URLS = /*__PRECACHE_MANIFEST__*/[
  '/',
  '/index.html',
  '/offline.html',
  '/services.html',
  '/conversion/calculator.html',
  '/search/index.html',
  '/contact.html',
  '/site.webmanifest',
  '/assets/images/craftegon-symbol-icon.png',
  '/assets/fonts/inter-latin.woff2',
  '/assets/fonts/plus-jakarta-sans-latin.woff2',
  '/assets/fonts/jetbrains-mono-latin.woff2'
]/*__END_PRECACHE_MANIFEST__*/;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await Promise.allSettled(
      PRECACHE_URLS.map(async (url) => {
        try {
          const req = new Request(url, { cache: 'reload' });
          const res = await fetch(req);
          if (res && res.ok) await cache.put(url, res);
        } catch {
          // Best-effort per URL so single missing asset doesn't abort offline shell
        }
      })
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k !== CACHE_VERSION && k !== RUNTIME_IMG_CACHE)
        .map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

function isNavigationRequest(request, url) {
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  return accept.includes('text/html') && !url.pathname.startsWith('/assets/');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Never cache dynamic API, auth, portal, or admin endpoints
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/portal/') ||
    url.pathname.startsWith('/admin/') ||
    url.pathname.startsWith('/functions/')
  ) {
    return;
  }

  // Immutable content-hashed assets & local WOFF2 fonts: Cache-First
  if (url.pathname.startsWith('/assets/rev/') || url.pathname.startsWith('/assets/fonts/')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      const cached = await cache.match(request, { ignoreSearch: false });
      if (cached) return cached;
      const net = await fetch(request);
      if (net && net.ok) await cache.put(request, net.clone());
      return net;
    })());
    return;
  }

  // Images: Stale-While-Revalidate (bounded runtime cache)
  if (url.pathname.startsWith('/assets/images/') || url.pathname === '/favicon.ico' || url.pathname === '/apple-touch-icon.png') {
    event.respondWith((async () => {
      const cache = await caches.open(RUNTIME_IMG_CACHE);
      const cached = await cache.match(request);
      const netPromise = fetch(request).then(async (net) => {
        if (net && net.ok) {
          await cache.put(request, net.clone());
          const allKeys = await cache.keys();
          if (allKeys.length > 60) {
            await cache.delete(allKeys[0]);
          }
        }
        return net;
      }).catch(() => null);
      return cached || (await netPromise) || new Response('', { status: 404 });
    })());
    return;
  }

  // HTML Document Navigations: Network-First (2.5s timeout) -> Cached Page -> /offline.html
  if (isNavigationRequest(request, url)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      const controller = new AbortController();
      const tid = setTimeout(() => controller.abort(), 2500);
      try {
        const net = await fetch(request, { signal: controller.signal });
        clearTimeout(tid);
        if (net && net.ok && !net.redirected) {
          await cache.put(url.pathname, net.clone());
        }
        return net;
      } catch {
        clearTimeout(tid);
        const exact = (await cache.match(url.pathname)) ||
          (await cache.match(url.pathname + '.html')) ||
          (await cache.match(url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname + '/index.html')) ||
          (url.pathname === '/services/' ? await cache.match('/services.html') : null);
        if (exact) return exact;
        if (url.pathname === '/' || url.pathname === '') {
          const home = (await cache.match('/')) || (await cache.match('/index.html'));
          if (home) return home;
        }
        const offlineFallback = await cache.match('/offline.html');
        if (offlineFallback) return offlineFallback;
        return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }

  // Fallback for other GET assets (e.g. site.webmanifest, unhashed dev CSS/JS)
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_VERSION);
    try {
      const net = await fetch(request);
      if (net && net.ok) await cache.put(url.pathname, net.clone());
      return net;
    } catch {
      const cached = await cache.match(url.pathname);
      return cached || new Response('', { status: 504 });
    }
  })());
});
