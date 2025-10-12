'use client';

import { useReceipt } from '@/hooks/receipt/useReceipt';
import { SplitsService } from '@/lib/services';
import type { SplitPreview } from '@/types/api';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

const TERMINAL = new Set(['Success', 'Partial', 'Failed', 'Parsed']);
const isTerminal = (s?: string) => !!s && TERMINAL.has(s);

export default function SplitStart({ receiptId }: { receiptId: string }) {
  const router = useRouter();
  const { data } = useReceipt(receiptId);

  const [names, setNames] = useState('Me, Friend');
  const [splitId, setSplitId] = useState<string | null>(null);
  const [preview, setPreview] = useState<SplitPreview | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const ready = !!data && (isTerminal(data.status) || (data.items?.length ?? 0) > 0);

  const mSetup = useMutation({
    mutationFn: async () => {
      setErr(null);
      setPreview(null);

      if (!data) throw new Error('No receipt');
      // allow if terminal OR items are already present
      if (!isTerminal(data.status) && (data.items?.length ?? 0) === 0) {
        throw new Error('Parsing not finished yet.');
      }

      // 1) create split
      const { splitId: newId } = await SplitsService.createSplit(receiptId, 'Quick Split');
      setSplitId(newId);

      // 2) participants
      const parts = names
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length === 0) parts.push('Me');

      // Create participants sequentially to ensure correct order
      for (let i = 0; i < parts.length; i++) {
        await SplitsService.addParticipant(newId, parts[i]!, i);
      }

      // 3) preview (to get participantIds)
      const p1 = await SplitsService.getPreview(newId);
      const participants = p1.participants;
      const count = Math.max(participants.length, 1);

      // 4) equal claims
      const claims: {
        receiptItemId: string;
        participantId: string;
        qtyShare: number;
      }[] = [];
      for (const it of data.items) {
        const per = Number(((it.qty ?? 1) / count).toFixed(6));
        console.log(
          `Item: ${it.label}, Qty: ${it.qty}, UnitPrice: ${it.unitPrice}, LineTotal: ${it.lineTotal}, Per participant: ${per}`,
        );
        for (const p of participants) {
          claims.push({
            receiptItemId: it.id,
            participantId: p.participantId,
            qtyShare: per,
          });
        }
      }

      console.log('Participants:', participants);
      console.log('Claims being sent:', claims);
      await SplitsService.upsertClaims(newId, claims, true);

      // 5) final preview
      const p2 = await SplitsService.getPreview(newId);
      console.log('Final preview result:', p2);
      setPreview(p2);
    },
    onError: (e: any) => setErr(e?.message ?? 'Failed'),
  });

  const mFinalize = useMutation({
    mutationFn: async () => {
      if (!splitId) throw new Error('No split');
      const { code } = await SplitsService.finalize(splitId);
      router.replace(`/s/${code}`);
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
        disabled={!ready || mSetup.isPending || mFinalize.isPending}
        title={!ready ? `Parsing… (status: ${data?.status ?? 'unknown'})` : ''}
      >
        {mSetup.isPending ? 'Preparing…' : 'Create split & auto-assign equally'}
      </button>

      {!ready && (
        <div className="text-sm text-red-500">
          Parsing not finished yet (status:{' '}
          <span className="opacity-80">{data?.status ?? 'unknown'}</span>).
        </div>
      )}

      {err && <div className="text-sm text-red-500">{err}</div>}

      {preview && (
        <div className="space-y-3">
          <div className="text-sm text-white/70">Preview per person</div>
          <ul className="space-y-2">
            {preview.participants.map((p) => (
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
            className="rounded-lg bg-emerald-600/90 px-4 py-2 disabled:opacity-50"
            onClick={() => mFinalize.mutate()}
            disabled={mFinalize.isPending}
          >
            {mFinalize.isPending ? 'Generating…' : 'Generate share link'}
          </button>
        </div>
      )}
    </div>
  );
}
