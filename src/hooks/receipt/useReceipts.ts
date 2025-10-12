'use client';

import { ReceiptsService } from '@/lib/services';
import type { ReceiptSummary } from '@/types/receipt';
import { useQuery } from '@tanstack/react-query';

/**
 * useReceipts Hook - Fetches list of receipts for a specific user
 * Provides paginated receipt summaries with caching
 * Only executes when a valid ownerUserId is provided
 */
export function useReceipts(ownerUserId?: string) {
  return useQuery<ReceiptSummary[]>({
    queryKey: ['receipts', ownerUserId],
    queryFn: () =>
      ReceiptsService.listReceipts({
        ownerUserId: ownerUserId!,
        skip: 0,
        take: 50, // Fetch first 50 receipts
      }),
    staleTime: 30_000, // Consider data fresh for 30 seconds
    retry: 1,
    enabled: !!ownerUserId, // Only run query when we have a valid ownerUserId
  });
}
