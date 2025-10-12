/**
 * SkeletonHeader Component - Loading placeholder for receipt header
 * Shows animated placeholders for title, timestamp, and status badge
 */
export function SkeletonHeader() {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        {/* Receipt title placeholder */}
        <div className="h-4 w-24 bg-muted animate-pulse rounded" />
        {/* Timestamp placeholder */}
        <div className="h-3 w-40 bg-muted animate-pulse rounded" />
      </div>
      {/* Status badge placeholder */}
      <div className="h-6 w-28 bg-muted animate-pulse rounded-full" />
    </div>
  );
}

/**
 * SkeletonItems Component - Loading placeholder for receipt items list
 * Shows animated placeholders for multiple receipt items
 */
export function SkeletonItems() {
  return (
    <div className="space-y-2">
      {/* Generate 4 skeleton item placeholders */}
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-16 rounded-xl border bg-muted/30 animate-pulse" />
      ))}
    </div>
  );
}
