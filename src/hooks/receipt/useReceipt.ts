'use client';

import { isTerminal } from '@/lib/receiptStatus';
import { ReceiptsService } from '@/lib/services';
import type { ReceiptDetail, ReceiptItem, ReceiptSummary } from '@/types/receipt';
import { useQuery } from '@tanstack/react-query';

type ApiReceiptDetail = ReceiptDetail | { summary: ReceiptSummary; items?: ReceiptItem[] };
export type ReceiptDetailNormalized = ReceiptSummary & { items: ReceiptItem[] };

const isWrapped = (x: ApiReceiptDetail): x is { summary: ReceiptSummary; items?: ReceiptItem[] } =>
  typeof (x as any)?.summary === 'object' && (x as any).summary !== null;

export function useReceipt(id?: string) {
  return useQuery<ReceiptDetailNormalized>({
    queryKey: ['receipt', id],
    enabled: !!id,
    placeholderData: (prev) => prev,
    retry: 1,
    // keep data fresh but not spammy
    staleTime: 30_000,
    // poll while parsing
    refetchInterval: (q) => {
      const d = q.state.data as ReceiptDetailNormalized | undefined;
      if (!d) return 1500;
      const hasItems = (d.items?.length ?? 0) > 0;
      return isTerminal(d.status) || hasItems ? false : 1500;
    },

    queryFn: async () => {
      const raw = (await ReceiptsService.getReceiptDetail(id!)) as ApiReceiptDetail;

      const items: ReceiptItem[] = (isWrapped(raw) ? raw.items : (raw as any).items) ?? [];
      const summary: ReceiptSummary = isWrapped(raw) ? raw.summary : (raw as any as ReceiptSummary);

      // normalize + sort
      return {
        ...(summary as Record<string, unknown>),
        items: [...items].sort((a, b) => a.position - b.position),
      } as ReceiptDetailNormalized;
    },
  });
}
