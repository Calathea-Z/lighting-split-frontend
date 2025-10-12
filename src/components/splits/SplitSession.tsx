'use client';

import * as React from 'react';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import QRCode from '@/components/common/QRCode';
import { useSplitPreview } from '@/hooks/splits/useSplitPreview';
import { useSplitSummary } from '@/hooks/splits/useSplitSummary';
import { SplitsService } from '@/lib/services';

/**
 * SplitSession Component - Active split session management interface
 * Displays split participants, totals, and provides share link generation
 * Handles the finalization process to create shareable split links
 */
export default function SplitSession({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  // Fetch split preview data with participants and totals
  const { data, isLoading, error } = useSplitPreview(id);

  // Fetch split summary metadata (includes share code info)
  const { data: splitSummary } = useSplitSummary(id);
  // Local state for generated share URL and copy feedback
  const [shareUrl, setShareUrl] = React.useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = React.useState<string | null>(null);
  const [qrDownloaded, setQrDownloaded] = React.useState(false);
  const [isSharingDisabled, setIsSharingDisabled] = React.useState(false);

  // Effect to fetch existing share URL if split has a share code
  React.useEffect(() => {
    if (splitSummary?.hasShareCode && !shareUrl && !isSharingDisabled) {
      // Fetch the existing share URL by rotating (which will return the existing code)
      SplitsService.rotateShare(id)
        .then(({ shareUrl: url }) => {
          setShareUrl(url);
        })
        .catch((err) => {
          console.error('Failed to fetch existing share URL:', err);
        });
    }
  }, [splitSummary, shareUrl, isSharingDisabled, id]);

  // Mutation for the two-step Generate Share Link sequence
  const mGenerateShareLink = useMutation({
    mutationFn: async () => {
      try {
        // Step 1: Finalize the split (calculates final per-person totals and builds payment links)
        console.log('Step 1: Finalizing split...');
        await SplitsService.finalize(id);
        console.log('Step 1: Split finalized successfully');

        // Step 2: Create/rotate a share code
        console.log('Step 2: Rotating share code...');
        const { shareUrl } = await SplitsService.rotateShare(id);
        console.log('Step 2: Share code rotated successfully', shareUrl);

        setShareUrl(shareUrl);
        setIsSharingDisabled(false);
        return shareUrl;
      } catch (error) {
        console.error('Error in Generate Share Link sequence:', error);
        throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['split-preview', id] }),
    onError: (error) => {
      console.error('Generate Share Link failed:', error);
    },
  });

  // Mutation for rotating the share link
  const mRotateShare = useMutation({
    mutationFn: async () => {
      const { shareUrl } = await SplitsService.rotateShare(id);
      setShareUrl(shareUrl);
      return shareUrl;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['split-preview', id] }),
    onError: (error) => {
      console.error('Rotate share failed:', error);
    },
  });

  // Mutation for revoking the share link
  const mRevokeShare = useMutation({
    mutationFn: async () => {
      await SplitsService.revokeShare(id);
      setShareUrl(null);
      setIsSharingDisabled(true);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['split-preview', id] }),
    onError: (error) => {
      console.error('Revoke share failed:', error);
    },
  });

  // Handle loading and error states
  if (isLoading) return <div className="p-4">Loading split…</div>;
  if (error || !data) return <div className="p-4 text-red-500">Couldn't load split.</div>;

  // Calculate total amount across all participants
  const total = data.participants.reduce((s, p) => s + p.total, 0);

  return (
    <main className="p-4 space-y-4">
      {/* Split session header with summary */}
      <header className="rounded-2xl border border-white/10 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">Split Management</h1>
            <div className="text-sm text-white/60 mt-1">
              {splitSummary?.hasShareCode
                ? 'Share link active - manage sharing & payments'
                : 'Generate share link to start collecting payments'}
            </div>
          </div>
          {/* Participant count badge */}
          <div className="text-sm px-2 py-1 rounded bg-white/10">
            {data.participants.length} participants
          </div>
        </div>
        {/* Total amount across all participants */}
        <div className="mt-2 text-sm text-white/70">Total: ${total.toFixed(2)}</div>
      </header>

      {/* Participants list with individual totals */}
      <section className="space-y-2">
        {data.participants.map((p) => (
          <div
            key={p.participantId}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2"
          >
            <span className="truncate">{p.displayName}</span>
            <span className="font-medium">${p.total.toFixed(2)}</span>
          </div>
        ))}
      </section>

      {/* Share link generation or display */}
      {isSharingDisabled ? (
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-lg font-medium text-red-400 mb-2">Sharing Off</div>
            <div className="text-sm text-white/60 mb-4">
              The share link has been disabled. Others can no longer access this split.
            </div>
            <button
              className="w-full rounded-xl bg-emerald-600/90 px-4 py-3"
              onClick={() => {
                setIsSharingDisabled(false);
                mGenerateShareLink.mutate();
              }}
              disabled={mGenerateShareLink.isPending}
            >
              {mGenerateShareLink.isPending ? 'Generating link…' : 'Re-enable Sharing'}
            </button>
          </div>
        </div>
      ) : !shareUrl ? (
        <button
          className="w-full rounded-xl bg-emerald-600/90 px-4 py-3 disabled:opacity-60"
          onClick={() => mGenerateShareLink.mutate()}
          disabled={mGenerateShareLink.isPending}
        >
          {mGenerateShareLink.isPending ? 'Creating share link…' : 'Create Share Link'}
        </button>
      ) : (
        <div className="space-y-4">
          <div className="text-sm text-white/70">Share link is active - send to participants</div>

          {/* QR Code Section */}
          <div className="flex flex-col items-center space-y-3">
            <div className="text-xs text-white/60 text-center">Scan QR code to join split</div>
            <QRCode
              value={shareUrl}
              size={180}
              onDownload={() => {
                setQrDownloaded(true);
                setTimeout(() => setQrDownloaded(false), 3000);
              }}
            />
            {qrDownloaded && <div className="text-xs text-emerald-400">QR code downloaded!</div>}
          </div>

          {/* Share URL input with copy functionality */}
          <div className="space-y-2">
            <div className="text-xs text-white/60">Or share the link directly</div>
            <div className="flex gap-2">
              <input
                readOnly
                value={shareUrl}
                className="flex-1 bg-transparent border border-white/10 rounded-lg px-3 py-2 text-sm"
              />
              <button
                className="rounded-lg bg-white/10 px-3 py-2 text-sm"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(shareUrl);
                    setCopyFeedback('Copied!');
                    setTimeout(() => setCopyFeedback(null), 2000);
                  } catch {
                    setCopyFeedback('Failed to copy');
                    setTimeout(() => setCopyFeedback(null), 2000);
                  }
                }}
              >
                {copyFeedback || 'Copy'}
              </button>
            </div>
          </div>

          {/* Navigate to share view */}
          <button
            className="w-full rounded-xl bg-white/10 px-4 py-3"
            onClick={() => router.replace(shareUrl)}
          >
            Open share view
          </button>

          {/* Owner controls */}
          <div className="space-y-2">
            <div className="text-xs text-white/60">Owner controls</div>
            <div className="flex gap-2">
              <button
                className="flex-1 rounded-lg bg-amber-600/90 px-3 py-2 text-sm disabled:opacity-60"
                onClick={() => mRotateShare.mutate()}
                disabled={mRotateShare.isPending}
              >
                {mRotateShare.isPending ? 'Rotating...' : 'Rotate Link'}
              </button>
              <button
                className="flex-1 rounded-lg bg-red-600/90 px-3 py-2 text-sm disabled:opacity-60"
                onClick={() => mRevokeShare.mutate()}
                disabled={mRevokeShare.isPending}
              >
                {mRevokeShare.isPending ? 'Disabling...' : 'Disable Sharing'}
              </button>
            </div>
            <div className="text-xs text-white/50">
              Rotate: invalidates old link • Disable: removes sharing
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
