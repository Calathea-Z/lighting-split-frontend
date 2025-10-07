import type { UpdateTotalsRequest } from '@/types/api';
import type { ReceiptDetail, ReceiptSummary } from '@/types/receipt';
import { getJson, patchJson } from './http-client';

/**
 * Receipts Service
 * Handles all receipt-related API operations
 */
export class ReceiptsService {
  /**
   * Get a single receipt with all its items
   */
  static getReceiptDetail(id: string): Promise<ReceiptDetail> {
    return getJson<ReceiptDetail>(`/api/receipts/${id}`);
  }

  /**
   * List receipts with optional filtering and pagination
   */
  static listReceipts(params: {
    ownerUserId?: string;
    skip?: number;
    take?: number;
  }): Promise<ReceiptSummary[]> {
    const q = new URLSearchParams();
    if (params.ownerUserId) q.set('ownerUserId', params.ownerUserId);
    if (params.skip != null) q.set('skip', String(params.skip));
    if (params.take != null) q.set('take', String(params.take));
    const qs = q.toString() ? `?${q.toString()}` : '';
    return getJson<ReceiptSummary[]>(`/api/receipts${qs}`);
  }

  /**
   * Update receipt totals (subtotal, tax, tip, total)
   */
  static updateTotals(id: string, totals: UpdateTotalsRequest): Promise<void> {
    return patchJson(`/api/receipts/${id}/totals`, totals);
  }
}
