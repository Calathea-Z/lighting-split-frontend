const nextConfig = {
  experimental: {
    optimizePackageImports: ['@tanstack/react-query'],
  },
  async rewrites() {
    // Development proxy for same-origin cookies
    // In production, should use a custom domain setup:
    // - Frontend: app.yourdomain.com
    // - Backend: api.yourdomain.com
    // This keeps cookies valid across the same base domain

    const isDev = process.env.NODE_ENV === 'development';

    if (isDev) {
      return [
        // Proxy all backend API calls to Kestrel (DEV only)
        // This makes cookies work seamlessly in development
        { source: '/api/:path*', destination: 'http://localhost:5104/api/:path*' },
        // Note: Share pages (/s/*) are handled by Next.js routing, not proxied
        // The useShareSplit hook will make API calls to the backend as needed
      ];
    }

    // In production, no rewrites needed if using custom domains
    // The frontend will make direct requests to NEXT_PUBLIC_API_BASE_URL
    return [];
  },
};

export default nextConfig;
