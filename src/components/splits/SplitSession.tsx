'use client';

import { useSplitPreview } from '@/hooks/splits/useSplitPreview';
import { SplitsService } from '@/lib/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import * as React from 'react';

export default function SplitSession({ id }: { id: string }) {
  const qc = useQueryClient();
  const router = useRouter();
  const { data, isLoading, error } = useSplitPreview(id);
  const [shareUrl, setShareUrl] = React.useState<string | null>(null);

  const mFinalize = useMutation({
    mutationFn: async () => {
      const { code } = await SplitsService.finalize(id);
      const url = `${window.location.origin}/s/${code}`;
      setShareUrl(url);
      return url;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['split-preview', id] }),
  });

  if (isLoading) return <div className="p-4">Loading split…</div>;
  if (error || !data) return <div className="p-4 text-red-500">Couldn’t load split.</div>;

  const total = data.participants.reduce((s, p) => s + p.total, 0);

  return (
    <main className="p-4 space-y-4">
      <header className="rounded-2xl border border-white/10 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Split session</h1>
          <div className="text-sm px-2 py-1 rounded bg-white/10">
            {data.participants.length} participants
          </div>
        </div>
        <div className="mt-2 text-sm text-white/70">Total: ${total.toFixed(2)}</div>
      </header>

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

      {!shareUrl ? (
        <button
          className="w-full rounded-xl bg-emerald-600/90 px-4 py-3 disabled:opacity-60"
          onClick={() => mFinalize.mutate()}
          disabled={mFinalize.isPending}
        >
          {mFinalize.isPending ? 'Generating link…' : 'Generate share link'}
        </button>
      ) : (
        <div className="space-y-2">
          <div className="text-sm text-white/70">Share this link</div>
          <div className="flex gap-2">
            <input
              readOnly
              value={shareUrl}
              className="flex-1 bg-transparent border border-white/10 rounded-lg px-3 py-2"
            />
            <button
              className="rounded-lg bg-white/10 px-3"
              onClick={() => navigator.clipboard.writeText(shareUrl)}
            >
              Copy
            </button>
          </div>
          <button
            className="w-full rounded-xl bg-white/10 px-4 py-3"
            onClick={() => router.replace(shareUrl)}
          >
            Open share view
          </button>
        </div>
      )}
    </main>
  );
}
