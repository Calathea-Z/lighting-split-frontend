import type { MaybeNum, TotalsBarProps } from '@/types/components';

/**
 * TotalsBar Component - Receipt totals breakdown with discrepancy detection
 * Displays subtotal, tax, tip, and total with proper formatting
 * Shows warning when calculated totals don't match item totals
 */
export default function TotalsBar(p: TotalsBarProps) {
  // Format numbers with currency symbol or dash for null values
  const fmt = (v: MaybeNum) => (v == null ? '—' : `$${v.toFixed(2)}`);

  // Helper to render a totals row
  const row = (label: string, val: MaybeNum) => (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{fmt(val)}</span>
    </div>
  );

  // Check if there's a discrepancy between items and totals
  const hasDisc = (p.discrepancy ?? 0) !== 0;

  return (
    <section className="rounded-2xl border p-4 space-y-2 shadow-sm">
      {/* Individual totals breakdown */}
      {row('Subtotal', p.subTotal)}
      {row('Tax', p.tax)}
      {row('Tip', p.tip)}

      {/* Separator line */}
      <hr className="my-1" />

      {/* Total amount (highlighted) */}
      <div className="flex justify-between text-base">
        <span className="font-semibold">Total</span>
        <span className="font-bold">{fmt(p.total)}</span>
      </div>

      {/* Discrepancy warning if totals don't match items */}
      {hasDisc && (
        <p className="text-xs text-amber-600 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2">
          Discrepancy detected vs items ({(p.discrepancy ?? 0).toFixed(2)}). Review items or totals.
        </p>
      )}
    </section>
  );
}
