"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, ArrowLeft } from "lucide-react";

export default function CheckoutError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Checkout page error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center mb-6">
        <AlertCircle className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-foreground mb-2">Checkout Encountered an Issue</h2>
      <p className="text-sm text-muted-foreground max-w-md mb-8">
        We could not complete or initialize your checkout session. Your cart items are preserved.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm bg-accent text-accent-foreground hover:opacity-90 transition-opacity cursor-pointer shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
          Reload Checkout
        </button>
        <Link
          href="/cart"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm border border-border bg-card text-foreground hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Cart
        </Link>
      </div>
    </div>
  );
}
