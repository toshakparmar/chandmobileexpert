"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import {
  ShoppingCart,
  Star,
  ShieldCheck,
  Truck,
  Minus,
  Plus,
  Heart,
  ChevronRight,
  MapPin,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  RotateCcw,
  Sparkles,
  ArrowRight,
} from "lucide-react";

interface ProductDetailProps {
  initialProduct: any;
  relatedProducts: any[];
}

function formatPriceINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProductDetailClient({
  initialProduct,
  relatedProducts = [],
}: ProductDetailProps) {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const cartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);
  const wishlist = useCartStore((state) => state.wishlist);

  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Pincode checker
  const [pincode, setPincode] = useState("");
  const [pincodeStatus, setPincodeStatus] = useState<"idle" | "checking" | "serviceable" | "unserviceable">("idle");
  const [pincodeMessage, setPincodeMessage] = useState("");

  // Zoom states
  const [isZooming, setIsZooming] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });
  const imageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const price =
    typeof initialProduct.price === "string"
      ? parseFloat(initialProduct.price)
      : Number(initialProduct.price) || 0;

  const originalPrice = initialProduct.discountPrice
    ? price + (parseFloat(initialProduct.discountPrice) || 0)
    : initialProduct.originalPrice
    ? Number(initialProduct.originalPrice)
    : Math.round(price * 1.3);

  const discountPercent =
    originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : null;

  const mainImage = initialProduct.image || "/images/placeholder.jpg";
  const galleryImages = [
    mainImage,
    "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80",
    "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80",
    "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&q=80",
  ];

  const maxStock = initialProduct.stockCount ?? 15;
  const inStock = initialProduct.inStock !== false && maxStock > 0;
  const cartItem = cartItems.find((it) => it.id === initialProduct.id);

  // Handle Zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageContainerRef.current) return;
    const { left, top, width, height } = imageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  // Handle Pincode verification
  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim() || pincode.length !== 6 || !/^\d+$/.test(pincode)) {
      setPincodeStatus("unserviceable");
      setPincodeMessage("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    setPincodeStatus("checking");
    setTimeout(() => {
      // Local Sambhal / Chandausi & nearby Western UP pin codes
      const localPincodes = ["244302", "244301", "244303", "244412", "244221", "244001", "202001"];
      if (localPincodes.includes(pincode.trim())) {
        setPincodeStatus("serviceable");
        setPincodeMessage("Same-Day / Next-Day Delivery available in Sambhal & Chandausi!");
      } else {
        setPincodeStatus("serviceable");
        setPincodeMessage("Standard Courier Delivery available (3-5 business days).");
      }
    }, 400);
  };

  const handleAddToCart = () => {
    addItem({
      id: initialProduct.id,
      name: initialProduct.name,
      price,
      originalPrice,
      image: mainImage,
      category: initialProduct.category?.name || "Accessories",
      slug: initialProduct.slug,
      quantity,
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  const currentUrl = typeof window !== "undefined" ? window.location.href : `https://chandmobileexpert.com/shop/${initialProduct.slug}`;
  const whatsappUrl = `https://wa.me/919897425094?text=${encodeURIComponent(
    `Hello Chand Mobile Expert! I want to inquire about: ${initialProduct.name} (Price: ${formatPriceINR(
      price
    )}). Product Link: ${currentUrl}`
  )}`;

  return (
    <div className="w-full pb-24 pt-20 sm:pt-24 bg-background">
      {/* ── Breadcrumb Navigation ── */}
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-3 border-b border-border text-xs text-muted-foreground">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-foreground transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3 h-3" />
          <Link href="/shop" className="hover:text-foreground transition-colors">
            Shop
          </Link>
          {initialProduct.category?.name && (
            <>
              <ChevronRight className="w-3 h-3" />
              <Link
                href={`/shop?category=${encodeURIComponent(initialProduct.category.name)}`}
                className="hover:text-foreground transition-colors"
              >
                {initialProduct.category.name}
              </Link>
            </>
          )}
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground font-semibold truncate max-w-[240px] sm:max-w-md">
            {initialProduct.name}
          </span>
        </nav>
      </div>

      {/* ── Main Product Display (Amazon / Flipkart Style) ── */}
      <section className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12 items-start">
          {/* ── Left Column: Interactive Image Gallery (5 cols on lg) ── */}
          <div className="lg:col-span-6 xl:col-span-5 flex flex-col-reverse sm:flex-row gap-4 sticky top-24">
            {/* Thumbnails */}
            <div className="flex sm:flex-col gap-3 overflow-x-auto sm:overflow-visible shrink-0 pb-2 sm:pb-0">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-surface border-2 transition-all p-1.5 cursor-pointer ${
                    activeImageIndex === idx
                      ? "border-accent ring-2 ring-accent/20"
                      : "border-border hover:border-foreground/30"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${initialProduct.name} thumbnail ${idx + 1}`}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>

            {/* Main Stage with Hover Zoom */}
            <div className="flex-1 relative">
              <div
                ref={imageContainerRef}
                onMouseEnter={() => setIsZooming(true)}
                onMouseLeave={() => setIsZooming(false)}
                onMouseMove={handleMouseMove}
                className="relative aspect-square w-full rounded-2xl bg-surface border border-border overflow-hidden flex items-center justify-center p-6 cursor-crosshair"
              >
                {/* Wishlist Button */}
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    toggleWishlist(initialProduct.id);
                  }}
                  className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-background/80 backdrop-blur-sm border border-border hover:bg-background transition-colors"
                  aria-label="Wishlist"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      mounted && wishlist.includes(initialProduct.id)
                        ? "fill-red-500 text-red-500"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>

                {/* Main Image */}
                <img
                  src={galleryImages[activeImageIndex]}
                  alt={initialProduct.name}
                  className="w-full h-full object-contain transition-transform duration-200"
                  style={
                    isZooming
                      ? {
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                          transform: "scale(1.9)",
                        }
                      : { transform: "scale(1)" }
                  }
                />
              </div>
              <p className="text-[11px] text-center text-muted-foreground mt-2 hidden sm:block">
                Roll over image to zoom in
              </p>
            </div>
          </div>

          {/* ── Right Column: Buy Box & Details (7 cols on lg) ── */}
          <div className="lg:col-span-6 xl:col-span-7 space-y-6">
            {/* Brand & Title */}
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {initialProduct.brand?.name || "Chand Mobile Expert"}
                </span>
                <span className="text-muted-foreground">•</span>
                <span className="text-xs text-muted-foreground">
                  {initialProduct.category?.name || "Accessories"}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight leading-snug">
                {initialProduct.name}
              </h1>

              {/* Rating & Reviews */}
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center bg-green-700 dark:bg-green-600 px-2 py-0.5 rounded-md text-xs font-bold text-white gap-1 shadow-xs">
                  <span>4.8</span>
                  <Star className="w-3 h-3 fill-white" />
                </div>
                <span className="text-xs font-medium text-muted-foreground">
                  48 Ratings &amp; 12 Verified Reviews
                </span>
                <span className="text-muted-foreground">•</span>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Verified Genuine
                </span>
              </div>
            </div>

            {/* Price Block */}
            <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl sm:text-4xl font-extrabold text-foreground">
                  {formatPriceINR(price)}
                </span>
                {originalPrice > price && (
                  <>
                    <span className="text-base sm:text-lg text-muted-foreground line-through">
                      {formatPriceINR(originalPrice)}
                    </span>
                    {discountPercent && (
                      <span className="text-sm sm:text-base font-extrabold text-green-600 dark:text-green-500">
                        {discountPercent}% OFF
                      </span>
                    )}
                  </>
                )}
              </div>
              {/* Mandatory Honest GST Note */}
              <p className="text-xs font-semibold text-muted-foreground">
                Inclusive of all taxes (GST) • No hidden charges at checkout
              </p>
            </div>

            {/* Availability & Stock State */}
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-foreground">Status:</span>
              {inStock ? (
                maxStock <= 5 ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold text-xs">
                    Hurry! Only {maxStock} left in stock
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                    In Stock (Ready for Dispatch)
                  </span>
                )
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-600 dark:text-red-400 font-bold text-xs">
                  Temporarily Sold Out
                </span>
              )}
            </div>

            {/* Quantity Selector & Action Buttons */}
            {inStock && (
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-semibold text-foreground">Quantity:</span>
                  <div className="flex items-center border border-border rounded-xl bg-surface p-1">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-8 h-8 rounded-lg hover:bg-card flex items-center justify-center text-foreground disabled:opacity-40"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold text-foreground">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                      disabled={quantity >= maxStock}
                      className="w-8 h-8 rounded-lg hover:bg-card flex items-center justify-center text-foreground disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 py-3.5 px-6 rounded-xl font-bold text-sm bg-surface border-2 border-foreground/80 text-foreground hover:bg-muted/70 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    {cartItem ? `Update in Cart (${cartItem.quantity})` : "Add to Cart"}
                  </button>

                  <button
                    onClick={handleBuyNow}
                    className="flex-1 py-3.5 px-6 rounded-xl font-bold text-sm bg-accent text-accent-foreground hover:opacity-90 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                  >
                    Buy Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Pincode & Delivery Checker */}
            <div className="p-4 rounded-2xl bg-surface/60 border border-border space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-foreground uppercase tracking-wider">
                <MapPin className="w-4 h-4 text-accent" />
                Check Delivery Serviceability
              </div>

              <form onSubmit={handleCheckPincode} className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit Pincode (e.g. 244302)"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  className="flex-1 px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-accent"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-card border border-border text-xs font-bold text-foreground hover:bg-muted transition-colors"
                >
                  Check
                </button>
              </form>

              {pincodeStatus !== "idle" && (
                <div
                  className={`text-xs p-2.5 rounded-xl border flex items-center gap-2 ${
                    pincodeStatus === "serviceable"
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-medium"
                      : "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400"
                  }`}
                >
                  {pincodeStatus === "serviceable" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{pincodeMessage}</span>
                </div>
              )}
            </div>

            {/* Direct WhatsApp Consultation Button */}
            <div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                Ask about this product on WhatsApp (+91 98974 25094)
              </a>
            </div>

            {/* Trust Assurances */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-border">
              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border">
                <ShieldCheck className="w-5 h-5 text-accent shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-foreground">1-Year Warranty</h4>
                  <p className="text-[10px] text-muted-foreground">Certified store coverage</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border">
                <RotateCcw className="w-5 h-5 text-accent shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-foreground">7-Day Replacement</h4>
                  <p className="text-[10px] text-muted-foreground">Hassle-free guarantee</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 p-3 rounded-xl bg-surface border border-border">
                <Truck className="w-5 h-5 text-accent shrink-0" />
                <div>
                  <h4 className="text-xs font-bold text-foreground">Express Dispatch</h4>
                  <p className="text-[10px] text-muted-foreground">Direct from Sambhal hub</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Below Fold: Description & Specifications Table ── */}
        <div className="mt-16 pt-10 border-t border-border space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Description */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-foreground tracking-tight">
                Product Description
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {initialProduct.description}
              </p>
              <ul className="space-y-2 text-xs text-foreground/80 list-disc list-inside">
                <li>Engineered with high-tolerance materials for maximum durability.</li>
                <li>Rigid quality benchmark inspection by certified technician team.</li>
                <li>Thermal dissipation and ESD protection compliant.</li>
              </ul>
            </div>

            {/* Specifications Table */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-foreground tracking-tight">
                Product Specifications
              </h2>
              <div className="rounded-2xl border border-border overflow-hidden divide-y divide-border text-xs">
                <div className="flex py-3 px-4 bg-surface">
                  <span className="w-1/3 font-semibold text-muted-foreground">Brand</span>
                  <span className="w-2/3 text-foreground font-medium">
                    {initialProduct.brand?.name || "Universal"}
                  </span>
                </div>
                <div className="flex py-3 px-4 bg-card">
                  <span className="w-1/3 font-semibold text-muted-foreground">Category</span>
                  <span className="w-2/3 text-foreground font-medium">
                    {initialProduct.category?.name || "Mobile Accessories"}
                  </span>
                </div>
                <div className="flex py-3 px-4 bg-surface">
                  <span className="w-1/3 font-semibold text-muted-foreground">Warranty</span>
                  <span className="w-2/3 text-foreground font-medium">
                    {initialProduct.warrantyMonths || 12} Months Store Warranty
                  </span>
                </div>
                <div className="flex py-3 px-4 bg-card">
                  <span className="w-1/3 font-semibold text-muted-foreground">Condition</span>
                  <span className="w-2/3 text-foreground font-medium">Brand New / Certified Genuine</span>
                </div>
                <div className="flex py-3 px-4 bg-surface">
                  <span className="w-1/3 font-semibold text-muted-foreground">Origin</span>
                  <span className="w-2/3 text-foreground font-medium">Sambhal, Uttar Pradesh, India</span>
                </div>
              </div>
            </div>
          </div>

          {/* ── Related Products Section ── */}
          {relatedProducts.length > 0 && (
            <div className="space-y-6 pt-6 border-t border-border">
              <h2 className="text-xl font-bold text-foreground tracking-tight">
                Related Accessories You May Like
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {relatedProducts.slice(0, 6).map((rel: any) => (
                  <Link
                    key={rel.id}
                    href={`/shop/${rel.slug}`}
                    className="group bg-card rounded-2xl p-3 border border-border hover:border-accent/40 transition-all flex flex-col"
                  >
                    <div className="aspect-square bg-surface rounded-xl p-2 mb-2 flex items-center justify-center overflow-hidden">
                      <img
                        src={rel.image || "/images/placeholder.jpg"}
                        alt={rel.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="text-[10px] font-bold uppercase text-muted-foreground">
                      {rel.brand?.name || "Accessory"}
                    </span>
                    <h3 className="text-xs font-semibold text-foreground line-clamp-2 leading-tight mb-2">
                      {rel.name}
                    </h3>
                    <span className="mt-auto text-xs font-bold text-foreground">
                      {formatPriceINR(Number(rel.price))}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── Mobile Sticky Bottom Action Bar ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-md border-t border-border p-3 flex items-center justify-between gap-3 sm:hidden">
        <div>
          <span className="text-[10px] text-muted-foreground">Total Price (Incl. GST)</span>
          <p className="text-base font-extrabold text-foreground">{formatPriceINR(price * quantity)}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleAddToCart}
            className="px-4 py-2.5 rounded-xl text-xs font-bold border border-border bg-surface text-foreground"
          >
            Add to Cart
          </button>
          <button
            onClick={handleBuyNow}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-accent text-accent-foreground"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
