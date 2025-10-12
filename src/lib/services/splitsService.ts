import type { FinalizeSplitResponse, SplitClaim, SplitPreview } from '@/types/api';
import { getJson, postJson } from './http-client';

/**
 * Splits Service
 * Handles all split-related API operations
 */
export class SplitsService {
  /**
   * Create a new split for a receipt
   * Normalizes backend response ({ id }) -> ({ splitId })
   */
  static async createSplit(receiptId: string, name = 'Split'): Promise<{ splitId: string }> {
    const json = await postJson<any>('/api/splits', { receiptId, name });
    const splitId: string | undefined = json?.splitId ?? json?.id;
    if (!splitId) throw new Error('Split ID missing from response.');
    return { splitId };
  }

  /**
   * Add a participant to a split
   * Sends both order & sortOrder for compatibility.
   */
  static addParticipant(splitId: string, displayName: string, sortOrder?: number): Promise<void> {
    return postJson<void>(`/api/splits/${splitId}/participants`, {
      displayName,
      sortOrder,
      order: sortOrder,
    });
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
