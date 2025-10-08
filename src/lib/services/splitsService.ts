import type { FinalizeSplitResponse, SplitClaim, SplitPreview } from '@/types/api';
import { getJson, postJson } from './http-client';

/**
 * Splits Service
 * Handles all split-related API operations
 */
export class SplitsService {
  /**
   * Create a new split for a receipt
   */
  static createSplit(receiptId: string, name = 'Split'): Promise<{ splitId: string }> {
    return postJson<{ splitId: string }>('/api/splits', { receiptId, name });
  }

  /**
   * Add a participant to a split
   */
  static addParticipant(splitId: string, displayName: string, sortOrder?: number): Promise<void> {
    return postJson<void>(`/api/splits/${splitId}/participants`, { displayName, sortOrder });
  }

  /**
   * Upsert claims for a split (add or update participant claims on items)
   */
  static upsertClaims(splitId: string, claims: SplitClaim[], replace = true): Promise<void> {
    const qs = replace ? '?replace=true' : '';
    return postJson<void>(`/api/splits/${splitId}/claims${qs}`, { claims });
  }

  /**
   * Get a preview of how the split will look
   */
  static getPreview(splitId: string): Promise<SplitPreview> {
    return getJson<SplitPreview>(`/api/splits/${splitId}/preview`);
  }

  /**
   * Finalize a split and generate a share code
   */
  static finalize(splitId: string): Promise<FinalizeSplitResponse> {
    return postJson<FinalizeSplitResponse>(`/api/splits/${splitId}/finalize`, {});
  }
}
