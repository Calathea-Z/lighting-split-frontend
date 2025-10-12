'use client';

import { SplitsService } from '@/lib/services';
import type { SplitPreview } from '@/types/api';
import { useQuery } from '@tanstack/react-query';

export function useSplitPreview(id?: string) {
  return useQuery<SplitPreview>({
    enabled: !!id,
    queryKey: ['split-preview', id],
    queryFn: async () => SplitsService.getPreview(id!),
    // keep screen snappy while refetching
    placeholderData: (prev) => prev,
    staleTime: 15_000,
  });
}
