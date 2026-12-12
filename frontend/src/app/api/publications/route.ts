import { NextResponse } from "next/server";
import { enforceRateLimit, jsonError } from "@/lib/rateLimit";
import { getApprovedPublications } from "@/lib/publicPublications";

export async function GET(req: Request) {
  const limited = enforceRateLimit(req, "public:pubs", 200);
  if (limited) return limited;

  try {
    const pubs = await getApprovedPublications();
    return NextResponse.json(pubs, {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    console.error("Get publications error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to fetch publications", 500);
  }
}
