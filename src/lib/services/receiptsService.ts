import type { UpdateTotalsRequest } from '@/types/api';
import type { ReceiptDetail, ReceiptSummary } from '@/types/receipt';
import { getJson, patchJson, postFormData } from './http-client';

/**
 * Receipts Service - Receipt Management and Processing
 *
 * Handles receipt lifecycle operations including upload, parsing, viewing,
 * and management. Provides comprehensive receipt data access with
 * automatic parsing and status tracking.
 */
export class ReceiptsService {
  /**
   * Get a single receipt with all its items
   * Retrieves complete receipt data including parsed items and metadata
   * @param id - Receipt ID to fetch
   * @returns Promise resolving to full receipt detail with items
   */
  static getReceiptDetail(id: string): Promise<ReceiptDetail> {
    return getJson<ReceiptDetail>(`/api/receipts/${id}`);
  }

  /**
   * List receipts with optional filtering and pagination
   * Retrieves receipt summaries for a user with optional filtering
   * @param params - Query parameters for filtering and pagination
   * @param params.ownerUserId - Filter by specific user (optional)
   * @param params.skip - Number of receipts to skip for pagination
   * @param params.take - Maximum number of receipts to return
   * @returns Promise resolving to array of receipt summaries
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
   * Modifies receipt financial totals with validation
   * @param id - Receipt ID to update
   * @param totals - New total values (subtotal, tax, tip, total)
   * @returns Promise that resolves when totals are updated
   */
  static updateTotals(id: string, totals: UpdateTotalsRequest): Promise<void> {
    return patchJson(`/api/receipts/${id}/totals`, totals);
  }

  /**
   * Upload a receipt file for processing
   * Initiates receipt parsing pipeline with automatic OCR and data extraction
   * @param file - Receipt file (image or PDF) to process
   * @returns Promise resolving to created receipt ID
   */
  static uploadReceipt(file: File): Promise<{ id: string }> {
    const formData = new FormData();
    formData.append('file', file);

    return postFormData<{ id: string }>('/api/receipts/upload', formData, {
      'Idempotency-Key': crypto.randomUUID(), // Prevent duplicate uploads
    });
  }
}
