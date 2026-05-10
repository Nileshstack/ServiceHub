export function ServiceCardSkeleton() {
  return (
    <div className="rounded-3xl border border-slate-200/70 dark:border-slate-800 overflow-hidden shadow-md">
      <div className="h-52 shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-5 w-2/3 shimmer" />
        <div className="h-3 w-full shimmer" />
        <div className="h-3 w-5/6 shimmer" />
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <ServiceCardSkeleton key={i} />
      ))}
    </div>
  );
}
