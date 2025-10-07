'use client';

import { ReceiptsService } from '@/lib/services';
import type { ReceiptDetail, ReceiptItem, ReceiptSummary } from '@/types/receipt';
import { useQuery } from '@tanstack/react-query';

type ApiReceiptDetail = ReceiptDetail | { summary: ReceiptSummary; items?: ReceiptItem[] };
export type ReceiptDetailNormalized = ReceiptSummary & { items: ReceiptItem[] };

function isWrapped(x: ApiReceiptDetail): x is { summary: ReceiptSummary; items?: ReceiptItem[] } {
  return typeof (x as any)?.summary === 'object' && (x as any).summary !== null;
}

export function useReceipt(id?: string) {
  return useQuery<ReceiptDetailNormalized>({
    queryKey: ['receipt', id],
    enabled: !!id,
    staleTime: 30_000,
    retry: 1,
    placeholderData: (prev) => prev,
    queryFn: async () => {
      const raw = (await ReceiptsService.getReceiptDetail(id!)) as ApiReceiptDetail;

      const items: ReceiptItem[] = (isWrapped(raw) ? raw.items : (raw as any).items) ?? [];
      const summary: ReceiptSummary = isWrapped(raw)
        ? raw.summary
        : (raw as unknown as ReceiptSummary);

      // cast to object to satisfy spread on unions
      return { ...(summary as Record<string, unknown>), items } as ReceiptDetailNormalized;
    },
    select: (d) => ({
      ...d,
      items: [...d.items].sort((a, b) => a.position - b.position),
    }),
  });
}
