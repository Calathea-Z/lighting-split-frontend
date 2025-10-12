'use client';

import { ReceiptsService } from '@/lib/services';
import { isTerminalReceiptStatus } from '@/lib/utils/receipt';
import type {
  ApiReceiptDetail,
  ReceiptDetailNormalized,
  ReceiptItem,
  ReceiptSummary,
} from '@/types/receipt';
import { useQuery } from '@tanstack/react-query';

// Type guard to check if API response is wrapped format
const isWrapped = (x: ApiReceiptDetail): x is { summary: ReceiptSummary; items?: ReceiptItem[] } =>
  typeof (x as any)?.summary === 'object' && (x as any).summary !== null;

/**
 * useReceipt Hook - Fetches and manages receipt data with smart polling
 * Automatically polls while receipt is being parsed, stops when complete
 * Handles both wrapped and unwrapped API response formats
 */
export function useReceipt(id?: string) {
  return useQuery<ReceiptDetailNormalized>({
    queryKey: ['receipt', id],
    enabled: !!id,
    placeholderData: (prev) => prev, // Keep previous data while refetching
    retry: 1,
    // Keep data fresh but not overly aggressive
    staleTime: 30_000,
    // Smart polling: poll while parsing, stop when terminal or has items
    refetchInterval: (q) => {
      const d = q.state.data as ReceiptDetailNormalized | undefined;
      if (!d) return 1500; // Poll every 1.5s if no data yet
      const hasItems = (d.items?.length ?? 0) > 0;
      return isTerminalReceiptStatus(d.status) || hasItems ? false : 1500; // Stop polling when done
    },

    queryFn: async () => {
      // Fetch receipt data from API
      const raw = (await ReceiptsService.getReceiptDetail(id!)) as ApiReceiptDetail;

      // Extract items and summary based on response format
      const items: ReceiptItem[] = (isWrapped(raw) ? raw.items : (raw as any).items) ?? [];
      const summary: ReceiptSummary = isWrapped(raw) ? raw.summary : (raw as any as ReceiptSummary);

      // Normalize data and sort items by position
      return {
        ...(summary as Record<string, unknown>),
        items: [...items].sort((a, b) => a.position - b.position),
      } as ReceiptDetailNormalized;
    },
  });
}
