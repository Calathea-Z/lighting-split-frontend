'use client';

import { useReceipt } from '@/hooks/receipt/useReceipt';
import { ReceiptItemsService, ReceiptsService } from '@/lib/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type EditDraft = {
  id: string;
  label: string;
  qty: number;
  unitPrice: number;
  position: number;
  version: number;
};

export default function ReceiptReview({ id }: { id: string }) {
  const qc = useQueryClient();
  const router = useRouter();
  const { data, isLoading, error } = useReceipt(id);

  const mUpdate = useMutation({
    mutationFn: (p: EditDraft) =>
      ReceiptItemsService.updateItem(id, p.id, {
        label: p.label,
        qty: p.qty,
        unitPrice: p.unitPrice,
        position: p.position,
        version: p.version,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['receipt', id] }),
  });

  const mTotals = useMutation({
    mutationFn: (dto: {
      subTotal?: number | null;
      tax?: number | null;
      tip?: number | null;
      total?: number | null;
    }) => ReceiptsService.updateTotals(id, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['receipt', id] }),
  });

  // bottom-sheet state
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<EditDraft | null>(null);

  useEffect(() => {
    if (!open) setDraft(null);
  }, [open]);

  if (isLoading) return <div className="p-4">Loading…</div>;
  if (error || !data) return <div className="p-4 text-red-500">Couldn’t load receipt.</div>;

  const itemsSubtotal = data.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  const total = data.total ?? itemsSubtotal;

  return (
    <div className="pb-24">
      {' '}
      {/* space for floating button */}
      {/* Sticky summary */}
      <div className="sticky top-0 z-10 backdrop-blur bg-black/50">
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-baseline justify-between">
            <h1 className="text-lg font-semibold">Receipt</h1>
            <span className="text-base">${total.toFixed(2)}</span>
          </div>
          {'discrepancy' in data &&
            data.discrepancy != null &&
            Math.abs(data.discrepancy) > 0.009 && (
              <div className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs">
                ⚠️ Discrepancy {data.discrepancy! > 0 ? 'under' : 'over'} by $
                {Math.abs(data.discrepancy!).toFixed(2)}
              </div>
            )}
          <div className="mt-2 flex gap-2 text-xs text-white/70">
            <Pill label="Subtotal" value={data.subTotal ?? itemsSubtotal} />
            <Pill label="Tax" value={data.tax ?? 0} />
            <Pill label="Tip" value={data.tip ?? 0} />
            <button
              className="ml-auto rounded-lg bg-white/10 px-2 py-1"
              onClick={() => mTotals.mutate({ total })} // quick recalculation save if needed
              title="Save totals"
            >
              Save totals
            </button>
          </div>
        </div>
      </div>
      {/* Items list (tap to edit) */}
      <ul className="px-4 space-y-2 mt-3">
        {data.items.map((it) => {
          const line = it.qty * it.unitPrice;
          return (
            <li
              key={it.id}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 active:scale-[.99]"
              onClick={() => {
                setDraft(it);
                setOpen(true);
              }}
            >
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <div className="truncate">{it.label}</div>
                  <div className="text-xs text-white/60">
                    {it.qty} × ${it.unitPrice.toFixed(2)}
                  </div>
                </div>
                <div className="text-base">${line.toFixed(2)}</div>
              </div>
            </li>
          );
        })}
      </ul>
      {/* Floating Split CTA (wired next step) */}
      <button
        className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-full px-5 py-3 bg-emerald-600/90 text-sm shadow-xl"
        onClick={() => router.push(`/splits/start?receiptId=${id}`)}
      >
        Split this receipt
      </button>
      {/* Bottom Sheet Editor */}
      {open && draft && (
        <div className="fixed inset-0 z-20">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-zinc-900 p-4 shadow-2xl">
            <div className="mx-auto max-w-md space-y-3">
              <div className="h-1.5 w-10 mx-auto rounded-full bg-white/20" />
              <div className="text-center text-sm opacity-80">Edit item</div>

              <label className="block text-xs">
                Name
                <input
                  className="mt-1 w-full bg-transparent border border-white/10 rounded-lg px-3 py-2"
                  value={draft.label}
                  onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                />
              </label>

              <div className="flex gap-3">
                <label className="flex-1 text-xs">
                  Qty
                  <input
                    className="mt-1 w-full text-right bg-transparent border border-white/10 rounded-lg px-3 py-2"
                    type="number"
                    step="0.01"
                    value={draft.qty}
                    onChange={(e) => setDraft({ ...draft, qty: Number(e.target.value) })}
                  />
                </label>
                <label className="flex-1 text-xs">
                  Price
                  <input
                    className="mt-1 w-full text-right bg-transparent border border-white/10 rounded-lg px-3 py-2"
                    type="number"
                    step="0.01"
                    value={draft.unitPrice}
                    onChange={(e) => setDraft({ ...draft, unitPrice: Number(e.target.value) })}
                  />
                </label>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm text-white/70">
                  Line: ${(draft.qty * draft.unitPrice).toFixed(2)}
                </div>
                <div className="space-x-2">
                  <button
                    className="rounded-lg bg-white/10 px-3 py-2"
                    onClick={() => setOpen(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className="rounded-lg bg-emerald-600/90 px-3 py-2"
                    onClick={() => {
                      mUpdate.mutate(draft, { onSuccess: () => setOpen(false) });
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Pill({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-white/5 px-2 py-1">
      {label}: ${value.toFixed(2)}
    </div>
  );
}
