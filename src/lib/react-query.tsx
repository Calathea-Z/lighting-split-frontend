'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ReactNode, useState } from 'react';

/**
 * React Query Provider - Global State Management Configuration
 *
 * Provides React Query client configuration for the entire application.
 * Handles caching, background updates, and data synchronization with
 * optimized settings for receipt processing and split management.
 */
export function ReactQueryProvider({ children }: { children: ReactNode }) {
  // Create QueryClient with optimized configuration
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1, // Retry failed requests once before giving up
            refetchOnWindowFocus: false, // Disable automatic refetch on window focus
            staleTime: 30_000, // Consider data fresh for 30 seconds
            gcTime: 5 * 60_000, // Keep unused data in cache for 5 minutes
          },
          mutations: {
            retry: 0, // Don't retry mutations (user actions should be explicit)
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={client}>
      {children}
      {/* Development-only query devtools for debugging */}
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
