import { NextResponse } from "next/server";
import { jsonError, requireAuth } from "@/lib/auth";
import { Author } from "@/models/Author";
import "@/models/User";

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["director", "admin"]);
  if ("error" in auth) return auth.error;

  try {
    const authors = await Author.find()
      .populate("lead", "displayName email")
      .sort({ name: 1 });
    return NextResponse.json(authors);
  } catch (err) {
    console.error("Director get authors error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to load authors", 500);
  }
}
