import type { ReceiptItemDetail } from '@/types/receipt';
import { useQuery } from '@tanstack/react-query';

/**
 * useReceiptItems Hook - Fetches receipt items for a specific receipt
 * Provides detailed item information including pricing and metadata
 * Can be conditionally enabled/disabled
 */
export function useReceiptItems(id: string, enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['receipt-items', id],
    queryFn: async () => {
      // Fetch items from receipt-specific endpoint
      const res = await fetch(`/api/receipts/${id}/items`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load items');

      // Return typed array of receipt items with full details
      return res.json() as Promise<ReceiptItemDetail[]>;
    },
  });
}
