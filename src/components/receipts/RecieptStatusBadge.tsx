import type { ReceiptStatus } from '@/types/receipt';

/**
 * ReceiptStatusBadge Component - Visual status indicator for receipts
 * Displays the current processing status with color-coded styling
 * Shows additional "needs review" indicator when manual review is required
 */
export default function ReceiptStatusBadge({
  status,
  needsReview,
}: {
  status: ReceiptStatus; // Current processing status
  needsReview: boolean; // Whether manual review is needed
}) {
  // Color mapping for different receipt statuses
  const map: Record<ReceiptStatus, string> = {
    PendingParse: 'bg-amber-500/15 text-amber-600 border-amber-500/30',
    Parsed: 'bg-sky-500/15 text-sky-600 border-sky-500/30',
    Success: 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30',
    Partial: 'bg-blue-500/15 text-blue-600 border-blue-500/30',
    Failed: 'bg-rose-500/15 text-rose-600 border-rose-500/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs border ${map[status]}`}
    >
      {/* Main status text */}
      <span className="font-medium">{status}</span>
      {/* Additional review indicator */}
      {needsReview && (
        <span className="text-[10px] px-2 py-0.5 bg-amber-500/10 rounded-full">Needs review</span>
      )}
    </span>
  );
}
