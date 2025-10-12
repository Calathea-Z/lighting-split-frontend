import { useQuery } from '@tanstack/react-query';

export function useReceiptItems(id: string, enabled = true) {
  return useQuery({
    enabled,
    queryKey: ['receipt-items', id],
    queryFn: async () => {
      const res = await fetch(`/api/receipts/${id}/items`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to load items');
      return res.json() as Promise<
        Array<{
          id: string;
          position: number;
          label: string;
          qty: number;
          unitPrice: number;
          discount?: number | null;
          tax?: number | null;
          lineSubtotal: number;
          lineTotal: number;
          isSystemGenerated: boolean;
          version: number;
        }>
      >;
    },
  });
}
