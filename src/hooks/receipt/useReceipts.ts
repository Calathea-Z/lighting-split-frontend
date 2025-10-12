'use client';

import { ReceiptsService } from '@/lib/services';
import type { ReceiptSummary } from '@/types/receipt';
import { useQuery } from '@tanstack/react-query';

export function useReceipts(ownerUserId?: string) {
  return useQuery<ReceiptSummary[]>({
    queryKey: ['receipts', ownerUserId],
    queryFn: () =>
      ReceiptsService.listReceipts({
        ownerUserId: ownerUserId!,
        skip: 0,
        take: 50,
      }),
    staleTime: 30_000,
    retry: 1,
    enabled: !!ownerUserId, // Only run query when we have a valid ownerUserId
  });
}
