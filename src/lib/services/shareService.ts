import type { ShareSplit } from '@/types/share';
import { getJson } from './http-client';

/**
 * Shares Service
 * Handles all share-related API operations
 */
export class SharesService {
  /**
   * Get a public share by code
   */
  static getShareSplit(code: string): Promise<ShareSplit> {
    return getJson<ShareSplit>(`/s/${encodeURIComponent(code)}`);
  }
}
