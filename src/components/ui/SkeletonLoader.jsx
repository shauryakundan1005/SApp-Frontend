export function VideoCardSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="aspect-video w-full rounded-xl skeleton-shimmer" />
      <div className="flex gap-3">
        <div className="h-9 w-9 shrink-0 rounded-full skeleton-shimmer" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-5/6 rounded-md skeleton-shimmer" />
          <div className="h-3 w-3/5 rounded-md skeleton-shimmer" />
          <div className="h-3 w-2/5 rounded-md skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}

export default function SkeletonLoader({ count = 8, variant = "grid" }) {
  if (variant === "list") {
    return (
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="flex gap-4 rounded-xl bg-[#171521] p-3">
            <div className="aspect-video w-44 shrink-0 rounded-lg skeleton-shimmer" />
            <div className="flex-1 space-y-2.5 py-1">
              <div className="h-4 w-3/4 rounded skeleton-shimmer" />
              <div className="h-3 w-1/3 rounded skeleton-shimmer" />
              <div className="h-3 w-1/2 rounded skeleton-shimmer" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <VideoCardSkeleton key={i} />
      ))}
    </div>
  );
}
