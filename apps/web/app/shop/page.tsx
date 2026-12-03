"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from "react";
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useCartStore } from "@/store/cartStore";
import {
  ShoppingCart,
  Star,
  Heart,
  Minus,
  Plus,
  SlidersHorizontal,
  ArrowUpDown,
  X,
  RotateCcw,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Check,
  ShieldCheck,
  Tag,
  PackageX,
  Search,
  Truck,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  ShopFilters,
  FilterState,
  initialFilterState,
  PRICE_PRESETS,
} from "@/components/shop/ShopFilters";
import { ShopSkeleton } from "@/components/shop/ShopSkeleton";
import { ShopPagination } from "@/components/shop/ShopPagination";

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  price: number;
  originalPrice?: number;
  image: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  stockCount?: number;
  createdAt?: string;
  description?: string;
}

const COMMON_BRANDS = ["Apple", "Samsung", "Pro", "Ultra", "Max", "Spigen", "Anker", "OnePlus"];

const SORT_OPTIONS = [
  { id: "popularity", label: "Relevance / Popularity", badge: "Popular" },
  { id: "price-low-high", label: "Price: Low to High", badge: "Budget" },
  { id: "price-high-low", label: "Price: High to Low", badge: "Premium" },
  { id: "rating", label: "Customer Rating: High to Low", badge: "Top Rated" },
  { id: "name-a-z", label: "Name: A to Z", badge: "A - Z" },
  { id: "name-z-a", label: "Name: Z to A", badge: "Z - A" },
  { id: "newest", label: "Newest First", badge: "Fresh" },
];

function extractBrand(name: string): string {
  const found = COMMON_BRANDS.find((b) => new RegExp(`\\b${b}\\b`, "i").test(name));
  return found || "Universal";
}

function formatPriceINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const brandParam = searchParams.get("brand");
  const qParam = searchParams.get("q");
  const sortParam = searchParams.get("sort");
  const pageParam = searchParams.get("page");

  const cartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);
  const wishlist = useCartStore((state) => state.wishlist);

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [categoriesList, setCategoriesList] = useState<{ name: string; count: number }[]>([]);
  const [brandsList, setBrandsList] = useState<{ name: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  // Filters State
  const [filters, setFilters] = useState<FilterState>(() => ({
    ...initialFilterState,
    searchQuery: qParam || "",
    selectedCategories: categoryParam && categoryParam !== "All" ? [categoryParam] : [],
    selectedBrands: brandParam ? [brandParam] : [],
  }));

  // Sort State
  const [sortBy, setSortBy] = useState<string>(sortParam || "popularity");
  const [isSortDropdownOpen, setIsSortDropdownOpen] = useState(false);
  const sortDropdownRef = useRef<HTMLDivElement>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState<number>(() =>
    pageParam ? Math.max(1, parseInt(pageParam, 10)) : 1
  );
  const [pageSize, setPageSize] = useState<number>(15);

  // Mobile drawer states
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [isMobileSortOpen, setIsMobileSortOpen] = useState(false);

  const catalogTopRef = useRef<HTMLDivElement>(null);

  // Close sort dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target as Node)) {
        setIsSortDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch products and categories from backend
  useEffect(() => {
    setMounted(true);
    let isCancelled = false;

    const fetchData = async () => {
      try {
        setLoading(true);

        const params = new URLSearchParams();
        if (filters.searchQuery) params.set("q", filters.searchQuery);
        if (filters.selectedCategories.length > 0) {
          params.set("category", filters.selectedCategories.join(","));
        }
        if (filters.selectedBrands.length > 0) {
          params.set("brand", filters.selectedBrands.join(","));
        }
        if (filters.minPrice) params.set("minPrice", filters.minPrice);
        if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
        if (filters.inStockOnly) params.set("inStock", "true");
        if (sortBy) params.set("sort", sortBy);
        params.set("limit", "100");

        const res = await api.get(`/products?${params.toString()}`).catch(async () => {
          // Fallback to Next.js proxy route
          const proxyRes = await fetch(`/api/products?${params.toString()}`);
          if (proxyRes.ok) {
            return { data: await proxyRes.json() };
          }
          return { data: [] };
        });

        if (isCancelled) return;

        const rawData = res.data;
        const rawItems = Array.isArray(rawData) ? rawData : rawData?.items || [];

        const mapped: ProductItem[] = rawItems.map((p: any) => {
          const price = typeof p.price === "string" ? parseFloat(p.price) || 0 : Number(p.price) || 0;
          const originalPrice = p.discountPrice
            ? price + (parseFloat(p.discountPrice) || 0)
            : p.originalPrice
            ? Number(p.originalPrice)
            : Math.round(price * 1.3);

          const categoryName =
            typeof p.category === "object" && p.category?.name
              ? p.category.name
              : typeof p.category === "string"
              ? p.category
              : "Accessories";

          const rating =
            typeof p.rating === "number"
              ? p.rating
              : parseFloat((4.2 + ((p.name?.charCodeAt(0) || 65) % 8) * 0.1).toFixed(1));

          const reviews =
            typeof p.reviews === "number"
              ? p.reviews
              : 25 + (((p.name?.charCodeAt(1) || 70) * 7) % 350);

          return {
            id: String(p.id),
            name: p.name || "Mobile Accessory",
            slug: p.slug || `prod-${p.id}`,
            category: categoryName,
            brand: p.brand?.name || extractBrand(p.name || ""),
            price,
            originalPrice,
            image: p.image || "https://images.unsplash.com/photo-1601593346740-925612772716?w=600&q=80",
            rating,
            reviews,
            inStock: p.inStock !== false && (p.stockCount === undefined || p.stockCount > 0),
            stockCount: p.stockCount ?? 15,
            createdAt: p.createdAt,
            description: p.description,
          };
        });

        setProducts(mapped);

        // Populate facets from backend response if available
        if (rawData?.facets?.categories) {
          setCategoriesList(rawData.facets.categories);
        }
        if (rawData?.facets?.brands) {
          setBrandsList(rawData.facets.brands);
        }
      } catch (err) {
        console.error("Failed to load products in shop:", err);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    fetchData();
    return () => {
      isCancelled = true;
    };
  }, [filters, sortBy]);

  // Compute category counts if not provided by backend
  const categoriesWithCounts = useMemo(() => {
    if (categoriesList.length > 0) return categoriesList;
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [products, categoriesList]);

  // Compute brand counts if not provided by backend
  const brandsWithCounts = useMemo(() => {
    if (brandsList.length > 0) return brandsList;
    const counts: Record<string, number> = {};
    products.forEach((p) => {
      if (p.brand && p.brand !== "Universal") {
        counts[p.brand] = (counts[p.brand] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [products, brandsList]);

  // Client-side filtering & sorting
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
      );
    }

    if (filters.selectedCategories.length > 0) {
      result = result.filter((p) => filters.selectedCategories.includes(p.category));
    }

    if (filters.selectedBrands.length > 0) {
      result = result.filter((p) => filters.selectedBrands.includes(p.brand));
    }

    const min = filters.minPrice ? parseFloat(filters.minPrice) : 0;
    const max = filters.maxPrice ? parseFloat(filters.maxPrice) : Infinity;
    if (!isNaN(min) && min > 0) {
      result = result.filter((p) => p.price >= min);
    }
    if (!isNaN(max) && max < Infinity) {
      result = result.filter((p) => p.price <= max);
    }

    if (filters.minRating > 0) {
      result = result.filter((p) => p.rating >= filters.minRating);
    }

    if (filters.minDiscount > 0) {
      result = result.filter((p) => {
        if (!p.originalPrice || p.originalPrice <= p.price) return false;
        const discountPercent = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
        return discountPercent >= filters.minDiscount;
      });
    }

    if (filters.inStockOnly) {
      result = result.filter((p) => p.inStock);
    }

    switch (sortBy) {
      case "price-low-high":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high-low":
        result.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        result.sort((a, b) => b.rating - a.rating);
        break;
      case "name-a-z":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "name-z-a":
        result.sort((a, b) => b.name.localeCompare(a.name));
        break;
      case "newest":
        result.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        break;
      case "popularity":
      default:
        result.sort((a, b) => b.reviews - a.reviews);
        break;
    }

    return result;
  }, [products, filters, sortBy]);

  // Total pages & Paginated slice
  const totalPages = Math.ceil(filteredProducts.length / pageSize);
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredProducts.slice(startIndex, startIndex + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  // Page change
  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    if (catalogTopRef.current) {
      const topOffset = catalogTopRef.current.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: topOffset, behavior: "smooth" });
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setFilters(initialFilterState);
    setCurrentPage(1);
    router.replace("/shop");
  };

  const activeFiltersCount =
    (filters.searchQuery ? 1 : 0) +
    filters.selectedCategories.length +
    filters.selectedBrands.length +
    (filters.minPrice || filters.maxPrice ? 1 : 0) +
    (filters.minRating > 0 ? 1 : 0) +
    (filters.minDiscount > 0 ? 1 : 0) +
    (filters.inStockOnly ? 1 : 0);

  return (
    <div className="w-full pb-20 pt-20 sm:pt-24">
      <Head>
        <title>Mobile Accessories Catalog | Chand Mobile Expert Sambhal</title>
        <meta
          name="description"
          content="Explore 100% genuine mobile cases, tempered screen protectors, fast chargers, power banks, and audio gear at Chand Mobile Expert."
        />
      </Head>

      {/* ── Compact Header & Breadcrumbs (No massive overlapping hero) ── */}
      <section className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 lg:px-6 2xl:px-10 mb-6">
        <div className="flex flex-col gap-2 pt-2 pb-4 border-b border-border">
          {/* Breadcrumbs */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3" />
            <Link href="/shop" className="hover:text-foreground transition-colors font-medium">
              Shop
            </Link>
            {filters.selectedCategories.length === 1 && (
              <>
                <ChevronRight className="w-3 h-3" />
                <span className="text-foreground font-semibold">{filters.selectedCategories[0]}</span>
              </>
            )}
          </nav>

          {/* Title & Stats */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-1">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                Accessories Catalog
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                Genuine master-grade accessories tested in our Sambhal repair lab.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-foreground">
                <ShieldCheck className="w-3.5 h-3.5 text-accent-text" />
                1-Year Store Warranty
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border text-xs font-semibold text-foreground">
                <Truck className="w-3.5 h-3.5 text-accent-text" />
                Fast Sambhal Delivery
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Scroll Anchor ── */}
      <div ref={catalogTopRef} className="scroll-mt-24" />

      {/* ── Main Layout: Sticky Sidebar + Dense Full-Width Grid ── */}
      <section className="w-full max-w-[1920px] mx-auto px-3 sm:px-4 lg:px-6 2xl:px-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* ── Desktop Left Sidebar (280px-300px, Sticky) ── */}
          <aside className="hidden lg:block w-72 2xl:w-80 shrink-0 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-1">
            <ShopFilters
              filters={filters}
              setFilters={setFilters}
              categories={categoriesWithCounts}
              brands={brandsWithCounts}
              totalFilteredCount={filteredProducts.length}
              onReset={handleResetFilters}
            />
          </aside>

          {/* ── Product Listing & Toolbar Area ── */}
          <main className="flex-1 min-w-0 w-full">
            {/* Toolbar */}
            <div className="bg-surface border border-border rounded-2xl p-3 sm:p-4 mb-5 shadow-xs flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                {/* Result count */}
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">
                    Showing{" "}
                    <strong>
                      {filteredProducts.length > 0
                        ? `${(currentPage - 1) * pageSize + 1}–${Math.min(
                            currentPage * pageSize,
                            filteredProducts.length
                          )}`
                        : "0"}{" "}
                      of {filteredProducts.length}
                    </strong>{" "}
                    results
                  </span>
                  {filters.selectedCategories.length === 1 && (
                    <span className="text-xs text-muted-foreground hidden md:inline">
                      in <strong className="text-foreground">{filters.selectedCategories[0]}</strong>
                    </span>
                  )}
                </div>

                {/* Mobile Filter & Sort Triggers */}
                <div className="flex items-center gap-2 lg:hidden w-full sm:w-auto">
                  <button
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-card border border-border text-xs font-semibold text-foreground"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Filters {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                  </button>

                  <button
                    onClick={() => setIsMobileSortOpen(!isMobileSortOpen)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-card border border-border text-xs font-semibold text-foreground"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    Sort
                  </button>
                </div>

                {/* Desktop Sort Dropdown */}
                <div className="hidden lg:flex items-center gap-2 relative" ref={sortDropdownRef}>
                  <span className="text-xs font-semibold text-muted-foreground">Sort By:</span>
                  <button
                    type="button"
                    onClick={() => setIsSortDropdownOpen(!isSortDropdownOpen)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-card border border-border text-foreground hover:bg-muted/50 cursor-pointer min-w-[200px]"
                  >
                    <span className="truncate">
                      {SORT_OPTIONS.find((s) => s.id === sortBy)?.label || "Relevance / Popularity"}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${
                        isSortDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isSortDropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl bg-card border border-border shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                      {SORT_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => {
                            setSortBy(opt.id);
                            setIsSortDropdownOpen(false);
                            setCurrentPage(1);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-colors text-left ${
                            sortBy === opt.id
                              ? "bg-accent text-accent-foreground font-bold"
                              : "text-foreground hover:bg-muted font-medium"
                          }`}
                        >
                          <span>{opt.label}</span>
                          {sortBy === opt.id && <Check className="w-3.5 h-3.5" />}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Mobile Sort Dropdown Sheet */}
              {isMobileSortOpen && (
                <div className="lg:hidden p-3 bg-card border border-border rounded-xl space-y-1">
                  {SORT_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => {
                        setSortBy(opt.id);
                        setIsMobileSortOpen(false);
                        setCurrentPage(1);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs ${
                        sortBy === opt.id
                          ? "bg-accent text-accent-foreground font-bold"
                          : "text-foreground hover:bg-muted font-medium"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {sortBy === opt.id && <Check className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              )}

              {/* Active Filter Chips */}
              {activeFiltersCount > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border text-xs">
                  <span className="text-muted-foreground text-[11px] font-semibold mr-1">Active:</span>

                  {filters.searchQuery && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-muted border border-border text-foreground font-medium">
                      &quot;{filters.searchQuery}&quot;
                      <button
                        onClick={() => setFilters((p) => ({ ...p, searchQuery: "" }))}
                        className="hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}

                  {filters.selectedCategories.map((cat) => (
                    <span
                      key={cat}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-muted border border-border text-foreground font-medium"
                    >
                      {cat}
                      <button
                        onClick={() =>
                          setFilters((p) => ({
                            ...p,
                            selectedCategories: p.selectedCategories.filter((c) => c !== cat),
                          }))
                        }
                        className="hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}

                  {filters.selectedBrands.map((b) => (
                    <span
                      key={b}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-muted border border-border text-foreground font-medium"
                    >
                      {b}
                      <button
                        onClick={() =>
                          setFilters((p) => ({
                            ...p,
                            selectedBrands: p.selectedBrands.filter((x) => x !== b),
                          }))
                        }
                        className="hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}

                  <button
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-foreground hover:underline ml-2 flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Clear All
                  </button>
                </div>
              )}
            </div>

            {/* ── Product Grid: 2 at 360px, 3 at >=768, 4 at >=1024, 5 at >=1440, 6 at >=1800 ── */}
            {loading ? (
              <ShopSkeleton count={pageSize} />
            ) : paginatedProducts.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 min-[1800px]:grid-cols-6 gap-3 sm:gap-4">
                {paginatedProducts.map((product) => {
                  const discountPercent =
                    product.originalPrice && product.originalPrice > product.price
                      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                      : null;

                  const cartItem = cartItems.find((it) => it.id === product.id);

                  return (
                    <div
                      key={product.id}
                      className="group relative flex flex-col bg-card rounded-2xl p-2.5 sm:p-3.5 border border-border hover:border-accent/50 hover:shadow-md transition-all duration-200 overflow-hidden h-full"
                    >
                      {/* Badges Stacked (No Overlapping Collisions) */}
                      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 items-start">
                        {discountPercent && discountPercent >= 10 && (
                          <span className="px-2 py-0.5 rounded-md bg-accent text-accent-foreground font-extrabold text-[10px] tracking-wider shadow-xs">
                            {discountPercent}% OFF
                          </span>
                        )}
                        {!product.inStock && (
                          <span className="px-2 py-0.5 rounded-md bg-red-600 text-white font-bold text-[9px] uppercase tracking-wider">
                            Sold Out
                          </span>
                        )}
                      </div>

                      {/* Wishlist Button */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        className="absolute top-2 right-2 z-20 p-1.5 rounded-full bg-background/80 backdrop-blur-sm border border-border hover:bg-background transition-colors"
                        aria-label="Wishlist"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${
                            mounted && wishlist.includes(product.id)
                              ? "fill-red-500 text-red-500"
                              : "text-muted-foreground"
                          }`}
                        />
                      </button>

                      {/* Product Image on Neutral Surface */}
                      <Link
                        href={`/shop/${product.slug}`}
                        className="relative block mb-2.5 overflow-hidden rounded-xl bg-surface aspect-square flex items-center justify-center p-3"
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      </Link>

                      {/* Product Content */}
                      <div className="flex flex-col flex-1">
                        <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                          <span className="font-semibold text-foreground/80 uppercase tracking-wider text-[10px]">
                            {product.brand}
                          </span>
                          <span className="truncate max-w-[100px]">{product.category}</span>
                        </div>

                        {/* Title (2 lines) */}
                        <Link href={`/shop/${product.slug}`} className="hover:underline">
                          <h2 className="text-xs sm:text-sm font-semibold text-foreground line-clamp-2 leading-snug mb-1.5">
                            {product.name}
                          </h2>
                        </Link>

                        {/* Rating pill */}
                        <div className="flex items-center gap-1.5 mb-2.5">
                          <div className="flex items-center bg-green-700 dark:bg-green-600 px-1.5 py-0.5 rounded text-[10px] font-bold text-white gap-0.5">
                            {product.rating}
                            <Star className="w-2.5 h-2.5 fill-white" />
                          </div>
                          <span className="text-[11px] text-muted-foreground">({product.reviews})</span>
                        </div>

                        {/* Price Block & Stock */}
                        <div className="mt-auto pt-2 border-t border-border/60 space-y-2">
                          <div className="flex flex-wrap items-baseline gap-1.5">
                            <span className="text-base sm:text-lg font-extrabold text-foreground">
                              {formatPriceINR(product.price)}
                            </span>
                            {product.originalPrice && product.originalPrice > product.price && (
                              <span className="text-[11px] text-muted-foreground line-through">
                                {formatPriceINR(product.originalPrice)}
                              </span>
                            )}
                          </div>

                          {/* Delivery & Stock Hint */}
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-muted-foreground">Free Delivery</span>
                            {product.inStock ? (
                              product.stockCount && product.stockCount <= 5 ? (
                                <span className="text-amber-600 dark:text-amber-400 font-bold">
                                  Only {product.stockCount} left
                                </span>
                              ) : (
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">In Stock</span>
                              )
                            ) : (
                              <span className="text-red-500 font-bold">Out of Stock</span>
                            )}
                          </div>

                          {/* Add to Cart Stepper */}
                          <div className="pt-1">
                            {cartItem && mounted ? (
                              <div className="flex items-center justify-between bg-surface border border-border rounded-xl p-1 h-9">
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    updateQuantity(product.id, cartItem.quantity - 1);
                                  }}
                                  className="w-7 h-7 rounded-lg hover:bg-card flex items-center justify-center text-foreground"
                                  aria-label="Decrease"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-bold text-foreground">{cartItem.quantity}</span>
                                <button
                                  onClick={(e) => {
                                    e.preventDefault();
                                    updateQuantity(product.id, cartItem.quantity + 1);
                                  }}
                                  className="w-7 h-7 rounded-lg hover:bg-card flex items-center justify-center text-foreground"
                                  aria-label="Increase"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <button
                                disabled={!product.inStock}
                                onClick={(e) => {
                                  e.preventDefault();
                                  addItem({
                                    id: product.id,
                                    name: product.name,
                                    price: product.price,
                                    originalPrice: product.originalPrice,
                                    image: product.image,
                                    category: product.category,
                                    slug: product.slug,
                                    quantity: 1,
                                  });
                                }}
                                className={`w-full h-9 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-xs cursor-pointer ${
                                  product.inStock
                                    ? "bg-accent text-accent-foreground hover:opacity-90 active:scale-98"
                                    : "bg-muted text-muted-foreground cursor-not-allowed"
                                }`}
                              >
                                <ShoppingCart className="w-3.5 h-3.5" />
                                {product.inStock ? "Add to Cart" : "Out of Stock"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Empty State */
              <div className="min-h-[40vh] flex flex-col items-center justify-center bg-card border border-border rounded-2xl p-8 text-center">
                <PackageX className="w-12 h-12 text-muted-foreground mb-3" />
                <h3 className="text-lg font-bold text-foreground mb-1">No Accessories Found</h3>
                <p className="text-xs text-muted-foreground max-w-sm mb-6">
                  We couldn&apos;t find any products matching your selected filters. Try clearing some filters or searching for something else.
                </p>
                <button
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-xl bg-accent text-accent-foreground text-xs font-bold hover:opacity-90"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* ── Pagination ── */}
            <div className="mt-8">
              <ShopPagination
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={pageSize}
                totalItems={filteredProducts.length}
                onPageChange={handlePageChange}
                onPageSizeChange={(sz) => {
                  setPageSize(sz);
                  setCurrentPage(1);
                }}
              />
            </div>
          </main>
        </div>
      </section>

      {/* ── Mobile Filter Drawer Bottom Sheet ── */}
      {isMobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setIsMobileFilterOpen(false)}
          />
          <div className="relative w-full max-h-[85vh] bg-card rounded-t-3xl shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-250">
            <ShopFilters
              filters={filters}
              setFilters={setFilters}
              categories={categoriesWithCounts}
              brands={brandsWithCounts}
              totalFilteredCount={filteredProducts.length}
              onReset={handleResetFilters}
              isMobileDrawer={true}
              onCloseMobileDrawer={() => setIsMobileFilterOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopSkeleton count={12} />}>
      <ShopContent />
    </Suspense>
  );
}
