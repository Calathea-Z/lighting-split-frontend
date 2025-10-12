/**
 * Services Index - Centralized exports for all API services
 *
 * This file provides a single import point for all service classes and HTTP utilities.
 * Services are organized by domain (receipts, splits, shares, AOK) and provide
 * type-safe API communication with consistent error handling.
 */

// --- Domain Services ---
// Authentication and ownership services
export { AokService } from './aokService';

// Receipt management services
export { ReceiptItemsService } from './receiptItemsService';
export { ReceiptsService } from './receiptsService';

// Split and sharing services
export { SharesService } from './shareService';
export { SplitsService } from './splitsService';

// --- HTTP Client Utilities ---
// Low-level HTTP helpers for custom API calls
export {
  API_BASE,
  delJson,
  getJson,
  patchJson,
  postFormData,
  postJson,
  putJson,
} from './http-client';
