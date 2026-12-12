import { NextResponse } from "next/server";
import type { DecodedIdToken } from "firebase-admin/auth";
import { connectDB } from "./db";
import { getFirebaseAdminAuth } from "./firebaseAdmin";
import { checkRateLimit } from "./rateLimit";
import { User, type IUser, type UserRole } from "@/models/User";

export const USER_PUBLIC_FIELDS =
  "email displayName role mobile studentId studentEmail lead";

export function getRootAdminEmail(): string {
  return (process.env.ROOT_ADMIN_EMAIL || "mahdiasif78@gmail.com")
    .trim()
    .toLowerCase();
}

export function jsonError(message: string, status: number, extraHeaders?: HeadersInit) {
  return NextResponse.json({ message }, { status, headers: extraHeaders });
}

export function enforceRateLimit(
  req: Request,
  scope: string,
  maxRequests: number,
  windowMs = 15 * 60 * 1000
): NextResponse | null {
  const rl = checkRateLimit(req, scope, maxRequests, windowMs);
  if (!rl.allowed) {
    return jsonError("Too many requests, please try again later.", 429, {
      "Retry-After": String(rl.retryAfterSec),
    });
  }
  return null;
}

export async function resolveAndSyncUser(
  decoded: DecodedIdToken
): Promise<{ user: IUser } | { status: number; message: string }> {
  const { uid, email, name, email_verified } = decoded;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!uid || !normalizedEmail || email_verified !== true) {
    return { status: 401, message: "Invalid or unverified token payload" };
  }

  let user = await User.findOne({ uid });
  if (!user) {
    user = await User.findOne({ email: normalizedEmail });
  }

  if (!user) {
    return {
      status: 403,
      message:
        "Your email is not authorized yet. Please contact admin to add you first.",
    };
  }

  // Reject if account is already bound to a different real Firebase UID
  if (user.uid && !user.uid.startsWith("manual-") && user.uid !== uid) {
    return { status: 403, message: "Account identity mismatch" };
  }

  let changed = false;

  if (!user.uid || user.uid.startsWith("manual-")) {
    user.uid = uid;
    changed = true;
  }

  if (
    typeof name === "string" &&
    name.trim() &&
    user.displayName !== name.trim()
  ) {
    user.displayName = name.trim().slice(0, 100);
    changed = true;
  }

  if (normalizedEmail === getRootAdminEmail() && user.role !== "admin") {
    user.role = "admin";
    changed = true;
  }

  if (changed) {
    await user.save();
  }

  return { user };
}

export async function requireAuth(
  req: Request,
  allowedRoles?: UserRole[]
): Promise<{ user: IUser } | { error: NextResponse }> {
  const limited = enforceRateLimit(req, "api", 200);
  if (limited) return { error: limited };

  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: jsonError("Authorization token missing", 401) };
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return { error: jsonError("Authorization token missing", 401) };
  }

  const adminAuth = getFirebaseAdminAuth();
  if (!adminAuth) {
    return { error: jsonError("Auth service unavailable", 500) };
  }

  try {
    await connectDB();
    const decoded = await adminAuth.verifyIdToken(token, true);
    const result = await resolveAndSyncUser(decoded);
    if (!("user" in result)) {
      return { error: jsonError(result.message, result.status) };
    }

    if (
      allowedRoles &&
      allowedRoles.length > 0 &&
      !allowedRoles.includes(result.user.role)
    ) {
      return { error: jsonError("Access forbidden for your role", 403) };
    }

    return { user: result.user };
  } catch (err) {
    console.error(
      "Auth verification error:",
      err instanceof Error ? err.message : "unknown"
    );
    return { error: jsonError("Invalid token", 401) };
  }
}
