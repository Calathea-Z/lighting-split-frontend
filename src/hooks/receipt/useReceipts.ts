'use client';

import { ReceiptsService } from '@/lib/services';
import type { ReceiptSummary } from '@/types/receipt';
import { useQuery } from '@tanstack/react-query';

export function useReceipts(ownerUserId = 'demo') {
  return useQuery<ReceiptSummary[]>({
    queryKey: ['receipts', ownerUserId],
    queryFn: () => ReceiptsService.listReceipts({ ownerUserId, skip: 0, take: 50 }),
    staleTime: 30_000,
    retry: 1,
  });
}
