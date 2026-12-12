import { NextResponse } from "next/server";
import { jsonError, requireAuth } from "@/lib/auth";
import { Conference } from "@/models/Conference";
import "@/models/Author";
import "@/models/User";

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["director", "admin"]);
  if ("error" in auth) return auth.error;

  try {
    const confs = await Conference.find()
      .populate("lead", "displayName email")
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation")
      .sort({ date: 1, createdAt: -1 });
    return NextResponse.json(confs);
  } catch (err) {
    console.error("Director get conferences error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to load conferences", 500);
  }
}
