import { NextResponse } from "next/server";
import { jsonError, requireAuth } from "@/lib/auth";
import { syncDefaultTeamProfiles } from "@/lib/teamDirectory";

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  try {
    const result = await syncDefaultTeamProfiles();
    return NextResponse.json(result);
  } catch (err) {
    console.error(
      "POST /api/admin/teams/sync-defaults error:",
      err instanceof Error ? err.message : "unknown"
    );
    return jsonError("Failed to sync default team profiles", 500);
  }
}
