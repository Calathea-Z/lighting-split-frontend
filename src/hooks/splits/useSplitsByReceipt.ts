import { SplitsService } from '@/lib/services';
import type { SplitSummary } from '@/types/api';
import { useQuery } from '@tanstack/react-query';

/**
 * useSplitsByReceipt Hook - Fetches splits associated with a specific receipt
 * Used to show active splits on receipt pages
 */
export function useSplitsByReceipt(receiptId?: string) {
  return useQuery<SplitSummary[]>({
    queryKey: ['splits', 'by-receipt', receiptId],
    enabled: !!receiptId,
    queryFn: () => {
      if (!receiptId) throw new Error('receiptId is required');
      return SplitsService.getByReceipt(receiptId);
    },
  });
}
