import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getFirebaseAdminAuth } from "@/lib/firebaseAdmin";
import { enforceRateLimit, jsonError, resolveAndSyncUser } from "@/lib/auth";
import { parseJsonBody } from "@/lib/validators";

const loginSchema = z
  .object({
    idToken: z.string().min(1, "Valid ID token is required").max(8192),
  })
  .strict();

export async function POST(req: Request) {
  const limited = enforceRateLimit(req, "auth:login", 15);
  if (limited) return limited;

  const parsed = await parseJsonBody(req, loginSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) return jsonError("Auth service unavailable", 500);

  try {
    await connectDB();
    const decoded = await adminAuth.verifyIdToken(parsed.data.idToken, true);
    const result = await resolveAndSyncUser(decoded);
    if (!("user" in result)) {
      return jsonError(result.message, result.status);
    }

    const { user } = result;
    return NextResponse.json({
      message: "Login successful",
      user: {
        _id: user._id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Auth login error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Invalid or expired token", 401);
  }
}
