'use client';

import { UploadReceiptCard } from '@/components/uploads/UploadReceiptCard';
import { useReceipts } from '@/hooks/receipt/useReceipts';
import { useAokStatus } from '@/hooks/useAokStatus';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function DashboardPage() {
  const { data: aokStatus } = useAokStatus();
  const { data, isLoading, error } = useReceipts(aokStatus?.ownerId);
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

      {isLoading && <div>Loading receipts…</div>}
      {error && <div className="text-red-500">Couldn’t load receipts.</div>}

      {data?.length ? (
        <div className="space-y-3">
          {data.map((r) => (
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
        !isLoading && (
          <div className="text-white/60">No receipts yet. Upload above or paste an ID.</div>
        )
      )}
    </div>
  );
}
