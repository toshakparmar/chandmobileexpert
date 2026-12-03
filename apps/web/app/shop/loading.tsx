import React from "react";

export default function ShopLoading() {
  return (
    <div className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 lg:px-6 2xl:px-10 py-6">
      {/* Top Header Skeleton */}
      <div className="animate-pulse space-y-3 mb-8">
        <div className="h-4 w-36 bg-muted rounded" />
        <div className="h-8 w-64 bg-muted rounded" />
      </div>

      <div className="flex gap-8">
        {/* Desktop Sidebar Skeleton */}
        <div className="hidden lg:block w-72 shrink-0 space-y-6">
          <div className="h-48 bg-muted rounded-2xl animate-pulse" />
          <div className="h-64 bg-muted rounded-2xl animate-pulse" />
        </div>

        {/* Product Grid Skeleton */}
        <div className="flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-3 space-y-3 animate-pulse">
                <div className="aspect-square bg-muted rounded-xl" />
                <div className="h-3 w-16 bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-3/4 bg-muted rounded" />
                <div className="h-5 w-24 bg-muted rounded pt-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
