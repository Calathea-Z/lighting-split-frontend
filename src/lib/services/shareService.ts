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
  static getShareSplit(code: string): Promise<ShareSplit> {
    return getJson<ShareSplit>(`/s/${encodeURIComponent(code)}`);
  }
}
