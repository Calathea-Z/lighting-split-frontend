// src/hooks/share/useShareSplit.ts
import { SharesService } from '@/lib/services';
import type { ShareSplit } from '@/types/share';
import { useQuery } from '@tanstack/react-query';

/**
 * useShareSplit Hook - Fetches shared split data by share code
 * Provides access to split details for participants via share links
 * Only executes when a valid share code is provided
 */
export function useShareSplit(code?: string) {
  return useQuery<ShareSplit>({
    queryKey: ['share', code],
    enabled: !!code,
    queryFn: () => {
      if (!code) throw new Error('code is required');
      return SharesService.getShareSplit(code);
    },
  });
}
