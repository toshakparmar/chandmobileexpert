import React from "react";

export default function ProductLoading() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
      {/* Breadcrumb Skeleton */}
      <div className="h-4 w-48 bg-muted rounded mb-8" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Gallery Skeleton */}
        <div className="space-y-4">
          <div className="aspect-square bg-muted rounded-2xl w-full" />
          <div className="flex gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="w-20 h-20 bg-muted rounded-xl shrink-0" />
            ))}
          </div>
        </div>

        {/* Info Skeleton */}
        <div className="space-y-6">
          <div className="h-5 w-24 bg-muted rounded" />
          <div className="h-8 w-3/4 bg-muted rounded" />
          <div className="h-6 w-32 bg-muted rounded" />
          <div className="h-10 w-44 bg-muted rounded" />
          <div className="h-24 bg-muted rounded-xl" />
          <div className="h-12 w-full bg-muted rounded-xl" />
        </div>
      </div>
    </div>
  );
}
