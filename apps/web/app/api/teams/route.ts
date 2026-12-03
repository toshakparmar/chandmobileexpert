import { NextResponse } from "next/server";
import { teamMembers as fallbackTeam } from "@/lib/data";

const API_BASE = process.env.INTERNAL_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export async function GET() {
  try {
    const res = await fetch(`${API_BASE}/teams`, {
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

  // Return fallback team members
  const fallback = fallbackTeam.map((m, idx) => ({
    id: `team-${idx}`,
    name: m.name,
    role: m.role,
    bio: m.bio,
    image: m.image,
    isActive: true,
  }));

  return NextResponse.json(fallback);
}
