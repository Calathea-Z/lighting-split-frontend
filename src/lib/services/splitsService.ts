import { getJson, postJson } from './http-client';

import type {
  FinalizeSplitResponse,
  RevertPaymentRequest,
  RotateShareResponse,
  SelfReportPaymentRequest,
  SplitClaim,
  SplitPreview,
  SplitSummary,
  UpdatePaymentStatusRequest,
  VerifyPaymentRequest,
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

  /**
   * Get splits associated with a specific receipt
   * Retrieves all splits created from a particular receipt
   * @param receiptId - ID of the receipt to get splits for
   * @returns Promise resolving to array of split summaries
   */
  static getByReceipt(receiptId: string): Promise<SplitSummary[]> {
    return getJson<SplitSummary[]>(`/api/splits/by-receipt/${receiptId}`);
  }

  /**
   * Update payment status for a participant
   * Updates the payment status of a specific participant in a finalized split
   * @param splitId - ID of the split
   * @param participantId - ID of the participant
   * @param request - Payment status update request
   * @returns Promise that resolves when payment status is updated
   */
  static updatePaymentStatus(
    splitId: string,
    participantId: string,
    request: UpdatePaymentStatusRequest,
  ): Promise<void> {
    return postJson<void>(
      `/api/splits/${splitId}/participants/${participantId}/payment-status`,
      request,
    );
  }

  /**
   * Self-report payment (public endpoint, no auth required)
   * Allows participants to mark themselves as paid using a signed token
   * @param splitId - ID of the split
   * @param participantId - ID of the participant
   * @param request - Self-report payment request with token
   * @returns Promise that resolves when payment is self-reported
   */
  static selfReportPayment(
    splitId: string,
    participantId: string,
    request: SelfReportPaymentRequest,
  ): Promise<void> {
    return postJson<void>(
      `/api/splits/${splitId}/participants/${participantId}/self-report`,
      request,
    );
  }

  /**
   * Verify payment (owner only)
   * Allows split owner to verify a participant's payment
   * @param splitId - ID of the split
   * @param participantId - ID of the participant
   * @param request - Verify payment request
   * @returns Promise that resolves when payment is verified
   */
  static verifyPayment(
    splitId: string,
    participantId: string,
    request: VerifyPaymentRequest,
  ): Promise<void> {
    return postJson<void>(`/api/splits/${splitId}/participants/${participantId}/verify`, request);
  }

  /**
   * Revert payment (owner only)
   * Allows split owner to revert a participant's payment back to unpaid
   * @param splitId - ID of the split
   * @param participantId - ID of the participant
   * @param request - Revert payment request
   * @returns Promise that resolves when payment is reverted
   */
  static revertPayment(
    splitId: string,
    participantId: string,
    request: RevertPaymentRequest,
  ): Promise<void> {
    return postJson<void>(`/api/splits/${splitId}/participants/${participantId}/revert`, request);
  }
}
