'use client';
import { useReceipt } from '@/hooks/receipt/useReceipt';
import ItemsList from './ItemsList';
import ReceiptStatusBadge from './RecieptStatusBadge';
import { SkeletonHeader, SkeletonItems } from './Skeletons';
import TotalsBar from './TotalsBar';

/**
 * ReceiptDetailClient Component - Desktop-optimized receipt detail view
 * Provides a clean, structured layout for viewing receipt information
 * Features sticky header, totals breakdown, and item list with loading states
 */
export default function ReceiptDetailClient({ id }: { id: string }) {
  // Fetch receipt data with comprehensive error handling
  const { data: r, isLoading, isError, error } = useReceipt(id);

  // Show loading skeleton while fetching data
  if (isLoading)
    return (
      <div className="p-4 space-y-4 max-w-screen-sm mx-auto">
        <SkeletonHeader />
        <SkeletonItems />
      </div>
    );

  // Show error state if fetch failed
  if (isError)
    return (
      <div className="p-4 max-w-screen-sm mx-auto text-sm">
        <p className="text-red-500 font-medium">Couldn't load receipt.</p>
        <p className="text-muted-foreground">{String(error)}</p>
      </div>
    );

  // Show not found if no data
  if (!r) return <div className="p-4 max-w-screen-sm mx-auto">No receipt found.</div>;

  return (
    <div className="pb-24 max-w-screen-sm mx-auto">
      {/* Sticky header with receipt info and status */}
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

      {/* Main content with totals and items */}
      <main className="p-4 space-y-4">
        {/* Totals breakdown with discrepancy detection */}
        <TotalsBar
          subTotal={r.subTotal}
          tax={r.tax}
          tip={r.tip}
          total={r.total}
          computedItemsSubtotal={r.computedItemsSubtotal}
          baselineSubtotal={r.baselineSubtotal}
          discrepancy={r.discrepancy}
        />
        {/* Items list with sorting and metadata */}
        <ItemsList items={r.items ?? []} />
      </main>
    </div>
  );
}
