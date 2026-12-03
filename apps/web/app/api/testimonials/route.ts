import { NextResponse } from "next/server";
import { testimonials as fallbackTestimonials } from "@/lib/data";

const API_BASE = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET() {
  try {
    const res = await fetch(`${API_BASE}/testimonials`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 120 },
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        return NextResponse.json(data);
      }
    }
  } catch {
    // API is offline, return fallback
  }

  // Return formatted fallback testimonials
  const fallback = fallbackTestimonials.map((t) => ({
    id: t.id,
    customerName: t.name,
    review: t.quote,
    image: t.avatar,
    role: t.role,
    rating: 5,
    isActive: true,
  }));

  return NextResponse.json(fallback);
}
