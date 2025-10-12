'use client';

import PaymentStatusChip from '@/components/share/PaymentStatusChip';
import { useSelfReportPayment } from '@/hooks/share/useSelfReportPayment';
import { useShareEventStream } from '@/hooks/share/useShareEventStream';
import { useShareSplit } from '@/hooks/share/useShareSplit';
import { CheckCircle, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import QRCode from '../../../components/common/QRCode';

/**
 * Share Page - Displays a shared split with participants and payment links
 * Accessible via URLs like /s/abc123 where abc123 is the share code
 * Features optimistic UI updates and real-time synchronization
 */
export default function SharePage() {
  // Extract the share code from the URL parameters
  const { code: shareCode } = useParams<{ code: string }>();
  // Fetch split data using the share code
  const { data, isLoading, error } = useShareSplit(shareCode);

  // Set up real-time event stream for live updates
  const { isConnected } = useShareEventStream(shareCode);

  // Self-report payment mutation with optimistic updates
  const selfReportMutation = useSelfReportPayment(shareCode);

  if (isLoading) return <main className="p-6">Loading…</main>;
  if (error) {
    console.error('Share page error:', error);
    return (
      <main className="p-6">
        <div className="text-red-600">
          <h1 className="text-xl font-semibold mb-2">Error loading split</h1>
          <p>{String(error)}</p>
          <p className="text-sm mt-2 text-gray-500">
            The split may not be finalized yet or the share code may be invalid.
          </p>
        </div>
      </main>
    );
  }
  if (!data) return <main className="p-6">Not found.</main>;

  return (
    <main className="p-6 space-y-6">
      {/* Header with split title and share code */}
      <header className="space-y-1">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold">Split</h1>
          {/* Real-time connection indicator */}
          <div
            className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-400'}`}
            title={isConnected ? 'Live updates active' : 'Live updates disconnected'}
          />
        </div>
        <p className="text-sm text-zinc-500">Code: {data.code}</p>
      </header>

      {/* QR Code*/}
      <section className="flex flex-col items-center space-y-4">
        <h2 className="text-lg font-medium">Share this split</h2>
        <QRCode
          value={window.location.href}
          size={200}
          className="border border-zinc-800 rounded-lg p-4 bg-white"
        />
        <p className="text-sm text-zinc-500 text-center max-w-xs">
          Scan this QR code to join the split or share with others
        </p>
      </section>

      {/* Participants list with payment information */}
      <section className="space-y-3">
        {data.participants.map((p) => {
          const isReporting =
            selfReportMutation.isPending &&
            selfReportMutation.variables?.participantId === p.participantId;
          const canReport = p.paymentStatus === 'Unpaid' && p.participantToken;

          return (
            <div
              key={p.participantId}
              className="rounded-2xl border border-zinc-800 p-4 flex flex-col gap-3"
            >
              {/* Participant name, status, and amount */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium mb-1">{p.displayName}</div>
                  <PaymentStatusChip status={p.paymentStatus as any} />
                </div>
                <div className="text-lg font-semibold">${p.total.toFixed(2)}</div>
              </div>

              {/* Payment links */}
              {p.paymentLinks?.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {p.paymentLinks.map((l, i) => (
                    <Link
                      key={i}
                      href={l.url}
                      target="_blank"
                      className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm hover:bg-zinc-800 transition"
                    >
                      {l.label ?? `Pay with ${l.platform}`}
                    </Link>
                  ))}
                </div>
              )}

              {/* "I Paid" button - only show for unpaid participants */}
              {canReport && (
                <button
                  onClick={() => {
                    if (p.participantToken && data.splitId) {
                      selfReportMutation.mutate({
                        splitId: data.splitId,
                        participantId: p.participantId,
                        token: p.participantToken,
                      });
                    }
                  }}
                  disabled={isReporting}
                  className="
                    flex items-center justify-center gap-2 
                    px-4 py-2.5 rounded-xl
                    bg-blue-600 hover:bg-blue-700
                    text-white font-medium text-sm
                    disabled:opacity-50 disabled:cursor-not-allowed
                    transition-colors
                  "
                >
                  {isReporting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Reporting...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>I Paid</span>
                    </>
                  )}
                </button>
              )}

              {/* Success message after reporting */}
              {p.paymentStatus === 'SelfReported' && (
                <div className="text-sm text-blue-500 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  <span>Payment reported! The host will verify it.</span>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </main>
  );
}
