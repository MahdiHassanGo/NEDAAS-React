import { NextResponse } from "next/server";
import { enforceRateLimit, jsonError } from "@/lib/rateLimit";
import { getPublicTeam } from "@/lib/teamDirectory";

export async function GET(req: Request) {
  const limited = enforceRateLimit(req, "public:team", 200);
  if (limited) return limited;

  try {
    const team = await getPublicTeam();
    return NextResponse.json(team, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    console.error("GET /api/team error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to load team directory", 500);
  }
}
