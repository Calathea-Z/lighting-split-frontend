'use client';

import { useReceipt } from '@/hooks/receipt/useReceipt';
import { SplitsService } from '@/lib/services';
import type { SplitPreview } from '@/types/api';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SplitStart({ receiptId }: { receiptId: string }) {
  const router = useRouter();
  const { data } = useReceipt(receiptId);
  const [names, setNames] = useState('Me, Friend'); // simple default
  const [splitId, setSplitId] = useState<string | null>(null);
  const [preview, setPreview] = useState<SplitPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // create + participants + equal claims
  const mSetup = useMutation({
    mutationFn: async () => {
      setErr(null);
      if (!data) throw new Error('No receipt');
      setLoading(true);

      // 1) create split
      const { splitId } = await SplitsService.createSplit(receiptId, 'Quick Split');
      setSplitId(splitId);

      // 2) add participants
      const parts = names
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      for (let i = 0; i < parts.length; i++) {
        await SplitsService.addParticipant(splitId, parts[i]!, i);
      }

      // 3) preview to get IDs back (contains participantId + displayName)
      const p1 = await SplitsService.getPreview(splitId);
      // map participants again after server created them
      const participants = p1.participants; // includes participantId
      const count = Math.max(participants.length, 1);

      // 4) build equal-claim shares: each item qty divided evenly
      const claims: { receiptItemId: string; participantId: string; qtyShare: number }[] = [];
      for (const it of data.items) {
        const per = (it.qty ?? 1) / count;
        for (const p of participants) {
          claims.push({ receiptItemId: it.id, participantId: p.participantId, qtyShare: per });
        }
      }
      await SplitsService.upsertClaims(splitId, claims, true);

      // 5) final preview
      const p2 = await SplitsService.getPreview(splitId);
      setPreview(p2);
      setLoading(false);
    },
    onError: (e: any) => {
      setErr(e?.message ?? 'Failed');
      setLoading(false);
    },
  });

  const mFinalize = useMutation({
    mutationFn: async () => {
      if (!splitId) throw new Error('No split');
      const { code } = await SplitsService.finalize(splitId);
      router.push(`/s/${code}`);
    },
    onError: (e: any) => setErr(e?.message ?? 'Failed'),
  });

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-semibold">Start a split</h1>

      <label className="block text-sm">
        Participants (comma-separated)
        <input
          className="mt-1 w-full bg-transparent border border-white/10 rounded-lg px-3 py-2"
          placeholder="Alice, Bob, Charlie"
          value={names}
          onChange={(e) => setNames(e.target.value)}
        />
      </label>

      <button
        className="rounded-lg bg-white/10 px-4 py-2 disabled:opacity-50"
        onClick={() => mSetup.mutate()}
        disabled={loading}
      >
        {loading ? 'Preparing…' : 'Create split & auto-assign equally'}
      </button>

      {err && <div className="text-sm text-red-500">{err}</div>}

      {preview && (
        <div className="space-y-3">
          <div className="text-sm text-white/70">Preview per person</div>
          <ul className="space-y-2">
            {preview.participants.map((p: SplitPreview['participants'][0]) => (
              <li
                key={p.participantId}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2"
              >
                <span className="truncate">{p.displayName}</span>
                <span>${p.total.toFixed(2)}</span>
              </li>
            ))}
          </ul>

          <button
            className="rounded-lg bg-emerald-600/90 px-4 py-2"
            onClick={() => mFinalize.mutate()}
          >
            Generate share link
          </button>
        </div>
      )}
    </div>
  );
}
