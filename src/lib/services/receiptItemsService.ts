import type { CreateReceiptItemDto, UpdateReceiptItemDto } from '@/types/api';
import { delJson, postJson, putJson } from './http-client';

/**
 * Receipt Items Service
 * Handles all receipt item-related API operations
 */
export class ReceiptItemsService {
  /**
   * Create a new receipt item
   */
  static createItem(receiptId: string, item: CreateReceiptItemDto): Promise<void> {
    return postJson(`/api/receipts/${receiptId}/items`, item);
  }

  /**
   * Update an existing receipt item
   */
  static updateItem(receiptId: string, itemId: string, item: UpdateReceiptItemDto): Promise<void> {
    return putJson(`/api/receipts/${receiptId}/items/${itemId}`, item);
  }

  /**
   * Delete a receipt item
   */
  static deleteItem(receiptId: string, itemId: string, version: number): Promise<void> {
    return delJson(`/api/receipts/${receiptId}/items/${itemId}?version=${version}`);
  }
}
