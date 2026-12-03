import React from "react";

export default function OrdersLoading() {
  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 space-y-4 animate-pulse">
      <div className="h-8 w-48 bg-muted rounded mb-6" />
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="h-36 bg-muted rounded-2xl border border-border" />
      ))}
    </div>
  );
}
