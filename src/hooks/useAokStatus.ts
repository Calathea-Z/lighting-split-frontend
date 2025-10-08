import { AokService } from '@/lib/services';
import type { AokStatus } from '@/types/aok';
import { useQuery } from '@tanstack/react-query';

/**
 * Hook to fetch and monitor AOK status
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
 * Hook for AOK health check
 */
export function useAokHealth() {
  return useQuery({
    queryKey: ['aok', 'health'],
    queryFn: () => AokService.getHealth(),
    refetchInterval: 30000, // Check every 30 seconds
  });
}
