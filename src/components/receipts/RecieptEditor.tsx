'use client';

import { useReceipt } from '@/hooks/receipt/useReceipt';
import { ReceiptItemsService, ReceiptsService } from '@/lib/services';
import type { EditableItem } from '@/types/components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import EditableRow from './EditableRow';

/**
 * ReceiptEditor Component - Full-featured receipt editing interface
 * Provides comprehensive editing capabilities for receipt items and totals
 * Features inline editing, item management, and totals calculation
 */
export default function ReceiptEditor({ id }: { id: string }) {
  const queryClient = useQueryClient();
  // Fetch receipt data for editing
  const { data, isLoading, error } = useReceipt(id);

  // Mutation for creating new receipt items
  const mCreate = useMutation({
    mutationFn: (p: { label: string; qty: number; unitPrice: number }) =>
      ReceiptItemsService.createItem(id, { ...p, position: (data?.items.length ?? 0) + 1 }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['receipt', id] }),
  });

  // Mutation for updating existing receipt items
  const mUpdate = useMutation({
    mutationFn: (p: EditableItem) =>
      ReceiptItemsService.updateItem(id, p.id, {
        label: p.label,
        qty: p.qty,
        unitPrice: p.unitPrice,
        position: p.position,
        version: p.version,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['receipt', id] }),
  });

  // Mutation for deleting receipt items
  const mDelete = useMutation({
    mutationFn: (p: { itemId: string; version: number }) =>
      ReceiptItemsService.deleteItem(id, p.itemId, p.version),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['receipt', id] }),
  });

  // Mutation for updating receipt totals
  const mTotals = useMutation({
    mutationFn: (dto: {
      subTotal?: number | null;
      tax?: number | null;
      tip?: number | null;
      total?: number | null;
    }) => ReceiptsService.updateTotals(id, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['receipt', id] }),
  });

  // Draft state for new item creation
  const [draftNew, setDraftNew] = useState({ label: '', qty: 1, unitPrice: 0 });

  // Local state for editing totals with safe defaults
  const [totalsDraft, setTotalsDraft] = useState<{
    subTotal: number | null;
    tax: number | null;
    tip: number | null;
    total: number | null;
  }>({ subTotal: null, tax: null, tip: null, total: null });

  // Sync totals draft with server data when it changes
  useEffect(() => {
    if (!data) return;
    setTotalsDraft({
      subTotal: data.subTotal ?? null,
      tax: data.tax ?? null,
      tip: data.tip ?? null,
      total: data.total ?? null,
    });
  }, [data]);

  function setNum<K extends keyof typeof totalsDraft>(k: K, v: string) {
    const n = v.trim() === '' ? null : Number(v);
    setTotalsDraft((prev) => ({
      ...prev,
      [k]: Number.isFinite(n as number) ? (n as number) : null,
    }));
  }

  // ---- Now it’s safe to return early (hooks already declared)
  if (isLoading) return <div className="p-4">Loading…</div>;
  if (error || !data) return <div className="p-4 text-red-500">Failed to load.</div>;

  const itemsSubtotal = data.items.reduce((s, it) => s + it.qty * it.unitPrice, 0);
  const total = data.total ?? itemsSubtotal;

  return (
    <div className="p-4 space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Receipt</h1>
        <div className="text-white/70">
          ${total.toFixed(2)} • {data.status}
        </div>
      </header>

      {'discrepancy' in data && data.discrepancy != null && Math.abs(data.discrepancy) > 0.009 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm">
          ⚠️ Discrepancy: ${data.discrepancy!.toFixed(2)}
        </div>
      )}

      {/* Totals editor */}
      <section className="rounded-xl bg-white/5 p-3 flex flex-wrap gap-3 items-end">
        <label className="flex flex-col text-xs">
          Subtotal
          <input
            className="mt-1 w-28 bg-transparent border border-white/10 rounded-lg px-2 py-1 text-right"
            value={totalsDraft.subTotal ?? ''}
            onChange={(e) => setNum('subTotal', e.target.value)}
            inputMode="decimal"
          />
        </label>
        <label className="flex flex-col text-xs">
          Tax
          <input
            className="mt-1 w-24 bg-transparent border border-white/10 rounded-lg px-2 py-1 text-right"
            value={totalsDraft.tax ?? ''}
            onChange={(e) => setNum('tax', e.target.value)}
            inputMode="decimal"
          />
        </label>
        <label className="flex flex-col text-xs">
          Tip
          <input
            className="mt-1 w-24 bg-transparent border border-white/10 rounded-lg px-2 py-1 text-right"
            value={totalsDraft.tip ?? ''}
            onChange={(e) => setNum('tip', e.target.value)}
            inputMode="decimal"
          />
        </label>
        <label className="flex flex-col text-xs">
          Total
          <input
            className="mt-1 w-28 bg-transparent border border-white/10 rounded-lg px-2 py-1 text-right"
            value={totalsDraft.total ?? ''}
            onChange={(e) => setNum('total', e.target.value)}
            inputMode="decimal"
          />
        </label>

        <button
          className="ml-auto px-3 py-1 rounded-lg bg-emerald-600/80 disabled:opacity-50"
          disabled={mTotals.isPending}
          onClick={() => mTotals.mutate(totalsDraft)}
        >
          Save totals
        </button>
      </section>

      <table className="w-full text-sm border-separate border-spacing-y-2">
        <thead className="text-white/60">
          <tr>
            <th className="text-left">Item</th>
            <th className="text-right">Qty</th>
            <th className="text-right">Price</th>
            <th className="text-right">Line</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {data.items.map((it) => (
            <EditableRow
              key={it.id}
              item={it}
              onSave={(draft) => mUpdate.mutate(draft)}
              onDelete={() => mDelete.mutate({ itemId: it.id, version: it.version })}
            />
          ))}
          {/* Add new row */}
          <tr className="bg-white/5 rounded-xl">
            <td className="p-2">
              <input
                className="w-full bg-transparent border border-white/10 rounded-lg px-2 py-1"
                placeholder="Add item…"
                value={draftNew.label}
                onChange={(e) => setDraftNew({ ...draftNew, label: e.target.value })}
              />
            </td>
            <td className="p-2 text-right">
              <input
                className="w-20 text-right bg-transparent border border-white/10 rounded-lg px-2 py-1"
                type="number"
                step="0.01"
                value={draftNew.qty}
                onChange={(e) => setDraftNew({ ...draftNew, qty: Number(e.target.value) })}
              />
            </td>
            <td className="p-2 text-right">
              <input
                className="w-24 text-right bg-transparent border border-white/10 rounded-lg px-2 py-1"
                type="number"
                step="0.01"
                value={draftNew.unitPrice}
                onChange={(e) => setDraftNew({ ...draftNew, unitPrice: Number(e.target.value) })}
              />
            </td>
            <td className="p-2 text-right opacity-60">
              ${(draftNew.qty * draftNew.unitPrice).toFixed(2)}
            </td>
            <td className="p-2 text-right">
              <button
                className="px-3 py-1 rounded-lg bg-emerald-600/80 disabled:opacity-50"
                disabled={!draftNew.label.trim()}
                onClick={() => {
                  mCreate.mutate(draftNew, {
                    onSuccess: () => setDraftNew({ label: '', qty: 1, unitPrice: 0 }),
                  });
                }}
              >
                Add
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <footer className="flex justify-end text-sm text-white/70">
        <div className="rounded-xl bg-white/5 px-3 py-2">
          Items: ${itemsSubtotal.toFixed(2)}
          {data.total != null ? ` • Total: $${(data.total ?? itemsSubtotal).toFixed(2)}` : ''}
        </div>
      </footer>
    </div>
  );
}
