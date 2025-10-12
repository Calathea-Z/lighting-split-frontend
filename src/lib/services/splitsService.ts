import { getJson, postJson } from './http-client';

import type {
  FinalizeSplitResponse,
  RotateShareResponse,
  SplitClaim,
  SplitPreview,
  SplitSummary,
} from '@/types/api';

/**
 * Splits Service - Split Creation and Management
 *
 * Handles split lifecycle operations including creation, participant management,
 * claim distribution, and finalization. Provides comprehensive split
 * functionality with automatic calculations and share link generation.
 */
export class SplitsService {
  /**
   * Create a new split for a receipt
   * Initializes a split session for distributing receipt items among participants
   * @param receiptId - ID of the receipt to split
   * @param name - Optional name for the split (defaults to 'Split')
   * @returns Promise resolving to split ID for further operations
   */
  static async createSplit(receiptId: string, name = 'Split'): Promise<{ splitId: string }> {
    const json = await postJson<any>('/api/splits', { receiptId, name });
    const splitId: string | undefined = json?.splitId ?? json?.id;
    if (!splitId) throw new Error('Split ID missing from response.');
    return { splitId };
  }

  /**
   * Add a participant to a split
   * Adds a person to the split with optional ordering
   * @param splitId - ID of the split to add participant to
   * @param displayName - Name to display for the participant
   * @param sortOrder - Optional sort order for participant list
   * @returns Promise that resolves when participant is added
   */
  static addParticipant(splitId: string, displayName: string, sortOrder?: number): Promise<void> {
    return postJson<void>(`/api/splits/${splitId}/participants`, {
      displayName,
      sortOrder,
      order: sortOrder, // Send both for API compatibility
    });
  }

  /**
   * Upsert claims for a split (add or update participant claims on items)
   * Distributes receipt items among participants with quantity shares
   * @param splitId - ID of the split to update claims for
   * @param claims - Array of claims specifying item distribution
   * @param replace - Whether to replace all existing claims (default: true)
   * @returns Promise that resolves when claims are updated
   */
  static upsertClaims(splitId: string, claims: SplitClaim[], replace = true): Promise<void> {
    const qs = replace ? '?replace=true' : '';
    return postJson<void>(`/api/splits/${splitId}/claims${qs}`, { claims });
  }

  /**
   * Get a preview of how the split will look
   * Calculates and returns split totals for all participants
   * @param splitId - ID of the split to preview
   * @returns Promise resolving to split preview with participant totals
   */
  static getPreview(splitId: string): Promise<SplitPreview> {
    return getJson<SplitPreview>(`/api/splits/${splitId}/preview`);
  }

  /**
   * Finalize a split and generate a share code
   * Completes the split and creates a public share link
   * @param splitId - ID of the split to finalize
   * @returns Promise resolving to share code and URL for public access
   */
  static finalize(splitId: string): Promise<FinalizeSplitResponse> {
    return postJson<FinalizeSplitResponse>(`/api/splits/${splitId}/finalize`, {});
  }

  /**
   * Rotate share code for a split
   * Creates or updates the share code for a split
   * @param splitId - ID of the split to rotate share code for
   * @returns Promise resolving to new share code and URL
   */
  static rotateShare(splitId: string): Promise<RotateShareResponse> {
    return postJson<RotateShareResponse>(`/api/splits/${splitId}/share/rotate`, {});
  }

  /**
   * Revoke share code for a split
   * Disables sharing by removing the share code
   * @param splitId - ID of the split to revoke sharing for
   * @returns Promise that resolves when sharing is disabled
   */
  static revokeShare(splitId: string): Promise<void> {
    return postJson<void>(`/api/splits/${splitId}/share/revoke`, {});
  }

  /**
   * Get list of splits for the current user
   * Retrieves all splits owned by the authenticated user
   * @returns Promise resolving to array of split summaries
   */
  static listSplits(): Promise<SplitSummary[]> {
    return getJson<SplitSummary[]>('/api/splits');
  }
}
