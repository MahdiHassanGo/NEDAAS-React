import { NextResponse } from "next/server";
import { jsonError, requireAuth, USER_PUBLIC_FIELDS } from "@/lib/auth";
import { User } from "@/models/User";

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  try {
    const users = await User.find({}, USER_PUBLIC_FIELDS).sort({ email: 1 });
    return NextResponse.json(users);
  } catch (err) {
    console.error("Get users error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to fetch users", 500);
  }
}
