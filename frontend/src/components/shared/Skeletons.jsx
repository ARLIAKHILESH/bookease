export function ServiceCardSkeleton() {
  return (
    <div className="card">
      <div className="aspect-[4/3] skeleton rounded-lg mb-4" />
      <div className="skeleton h-4 w-3/4 mb-2" />
      <div className="skeleton h-3 w-1/2 mb-3" />
      <div className="skeleton h-4 w-1/4" />
    </div>
  );
}

export function BookingRowSkeleton() {
  return (
    <div className="flex gap-4 p-4 border-b border-gray-100">
      <div className="skeleton w-16 h-16 rounded-lg shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-1/2" />
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-3 w-1/4" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="card space-y-2">
      <div className="skeleton h-3 w-1/2" />
      <div className="skeleton h-8 w-1/3" />
    </div>
  );
}
