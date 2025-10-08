import type { AokHealth, AokStatus } from '@/types/aok';
import { getJson } from './http-client';

export class AokService {
  /**
   * Get current owner status and diagnostics
   */
  static getStatus(): Promise<AokStatus> {
    return getJson<AokStatus>('/api/aok/me');
  }

  /**
   * Health check to verify AOK middleware is working
   */
  static getHealth(): Promise<AokHealth> {
    return getJson<AokHealth>('/api/aok/health');
  }
}
