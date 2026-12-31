/**
 * CASAVERA Service Worker
 * Provides offline caching for the PWA with multiple caching strategies
 *
 * Strategies:
 * - Cache First: Static assets (JS, CSS, fonts, images) - long-term caching
 * - Stale While Revalidate: API responses, dynamic content - freshness with offline fallback
 * - Network First: HTML pages, user-specific content - always fresh when online
 * - Network Only: Supabase API calls, mutations - never cache
 */

const CACHE_VERSION = 'v2';
const CACHE_NAMES = {
  static: `casavera-static-${CACHE_VERSION}`,
  dynamic: `casavera-dynamic-${CACHE_VERSION}`,
  images: `casavera-images-${CACHE_VERSION}`,
  fonts: `casavera-fonts-${CACHE_VERSION}`,
};

// Static assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
];

// Cache duration limits (in milliseconds)
const CACHE_DURATION = {
  static: 30 * 24 * 60 * 60 * 1000, // 30 days
  dynamic: 24 * 60 * 60 * 1000,     // 1 day
  images: 30 * 24 * 60 * 60 * 1000, // 30 days
  fonts: 365 * 24 * 60 * 60 * 1000, // 1 year
};

// Maximum cache entries per cache
const MAX_ENTRIES = {
  static: 50,
  dynamic: 100,
  images: 200,
  fonts: 20,
};

// Install: Cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAMES.static).then((cache) => {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate: Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((name) => !Object.values(CACHE_NAMES).includes(name))
          .map((name) => caches.delete(name))
      );
    })
  );
  self.clients.claim();
});

// Helper: Check if response is cacheable
function isCacheableResponse(response: Response): boolean {
  return response.ok && (response.status === 200 || response.status === 0); // 0 for opaque responses
}

// Helper: Clean old cache entries
async function cleanCache(cacheName: string, maxEntries: number, maxAge: number) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const now = Date.now();

  // Sort by date (oldest first) using cache metadata
  const entries = await Promise.all(
    keys.map(async (key) => {
      const response = await cache.match(key);
      const dateHeader = response?.headers.get('sw-cache-date');
      const timestamp = dateHeader ? parseInt(dateHeader, 10) : now;
      return { key, timestamp };
    })
  );

  // Remove expired entries
  for (const entry of entries) {
    if (now - entry.timestamp > maxAge) {
      await cache.delete(entry.key);
    }
  }

  // Remove oldest entries if over limit
  const remainingKeys = (await cache.keys()).sort((a, b) => {
    // We can't easily sort by date without storing it, so just remove oldest by insertion order
    return 0;
  });

  if (remainingKeys.length > maxEntries) {
    const toDelete = remainingKeys.slice(0, remainingKeys.length - maxEntries);
    await Promise.all(toDelete.map((key) => cache.delete(key)));
  }
}

// Helper: Store response with timestamp
async function putWithTimestamp(cacheName: string, request: Request, response: Response) {
  const cache = await caches.open(cacheName);
  const clonedResponse = response.clone();
  // Add timestamp header for cache expiration
  const headers = new Headers(clonedResponse.headers);
  headers.set('sw-cache-date', Date.now().toString());
  const newResponse = new Response(clonedResponse.body, {
    status: clonedResponse.status,
    statusText: clonedResponse.statusText,
    headers,
  });
  await cache.put(request, newResponse);
  await cleanCache(cacheName, MAX_ENTRIES[cacheName as keyof typeof MAX_ENTRIES] || 100, CACHE_DURATION[cacheName as keyof typeof CACHE_DURATION] || 86400000);
}

// Determine cache strategy based on request
function getCacheStrategy(request: Request): { cacheName: string; strategy: 'cache-first' | 'stale-while-revalidate' | 'network-first' | 'network-only' } {
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return { cacheName: '', strategy: 'network-only' };
  }

  // Skip Supabase API calls - always go to network
  if (url.hostname.includes('supabase.co') || url.pathname.includes('/api/') || url.pathname.includes('/functions/')) {
    return { cacheName: '', strategy: 'network-only' };
  }

  // Fonts - Cache First with long expiration
  if (url.pathname.match(/\.(woff2?|ttf|eot)$/) || url.hostname.includes('fonts.gstatic.com')) {
    return { cacheName: CACHE_NAMES.fonts, strategy: 'cache-first' };
  }

  // Images - Cache First
  if (url.pathname.match(/\.(png|jpg|jpeg|webp|svg|ico|avif)$/)) {
    return { cacheName: CACHE_NAMES.images, strategy: 'cache-first' };
  }

  // Static assets (JS, CSS, JSON) - Cache First
  if (url.pathname.match(/\.(js|css|json)$/) || STATIC_ASSETS.includes(url.pathname)) {
    return { cacheName: CACHE_NAMES.static, strategy: 'cache-first' };
  }

  // HTML pages - Network First (always fresh when online)
  if (request.headers.get('accept')?.includes('text/html') || url.pathname === '/' || url.pathname.endsWith('.html')) {
    return { cacheName: CACHE_NAMES.dynamic, strategy: 'network-first' };
  }

  // Dynamic content (API responses, etc.) - Stale While Revalidate
  return { cacheName: CACHE_NAMES.dynamic, strategy: 'stale-while-revalidate' };
}

// Main fetch handler
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const { cacheName, strategy } = getCacheStrategy(request);

  // Network only - bypass cache entirely
  if (strategy === 'network-only') {
    event.respondWith(
      fetch(request).catch(() => {
        return new Response(JSON.stringify({ error: 'Offline' }), {
          status: 503,
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
    return;
  }

  // Cache First: Return cached, update in background
  if (strategy === 'cache-first') {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) {
          // Update in background
          event.waitUntil(
            fetch(request).then((networkResponse) => {
              if (isCacheableResponse(networkResponse)) {
                putWithTimestamp(cacheName, request, networkResponse);
              }
            }).catch(() => {})
          );
          return cachedResponse;
        }

        // Not in cache, fetch from network
        return fetch(request).then((networkResponse) => {
          if (isCacheableResponse(networkResponse)) {
            putWithTimestamp(cacheName, request, networkResponse);
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Stale While Revalidate: Return cached immediately, fetch fresh in background
  if (strategy === 'stale-while-revalidate') {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        const fetchPromise = fetch(request).then((networkResponse) => {
          if (isCacheableResponse(networkResponse)) {
            putWithTimestamp(cacheName, request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => cachedResponse);

        return cachedResponse || fetchPromise;
      })
    );
    return;
  }

  // Network First: Try network, fallback to cache
  if (strategy === 'network-first') {
    event.respondWith(
      fetch(request)
        .then((networkResponse) => {
          if (isCacheableResponse(networkResponse)) {
            putWithTimestamp(cacheName, request, networkResponse.clone());
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(request).then((cachedResponse) => {
            if (cachedResponse) return cachedResponse;
            // Fallback to index.html for SPA routing
            return caches.match('/index.html');
          });
        })
    );
    return;
  }

  // Default: Network First
  event.respondWith(
    fetch(request)
      .then((networkResponse) => {
        if (isCacheableResponse(networkResponse)) {
          putWithTimestamp(CACHE_NAMES.dynamic, request, networkResponse.clone());
        }
        return networkResponse;
      })
      .catch(() => caches.match(request))
  );
});

// Handle messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }

  // Allow manual cache clearing
  if (event.data === 'clearCache') {
    event.waitUntil(
      caches.keys().then((cacheNames) => {
        return Promise.all(cacheNames.map((name) => caches.delete(name)));
      })
    );
  }
});

// Background sync for offline actions (if needed in future)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-cart') {
    event.waitUntil(
      // Sync cart to server when online
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'SYNC_CART' });
        });
      })
    );
  }
});