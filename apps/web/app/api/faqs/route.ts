import { NextResponse } from "next/server";
import { faqs as fallbackFaqs } from "@/lib/data";

const API_BASE = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET() {
  try {
    const res = await fetch(`${API_BASE}/faqs`, {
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

  // Return fallback FAQs with isActive property
  const fallback = fallbackFaqs.map((f, idx) => ({
    id: f.id || `faq-${idx}`,
    question: f.question,
    answer: f.answer,
    isActive: true,
  }));

  return NextResponse.json(fallback);
}
