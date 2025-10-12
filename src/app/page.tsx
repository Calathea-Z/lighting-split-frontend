'use client';

import { UploadReceiptCard } from '@/components/uploads/UploadReceiptCard';
import { useReceipts } from '@/hooks/receipt/useReceipts';
import { useSplits } from '@/hooks/splits/useSplits';
import { useAokStatus } from '@/hooks/useAokStatus';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function DashboardPage() {
  const { data: aokStatus } = useAokStatus();
  const {
    data: receipts,
    isLoading: receiptsLoading,
    error: receiptsError,
  } = useReceipts(aokStatus?.ownerId);
  const { data: splits, isLoading: splitsLoading, error: splitsError } = useSplits();
  const [rid, setRid] = useState('');
  const router = useRouter();

  return (
    <div className="p-4 space-y-4">
      <UploadReceiptCard />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (rid.trim()) router.push(`/receipts/${rid.trim()}`);
        }}
        className="flex gap-2"
      >
        <input
          className="flex-1 bg-transparent border border-white/10 rounded-lg px-3 py-2"
          placeholder="Paste a Receipt ID…"
          value={rid}
          onChange={(e) => setRid(e.target.value)}
        />
        <button className="px-4 py-2 rounded-lg bg-white/10">Open</button>
      </form>

      {/* Active Splits Section */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Active Splits</h2>
        {splitsLoading && <div>Loading splits…</div>}
        {splitsError && <div className="text-red-500">Couldn't load splits.</div>}

        {splits?.length ? (
          <div className="space-y-3">
            {splits.map((split) => (
              <Link
                key={split.id}
                href={`/splits/${split.id}`}
                className="block rounded-2xl border border-white/10 p-4 hover:bg-white/5"
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium">{split.name}</div>
                  <div className="flex items-center gap-2">
                    {split.isFinalized && split.hasShareCode && (
                      <span className="text-xs px-2 py-1 rounded bg-blue-600/20 text-blue-400">
                        Shared
                      </span>
                    )}
                    {split.isFinalized && !split.hasShareCode && (
                      <span className="text-xs px-2 py-1 rounded bg-emerald-600/20 text-emerald-400">
                        Ready to Share
                      </span>
                    )}
                    {!split.isFinalized && (
                      <span className="text-xs px-2 py-1 rounded bg-amber-600/20 text-amber-400">
                        In Progress
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-1 text-xs text-white/60">
                  {new Date(split.updatedAt).toLocaleString()}
                  {!split.isFinalized && ' • In progress'}
                  {split.isFinalized && !split.hasShareCode && ' • Ready to share'}
                  {split.isFinalized && split.hasShareCode && ' • Share link active'}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          !splitsLoading && <div className="text-white/60">No active splits yet.</div>
        )}
      </div>

      {/* Receipts Section */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold">Receipts</h2>
        {receiptsLoading && <div>Loading receipts…</div>}
        {receiptsError && <div className="text-red-500">Couldn't load receipts.</div>}

        {receipts?.length ? (
          <div className="space-y-3">
            {receipts.map((r) => (
              <Link
                key={r.id}
                href={`/receipts/${r.id}`}
                className="block rounded-2xl border border-white/10 p-4 hover:bg-white/5"
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium">{r.status}</div>
                  <div className="text-lg">${(r.total ?? 0).toFixed(2)}</div>
                </div>
                <div className="mt-1 text-xs text-white/60">
                  {new Date(r.updatedAt).toLocaleString()} • {r.itemCount} items
                  {r.needsReview ? ' • needs review' : ''}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          !receiptsLoading && (
            <div className="text-white/60">No receipts yet. Upload above or paste an ID.</div>
          )
        )}
      </div>
    </div>
  );
}
