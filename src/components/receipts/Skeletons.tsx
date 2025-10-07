export function SkeletonHeader() {
  return (
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <div className="h-4 w-24 bg-muted animate-pulse rounded" />
        <div className="h-3 w-40 bg-muted animate-pulse rounded" />
      </div>
      <div className="h-6 w-28 bg-muted animate-pulse rounded-full" />
    </div>
  );
}
export function SkeletonItems() {
  return (
    <div className="space-y-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-16 rounded-xl border bg-muted/30 animate-pulse" />
      ))}
    </div>
  );
}
