type Item = {
  id: string;
  label: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  position: number;
  isSystemGenerated: boolean;
  notes?: string | null;
  unit?: string | null;
  category?: string | null;
};
export default function ItemsList({ items }: { items: Item[] }) {
  if (!items?.length) {
    return <p className="text-sm text-muted-foreground">No items yet.</p>;
  }
  return (
    <ul className="space-y-2">
      {items
        .sort((a, b) => a.position - b.position)
        .map((it) => (
          <li key={it.id} className="rounded-xl border p-3">
            <div className="flex justify-between items-start">
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{it.label}</p>
                <p className="text-xs text-muted-foreground">
                  {it.qty} × ${it.unitPrice.toFixed(2)}
                  {it.unit ? ` / ${it.unit}` : ''}
                  {it.category ? ` · ${it.category}` : ''}
                </p>
                {it.notes && <p className="text-xs mt-1 line-clamp-2">{it.notes}</p>}
              </div>
              <div className="text-sm font-semibold shrink-0 ml-3">${it.lineTotal.toFixed(2)}</div>
            </div>
            {it.isSystemGenerated && (
              <div className="mt-2 text-[10px] inline-block px-2 py-0.5 rounded-full border bg-slate-500/10 text-slate-600">
                System-generated
              </div>
            )}
          </li>
        ))}
    </ul>
  );
}
