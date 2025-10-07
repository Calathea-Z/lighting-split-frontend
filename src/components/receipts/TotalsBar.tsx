type MaybeNum = number | null | undefined;
type Props = {
  subTotal?: MaybeNum;
  tax?: MaybeNum;
  tip?: MaybeNum;
  total?: MaybeNum;
  computedItemsSubtotal?: MaybeNum;
  baselineSubtotal?: MaybeNum;
  discrepancy?: MaybeNum;
};

export default function TotalsBar(p: Props) {
  const fmt = (v: MaybeNum) => (v == null ? '—' : `$${v.toFixed(2)}`);
  const row = (label: string, val: MaybeNum) => (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{fmt(val)}</span>
    </div>
  );
  const hasDisc = (p.discrepancy ?? 0) !== 0;

  return (
    <section className="rounded-2xl border p-4 space-y-2 shadow-sm">
      {row('Subtotal', p.subTotal)}
      {row('Tax', p.tax)}
      {row('Tip', p.tip)}
      <hr className="my-1" />
      <div className="flex justify-between text-base">
        <span className="font-semibold">Total</span>
        <span className="font-bold">{fmt(p.total)}</span>
      </div>
      {hasDisc && (
        <p className="text-xs text-amber-600 bg-amber-500/10 border border-amber-500/20 rounded-lg p-2">
          Discrepancy detected vs items ({(p.discrepancy ?? 0).toFixed(2)}). Review items or totals.
        </p>
      )}
    </section>
  );
}
