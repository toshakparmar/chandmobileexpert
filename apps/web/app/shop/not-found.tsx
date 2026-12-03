import React from "react";
import Link from "next/link";
import { PackageX, ArrowLeft } from "lucide-react";

export default function ShopNotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-muted text-muted-foreground flex items-center justify-center mb-6">
        <PackageX className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-foreground mb-2">Category or Products Not Found</h2>
      <p className="text-sm text-muted-foreground max-w-md mb-8">
        The catalog category or product range you are looking for does not exist or has been moved.
      </p>
      <Link
        href="/shop"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm bg-accent text-accent-foreground hover:opacity-90 transition-opacity"
      >
        <ArrowLeft className="w-4 h-4" />
        View All Accessories
      </Link>
    </div>
  );
}
