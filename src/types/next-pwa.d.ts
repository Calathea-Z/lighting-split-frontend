// src/types/next-pwa.d.ts
declare module 'next-pwa' {
    import type { NextConfig } from 'next';
    import type { RuntimeCaching } from 'workbox-build';
  
    type NextPwaOptions = {
      dest?: string;
      disable?: boolean;
      register?: boolean;
      skipWaiting?: boolean;
      runtimeCaching?: RuntimeCaching[];
      workboxOptions?: Record<string, unknown>;
      buildExcludes?: string[];
    };
  
    export default function withPWA(options?: NextPwaOptions): (nextConfig?: NextConfig) => NextConfig;
  }
  