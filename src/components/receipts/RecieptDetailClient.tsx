'use client';
import { useReceipt } from '@/hooks/receipt/useReceipt';
import ItemsList from './ItemsList';
import ReceiptStatusBadge from './RecieptStatusBadge';
import { SkeletonHeader, SkeletonItems } from './Skeletons';
import TotalsBar from './TotalsBar';

export default function ReceiptDetailClient({ id }: { id: string }) {
  const { data: r, isLoading, isError, error } = useReceipt(id);

  if (isLoading)
    return (
      <div className="p-4 space-y-4 max-w-screen-sm mx-auto">
        <SkeletonHeader />
        <SkeletonItems />
      </div>
    );

  if (isError)
    return (
      <div className="p-4 max-w-screen-sm mx-auto text-sm">
        <p className="text-red-500 font-medium">Couldn’t load receipt.</p>
        <p className="text-muted-foreground">{String(error)}</p>
      </div>
    );

  if (!r) return <div className="p-4 max-w-screen-sm mx-auto">No receipt found.</div>;

  return (
    <div className="pb-24 max-w-screen-sm mx-auto">
      <header className="p-4 sticky top-0 bg-background/80 backdrop-blur z-10 border-b">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold truncate">Receipt</h1>
            <p className="text-xs text-muted-foreground">
              Updated {new Date(r.updatedAt).toLocaleString()}
            </p>
          </div>
          <ReceiptStatusBadge status={r.status} needsReview={r.needsReview} />
        </div>
      </header>

      <main className="p-4 space-y-4">
        <TotalsBar
          subTotal={r.subTotal}
          tax={r.tax}
          tip={r.tip}
          total={r.total}
          computedItemsSubtotal={r.computedItemsSubtotal}
          baselineSubtotal={r.baselineSubtotal}
          discrepancy={r.discrepancy}
        />
        <ItemsList items={r.items ?? []} />
      </main>
    </div>
  );
}
