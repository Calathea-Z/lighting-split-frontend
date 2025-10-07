const minutes = (n) => n * 60;

const runtimeCaching = [
  {
    urlPattern: ({ request }) =>
      request.destination === 'script' || request.destination === 'style',
    handler: 'StaleWhileRevalidate',
    options: { cacheName: 'static-assets', expiration: { maxEntries: 60, maxAgeSeconds: minutes(60) } },
  },
  {
    urlPattern: ({ request }) => request.destination === 'image',
    handler: 'StaleWhileRevalidate',
    options: { cacheName: 'images', expiration: { maxEntries: 200, maxAgeSeconds: minutes(60 * 24) } },
  },
  {
    urlPattern: ({ url, request }) =>
      request.method === 'GET' && url.pathname.startsWith('/api/'),
    handler: 'NetworkFirst',
    options: {
      cacheName: 'api-get',
      networkTimeoutSeconds: 3,
      expiration: { maxEntries: 100, maxAgeSeconds: minutes(10) },
    },
  },
  {
    urlPattern: ({ request }) => request.mode === 'navigate',
    handler: 'NetworkFirst',
    options: {
      cacheName: 'pages',
      networkTimeoutSeconds: 3,
      expiration: { maxEntries: 50, maxAgeSeconds: minutes(60) },
    },
  },
];

export default runtimeCaching;
