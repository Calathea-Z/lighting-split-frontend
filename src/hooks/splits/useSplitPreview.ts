'use client';

import { SplitsService } from '@/lib/services';
import type { SplitPreview } from '@/types/api';
import { useQuery } from '@tanstack/react-query';

/**
 * useSplitPreview Hook - Fetches split preview data with participant totals
 * Provides real-time split calculations and participant information
 * Keeps UI responsive with placeholder data during refetches
 */
export function useSplitPreview(id?: string) {
  return useQuery<SplitPreview>({
    enabled: !!id,
    queryKey: ['split-preview', id],
    queryFn: async () => {
      return SplitsService.getPreview(id!);
    },
    // Keep screen snappy while refetching by showing previous data
    placeholderData: (prev) => prev,
    staleTime: 15_000, // Consider data fresh for 15 seconds
  });
}
