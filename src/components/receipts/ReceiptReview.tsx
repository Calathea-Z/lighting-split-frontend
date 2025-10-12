'use client';

import { useReceipt } from '@/hooks/receipt/useReceipt';
import { useSplitsByReceipt } from '@/hooks/splits/useSplitsByReceipt';
import { ReceiptItemsService, ReceiptsService } from '@/lib/services';
import type { EditDraft, PillProps } from '@/types/components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * ReceiptReview Component - Receipt review interface
 * Provides a full-screen receipt view with sticky header, item editing, and split functionality
 * Features bottom sheet editing and floating action button for navigation
 */
export default function ReceiptReview({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  // Fetch receipt data.
  const { data, isLoading, error } = useReceipt(id);
  // Fetch active splits for this receipt
  const { data: activeSplits, isLoading: splitsLoading } = useSplitsByReceipt(id);

  // Mutation for updating individual receipt items
  const mUpdate = useMutation({
    mutationFn: (p: EditDraft) =>
      ReceiptItemsService.updateItem(id, p.id, {
        label: p.label,
        qty: p.qty,
        unitPrice: p.unitPrice,
        position: p.position,
        version: p.version,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['receipt', id] }),
  });

  // Mutation for updating receipt totals (subtotal, tax, tip, total)
  const mTotals = useMutation({
    mutationFn: (dto: {
      subTotal?: number | null;
      tax?: number | null;
      tip?: number | null;
      total?: number | null;
    }) => ReceiptsService.updateTotals(id, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['receipt', id] }),
  });

  // Bottom sheet modal state for editing items
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<EditDraft | null>(null);

  // Clear draft when bottom sheet closes
  useEffect(() => {
    if (!open) setDraft(null);
  }, [open]);

  // Handle loading and error states
  if (isLoading) return <div className="p-4">Loading…</div>;
  if (error || !data) return <div className="p-4 text-red-500">Couldn't load receipt.</div>;

  // Calculate totals for display
  const itemsSubtotal = data.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  const total = data.total ?? itemsSubtotal;

  return (
    <div className="pb-24">
      {/* Space for floating action button */}

      {/* Sticky header with receipt summary */}
      <div className="sticky top-0 z-10 backdrop-blur bg-black/50">
        <div className="px-4 pt-3 pb-2">
          {/* Receipt title and total */}
          <div className="flex items-baseline justify-between">
            <h1 className="text-lg font-semibold">Receipt</h1>
            <span className="text-base">${total.toFixed(2)}</span>
          </div>

          {/* Discrepancy warning if totals don't match items */}
          {'discrepancy' in data &&
            data.discrepancy != null &&
            Math.abs(data.discrepancy) > 0.009 && (
              <div className="mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs">
                ⚠️ Discrepancy {data.discrepancy! > 0 ? 'under' : 'over'} by $
                {Math.abs(data.discrepancy!).toFixed(2)}
              </div>
            )}

          {/* Totals breakdown with save button */}
          <div className="mt-2 flex gap-2 text-xs text-white/70">
            <Pill label="Subtotal" value={data.subTotal ?? itemsSubtotal} />
            <Pill label="Tax" value={data.tax ?? 0} />
            <Pill label="Tip" value={data.tip ?? 0} />
            <button
              className="ml-auto rounded-lg bg-white/10 px-2 py-1"
              onClick={() => mTotals.mutate({ total })} // Quick recalculation save
              title="Save totals"
            >
              Save totals
            </button>
          </div>
        </div>
      </div>
      {/* Items list - tap to edit */}
      <ul className="px-4 space-y-2 mt-3">
        {data.items.map((it) => {
          const line = it.qty * it.unitPrice;
          return (
            <li
              key={it.id}
              className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 active:scale-[.99]"
              onClick={() => {
                setDraft(it); // Set item for editing
                setOpen(true); // Open bottom sheet
              }}
            >
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  {/* Item name */}
                  <div className="truncate">{it.label}</div>
                  {/* Quantity and unit price */}
                  <div className="text-xs text-white/60">
                    {it.qty} × ${it.unitPrice.toFixed(2)}
                  </div>
                </div>
                {/* Line total */}
                <div className="text-base">${line.toFixed(2)}</div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Active Splits Section */}
      {!splitsLoading && activeSplits && activeSplits.length > 0 && (
        <div className="px-4 mt-6 space-y-3">
          <h3 className="text-sm font-medium text-white/80">Active Splits</h3>
          <div className="space-y-2">
            {activeSplits.map((split) => {
              // Determine the link based on split status
              // If finalized and has share code, link to owner's split management page
              // Otherwise, link to the split session page
              const linkHref = split.isFinalized ? `/splits/${split.id}` : `/splits/${split.id}`;

              return (
                <Link
                  key={split.id}
                  href={linkHref}
                  className="block rounded-xl border border-white/10 bg-white/5 p-3 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">{split.name}</div>
                      <div className="text-xs text-white/60">
                        {new Date(split.updatedAt).toLocaleString()}
                      </div>
                      <div className="text-xs text-white/40 mt-1">
                        {split.isFinalized
                          ? split.hasShareCode
                            ? 'Click to manage sharing & view payments'
                            : 'Click to generate share link'
                          : 'Click to continue editing'}
                      </div>
                    </div>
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
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Floating action button to start split */}
      <button
        className="fixed bottom-5 left-1/2 -translate-x-1/2 rounded-full px-5 py-3 bg-emerald-600/90 text-sm shadow-xl"
        onClick={() => router.push(`/splits/start?receiptId=${id}`)}
      >
        Split this receipt
      </button>
      {/* Bottom sheet modal for editing items */}
      {open && draft && (
        <div className="fixed inset-0 z-20">
          {/* Backdrop - click to close */}
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          {/* Bottom sheet content */}
          <div className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-zinc-900 p-4 shadow-2xl">
            <div className="mx-auto max-w-md space-y-3">
              {/* Drag handle */}
              <div className="h-1.5 w-10 mx-auto rounded-full bg-white/20" />
              <div className="text-center text-sm opacity-80">Edit item</div>

              {/* Item name input */}
              <label className="block text-xs">
                Name
                <input
                  className="mt-1 w-full bg-transparent border border-white/10 rounded-lg px-3 py-2"
                  value={draft.label}
                  onChange={(e) => setDraft({ ...draft, label: e.target.value })}
                />
              </label>

              {/* Quantity and price inputs */}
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

              {/* Line total and action buttons */}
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

/**
 * Pill Component - Small badge for displaying totals
 * Used in the sticky header to show subtotal, tax, and tip values
 */
function Pill({ label, value }: PillProps) {
  return (
    <div className="rounded-lg bg-white/5 px-2 py-1">
      {label}: ${value.toFixed(2)}
    </div>
  );
}
