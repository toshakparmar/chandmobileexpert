import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";

interface Props {
  params: Promise<{ slug: string }>;
}

const API_BASE =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000";

async function getProduct(slug: string) {
  try {
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(slug)}`, {
      next: { revalidate: 60 },
      headers: { "Content-Type": "application/json" },
    });

    if (res.status === 404) {
      return null;
    }

    if (!res.ok) {
      console.warn(`Backend responded with ${res.status} for product ${slug}`);
      return null;
    }

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Error fetching product on server:", err);
    return null;
  }
}

async function getRelatedProducts(slug: string) {
  try {
    const res = await fetch(
      `${API_BASE}/products/${encodeURIComponent(slug)}/related`,
      {
        next: { revalidate: 120 },
      }
    );
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: "Product Not Found | Chand Mobile Expert",
      description: "The requested mobile accessory was not found.",
    };
  }

  const title = `${product.name} | Chand Mobile Expert Sambhal`;
  const description =
    product.description ||
    `Buy ${product.name} at best price with 1-Year Store Warranty at Chand Mobile Expert.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: product.image ? [{ url: product.image }] : [],
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(slug);

  const priceNum =
    typeof product.price === "string"
      ? parseFloat(product.price)
      : Number(product.price);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.image,
    description: product.description,
    sku: product.sku || product.id,
    brand: {
      "@type": "Brand",
      name: product.brand?.name || "Chand Mobile Expert",
    },
    offers: {
      "@type": "Offer",
      url: `https://chandmobileexpert.com/shop/${product.slug}`,
      priceCurrency: "INR",
      price: priceNum,
      availability:
        product.inStock !== false && product.stockCount > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      priceValidUntil: "2027-12-31",
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.8",
      reviewCount: "48",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient initialProduct={product} relatedProducts={related} />
    </>
  );
}
