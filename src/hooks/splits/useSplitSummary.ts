import { SplitsService } from '@/lib/services';
import type { SplitSummary } from '@/types/api';
import { useQuery } from '@tanstack/react-query';

/**
 * useSplitSummary Hook - Fetches split summary metadata
 * Provides split metadata including finalization status and share code existence
 */
export function useSplitSummary(id?: string) {
  return useQuery<SplitSummary>({
    enabled: !!id,
    queryKey: ['split-summary', id],
    queryFn: async () => {
      if (!id) throw new Error('Split ID is required');
      // Fetch all splits and find the one with matching ID
      const splits = await SplitsService.listSplits();
      const split = splits.find((s) => s.id === id);
      if (!split) throw new Error('Split not found');
      return split;
    },
    staleTime: 30_000, // Consider data fresh for 30 seconds
  });
}
