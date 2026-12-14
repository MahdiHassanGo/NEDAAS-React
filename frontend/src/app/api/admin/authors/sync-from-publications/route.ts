import { NextResponse } from "next/server";
import { jsonError, requireAuth } from "@/lib/auth";
import { syncAllExistingPublicationsToProfiles } from "@/lib/teamDirectory";

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  try {
    const result = await syncAllExistingPublicationsToProfiles();
    return NextResponse.json(result);
  } catch (err) {
    console.error(
      "POST /api/admin/authors/sync-from-publications error:",
      err instanceof Error ? err.message : "unknown"
    );
    return jsonError("Failed to map existing publications", 500);
  }
}
