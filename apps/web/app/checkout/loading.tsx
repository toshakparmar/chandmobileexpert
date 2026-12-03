import React from "react";

export default function CheckoutLoading() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
      <div className="w-10 h-10 border-3 border-accent border-t-transparent rounded-full animate-spin" />
      <p className="text-xs text-muted-foreground animate-pulse">Initializing secure checkout...</p>
    </div>
  );
}
