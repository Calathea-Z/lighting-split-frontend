import type { ItemsListItem } from '@/types/components';

/**
 * ItemsList Component - Read-only display of receipt items
 * Shows items in a clean list format with details like quantity, price, and metadata
 * Automatically sorts items by position and handles empty states
 */
export default function ItemsList({ items }: { items: ItemsListItem[] }) {
  // Show empty state if no items
  if (!items?.length) {
    return <p className="text-sm text-muted-foreground">No items yet.</p>;
  }

  return (
    <ul className="space-y-2">
      {/* Sort items by position and render each item */}
      {items
        .sort((a, b) => a.position - b.position)
        .map((it) => (
          <li key={it.id} className="rounded-xl border p-3">
            {/* Main item content with name and details */}
            <div className="flex justify-between items-start">
              <div className="min-w-0">
                {/* Item name/label */}
                <p className="text-sm font-medium truncate">{it.label}</p>
                {/* Quantity and price details */}
                <p className="text-xs text-muted-foreground">
                  {it.qty} × ${it.unitPrice.toFixed(2)}
                  {it.unit ? ` / ${it.unit}` : ''}
                  {it.category ? ` · ${it.category}` : ''}
                </p>
                {/* Optional notes */}
                {it.notes && <p className="text-xs mt-1 line-clamp-2">{it.notes}</p>}
              </div>
              {/* Line total (quantity × unit price) */}
              <div className="text-sm font-semibold shrink-0 ml-3">${it.lineTotal.toFixed(2)}</div>
            </div>
            {/* System-generated indicator */}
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
