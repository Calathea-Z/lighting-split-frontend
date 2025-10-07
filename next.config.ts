const nextConfig = {
  experimental: {
    optimizePackageImports: ['@tanstack/react-query'],
  },
  async rewrites() {
    return [
      // proxy all backend API calls to Kestrel (DEV only)
      { source: '/api/:path*', destination: 'http://localhost:5104/api/:path*' },
    ];
  },
};

export default nextConfig;
