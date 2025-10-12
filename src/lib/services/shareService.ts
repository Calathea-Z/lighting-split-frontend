import type { ShareSplit } from '@/types/share';
import { getJson } from './http-client';

/**
 * Shares Service - Public Split Sharing
 *
 * Handles public access to shared splits via share codes.
 * Provides read-only access to split data for participants
 * without requiring authentication.
 */
export class SharesService {
  /**
   * Get a public share by code
   * Retrieves split data for a public share link
   * @param code - Public share code (from share URL)
   * @returns Promise resolving to shared split data with participants and totals
   */
  static async getShareSplit(code: string): Promise<ShareSplit> {
    try {
      const response = await getJson<{
        splitId: string; // Backend returns Guid but serializes as string
        code: string;
        participants: Array<{
          participantId: string; // Backend returns Guid but serializes as string
          displayName: string;
          total: number;
          paymentLinks: Array<{
            platform: string;
            url: string;
            label?: string;
          }>;
          isPaid: boolean;
        }>;
      }>(`/s/${encodeURIComponent(code)}`);

      // Debug logging (can be removed once working)
      console.log('ShareSplit response:', response);

      // Validate response structure
      if (!response) {
        throw new Error('No response received from share endpoint');
      }

      if (!response.participants) {
        throw new Error('Participants array is missing from response');
      }

      if (!Array.isArray(response.participants)) {
        throw new Error('Participants is not an array');
      }

      // Map backend response to frontend types
      return {
        splitId: response.splitId,
        code: response.code,
        participants: response.participants.map((p) => ({
          participantId: p.participantId,
          displayName: p.displayName,
          total: p.total,
          isPaid: p.isPaid,
          paymentLinks: p.paymentLinks.map((pl) => ({
            platform: pl.platform,
            url: pl.url,
            ...(pl.label && { label: pl.label }),
          })),
        })),
      };
    } catch (error) {
      console.error('Error fetching share split:', error);
      throw error;
    }
  }
}
