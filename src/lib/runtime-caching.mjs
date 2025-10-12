/**
 * Runtime Caching Configuration for Service Worker
 * 
 * Defines caching strategies for different types of resources to optimize
 * performance and offline functionality. Used by Workbox for PWA caching.
 */

// Helper function to convert minutes to seconds
const minutes = (n) => n * 60;

/**
 * Runtime Caching Rules
 * 
 * Defines how different types of requests should be cached and served.
 * Each rule specifies a URL pattern, caching strategy, and cache options.
 */
const runtimeCaching = [
  /**
   * Static Assets Cache (CSS, JS files)
   * Uses StaleWhileRevalidate: serves cached version immediately, updates in background
   * Good for assets that change infrequently but need to be fresh
   */
  {
    urlPattern: ({ request }) =>
      request.destination === 'script' || request.destination === 'style',
    handler: 'StaleWhileRevalidate',
    options: { 
      cacheName: 'static-assets', 
      expiration: { 
        maxEntries: 60, // Keep up to 60 files in cache
        maxAgeSeconds: minutes(60) // Cache for 1 hour
      } 
    },
  },

  /**
   * Images Cache
   * Uses StaleWhileRevalidate: serves cached images immediately, updates in background
   * Images are cached longer since they change less frequently
   */
  {
    urlPattern: ({ request }) => request.destination === 'image',
    handler: 'StaleWhileRevalidate',
    options: { 
      cacheName: 'images', 
      expiration: { 
        maxEntries: 200, // Keep up to 200 images in cache
        maxAgeSeconds: minutes(60 * 24) // Cache for 24 hours
      } 
    },
  },

  /**
   * API GET Requests Cache
   * Uses NetworkFirst: tries network first, falls back to cache if network fails
   * Good for API data that needs to be fresh but should work offline
   */
  {
    urlPattern: ({ url, request }) =>
      request.method === 'GET' && url.pathname.startsWith('/api/'),
    handler: 'NetworkFirst',
    options: {
      cacheName: 'api-get',
      networkTimeoutSeconds: 3, // Wait 3 seconds for network response
      expiration: { 
        maxEntries: 100, // Keep up to 100 API responses in cache
        maxAgeSeconds: minutes(10) // Cache for 10 minutes
      },
    },
  },

  /**
   * Page Navigation Cache
   * Uses NetworkFirst: tries network first, falls back to cache if network fails
   * Ensures pages load quickly and work offline
   */
  {
    urlPattern: ({ request }) => request.mode === 'navigate',
    handler: 'NetworkFirst',
    options: {
      cacheName: 'pages',
      networkTimeoutSeconds: 3, // Wait 3 seconds for network response
      expiration: { 
        maxEntries: 50, // Keep up to 50 pages in cache
        maxAgeSeconds: minutes(60) // Cache for 1 hour
      },
    },
  },
];

export default runtimeCaching;
