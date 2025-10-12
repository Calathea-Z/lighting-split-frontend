// src/app/s/[code]/page.tsx
'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useShareSplit } from '../../../hooks/share/useShareSplit';

/**
 * Share Page - Displays a shared split with participants and payment links
 * Accessible via URLs like /s/abc123 where abc123 is the share code
 */
export default function SharePage() {
  // Extract the share code from the URL parameters
  const { code: shareCode } = useParams<{ code: string }>();
  // Fetch split data using the share code
  const { data, isLoading, error } = useShareSplit(shareCode);

  if (isLoading) return <main className="p-6">Loading…</main>;
  if (error) return <main className="p-6 text-red-600">{String(error)}</main>;
  if (!data) return <main className="p-6">Not found.</main>;

  return (
    <main className="p-6 space-y-6">
      {/* Header with split title and share code */}
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Split</h1>
        <p className="text-sm text-zinc-500">Code: {data.code}</p>
      </header>

      {/* Participants list with payment information */}
      <section className="space-y-3">
        {data.participants.map((p) => (
          <div
            key={p.participantId}
            className="rounded-2xl border border-zinc-800 p-4 flex flex-col gap-2"
          >
            {/* Participant name and payment status */}
            <div className="flex items-center justify-between">
              <div className="font-medium">{p.displayName}</div>
              <div className="text-right">
                {/* Total amount owed by this participant */}
                <div className="text-lg font-semibold">${p.total.toFixed(2)}</div>
                {/* Payment status indicator */}
                <div className={'text-xs ' + (p.isPaid ? 'text-green-500' : 'text-amber-400')}>
                  {p.isPaid ? 'Paid' : 'Unpaid'}
                </div>
              </div>
            </div>

            {/* Payment links for this participant */}
            {p.paymentLinks?.length > 0 && (
              <div className="flex gap-2 flex-wrap">
                {p.paymentLinks.map((l, i) => (
                  <Link
                    key={i}
                    href={l.url}
                    target="_blank"
                    className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-sm hover:bg-zinc-800 transition"
                  >
                    {/* Use custom label or default platform name */}
                    {l.label ?? `Pay with ${l.platform}`}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </section>
    </main>
  );
}
