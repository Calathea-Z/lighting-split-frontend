import { SharesService } from '@/lib/services';
import type { PaymentStatus } from '@/types/payment';
import type { ShareParticipant, ShareSplit } from '@/types/share';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface SelfReportPaymentParams {
  splitId: string;
  participantId: string;
  token: string;
  note?: string;
}

/**
 * useSelfReportPayment Hook - Handles "I Paid" action with optimistic updates
 * Provides optimistic UI updates and rollback on failure
 */
export function useSelfReportPayment(shareCode: string | null) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: SelfReportPaymentParams) => {
      if (!shareCode) throw new Error('Share code is required to self-report payment.');
      await SharesService.selfReportPayment(
        params.splitId,
        params.participantId,
        params.token,
        params.note,
      );
    },
    onMutate: async (params) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['share', shareCode] });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData<ShareSplit>(['share', shareCode]);

      if (previousData) {
        // Optimistically update to the new value
        queryClient.setQueryData<ShareSplit>(['share', shareCode], {
          ...previousData,
          participants: previousData.participants.map((p) =>
            p.participantId === params.participantId
              ? ({
                  ...p,
                  paymentStatus: 'SelfReported' as PaymentStatus,
                  paymentUpdatedAt: new Date().toISOString(),
                  paymentSource: 'self-reported',
                  ...(params.note && { paymentNote: params.note }),
                } as ShareParticipant)
              : p,
          ),
        });
      }

      // Return a context object with the snapshotted value
      return { previousData };
    },
    onError: (err, _, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousData) {
        queryClient.setQueryData(['share', shareCode], context.previousData);
      }
      console.error('Failed to self-report payment:', err);
      // Optionally show a toast or alert
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: ['share', shareCode] });
    },
  });
}
