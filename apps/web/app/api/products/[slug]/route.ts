import { NextRequest, NextResponse } from "next/server";

const API_BASE = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(slug)}`, {
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 60 },
    });

    if (res.status === 404) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (!res.ok) {
      return NextResponse.json(
        { error: "Backend error fetching product" },
        { status: res.status }
      );
    }

    const data = await res.json();
    if (!data) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to reach backend product service" },
      { status: 502 }
    );
  }
}
