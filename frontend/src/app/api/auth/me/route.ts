import { NextResponse } from "next/server";
import { enforceRateLimit, jsonError, requireAuth } from "@/lib/auth";
import { User } from "@/models/User";

export async function GET(req: Request) {
  const limited = enforceRateLimit(req, "auth:me", 60);
  if (limited) return limited;

  const auth = await requireAuth(req);
  if ("error" in auth) return auth.error;

  try {
    const user = await User.findById(auth.user._id)
      .select("email displayName role mobile studentId studentEmail lead")
      .populate("lead", "displayName email mobile");

    if (!user) return jsonError("User not found", 404);
    return NextResponse.json(user);
  } catch (err) {
    console.error("/api/auth/me error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Server error", 500);
  }
}
