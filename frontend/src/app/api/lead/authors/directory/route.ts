import { NextResponse } from "next/server";
import { jsonError, requireAuth } from "@/lib/auth";
import { getAuthorDirectoryEntries } from "@/lib/teamDirectory";

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  try {
    const entries = await getAuthorDirectoryEntries();
    return NextResponse.json(entries);
  } catch (err) {
    console.error(
      "GET /api/lead/authors/directory error:",
      err instanceof Error ? err.message : "unknown"
    );
    return jsonError("Failed to fetch author directory", 500);
  }
}
