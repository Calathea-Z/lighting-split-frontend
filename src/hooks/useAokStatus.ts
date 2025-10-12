import { AokService } from '@/lib/services';
import type { AokStatus } from '@/types/aok';
import { useQuery } from '@tanstack/react-query';

/**
 * useAokStatus Hook - Fetches and monitors AOK authentication status
 * Provides real-time authentication state with configurable polling
 * Automatically detects token rotation and authentication changes
 */
export function useAokStatus(options?: { refetchInterval?: number }) {
  return useQuery<AokStatus>({
    queryKey: ['aok', 'status'],
    queryFn: () => AokService.getStatus(),
    // Refetch periodically to detect token rotation
    refetchInterval: options?.refetchInterval ?? 60000, // Default: every 60 seconds
    staleTime: 30000, // Consider data stale after 30 seconds
  });
}

/**
 * useAokHealth Hook - Monitors AOK service health status
 * Provides service availability monitoring with regular health checks
 * Used for detecting service outages and connectivity issues
 */
export function useAokHealth() {
  return useQuery({
    queryKey: ['aok', 'health'],
    queryFn: () => AokService.getHealth(),
    refetchInterval: 30000, // Check every 30 seconds
  });
}
