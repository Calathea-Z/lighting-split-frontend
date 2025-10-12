import type { CreateReceiptItemDto, UpdateReceiptItemDto } from '@/types/api';
import { delJson, postJson, putJson } from './http-client';

/**
 * Receipt Items Service - Individual Item Management
 *
 * Handles CRUD operations for individual receipt items including creation,
 * updates, and deletion. Provides optimistic concurrency control through
 * version numbers to prevent conflicts during concurrent edits.
 */
export class ReceiptItemsService {
  /**
   * Create a new receipt item
   * Adds an item to an existing receipt with specified details
   * @param receiptId - ID of the receipt to add the item to
   * @param item - Item data including label, quantity, price, and position
   * @returns Promise that resolves when item is created
   */
  static createItem(receiptId: string, item: CreateReceiptItemDto): Promise<void> {
    return postJson(`/api/receipts/${receiptId}/items`, item);
  }

  /**
   * Update an existing receipt item
   * Modifies item details with optimistic concurrency control
   * @param receiptId - ID of the receipt containing the item
   * @param itemId - ID of the item to update
   * @param item - Updated item data with version for conflict detection
   * @returns Promise that resolves when item is updated
   */
  static updateItem(receiptId: string, itemId: string, item: UpdateReceiptItemDto): Promise<void> {
    return putJson(`/api/receipts/${receiptId}/items/${itemId}`, item);
  }

  /**
   * Delete a receipt item
   * Removes an item from a receipt with version-based conflict detection
   * @param receiptId - ID of the receipt containing the item
   * @param itemId - ID of the item to delete
   * @param version - Current version number for optimistic concurrency control
   * @returns Promise that resolves when item is deleted
   */
  static deleteItem(receiptId: string, itemId: string, version: number): Promise<void> {
    return delJson(`/api/receipts/${receiptId}/items/${itemId}?version=${version}`);
  }
}
