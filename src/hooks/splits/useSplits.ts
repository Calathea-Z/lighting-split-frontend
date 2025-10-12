'use client';

import { SplitsService } from '@/lib/services';
import type { SplitSummary } from '@/types/api';
import { useQuery } from '@tanstack/react-query';

/**
 * useSplits Hook - Fetches list of splits for the current user
 * Provides access to all splits owned by the authenticated user
 * Includes split status, share code availability, and metadata
 */
export function useSplits() {
  return useQuery<SplitSummary[]>({
    queryKey: ['splits'],
    queryFn: () => SplitsService.listSplits(),
    staleTime: 30_000, // Consider data fresh for 30 seconds
    retry: 1,
  });
}
