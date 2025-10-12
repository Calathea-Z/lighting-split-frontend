import type { AokHealth, AokStatus } from '@/types/aok';
import { getJson } from './http-client';

/**
 * AOK Service - Authentication and Ownership Management
 *
 * Handles AOK (Authentication and Ownership Key) operations including
 * status checking, health monitoring, and ownership validation.
 * AOK provides secure user identification and resource ownership.
 */
export class AokService {
  /**
   * Get current owner status and diagnostics
   * Returns authentication state, user information, and ownership details
   * @returns Promise resolving to AOK status with user and ownership info
   */
  static getStatus(): Promise<AokStatus> {
    return getJson<AokStatus>('/api/aok/me');
  }

  /**
   * Health check to verify AOK middleware is working
   * Used for monitoring service availability and authentication system health
   * @returns Promise resolving to AOK health status
   */
  static getHealth(): Promise<AokHealth> {
    return getJson<AokHealth>('/api/aok/health');
  }
}
