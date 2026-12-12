import { NextResponse } from "next/server";

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
let lastPrune = 0;

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

// shortcut: in-memory rate limit resets per serverless cold instance; swap to Upstash Redis for multi-instance strict limits
export function checkRateLimit(
  req: Request,
  scope: string,
  maxRequests: number,
  windowMs = 15 * 60 * 1000
): { allowed: true; remaining: number } | { allowed: false; retryAfterSec: number } {
  const now = Date.now();
  if (now - lastPrune > windowMs) {
    for (const [k, b] of buckets.entries()) {
      if (b.resetAt <= now) buckets.delete(k);
    }
    lastPrune = now;
  }

  const key = `${scope}:${getClientIp(req)}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, remaining: maxRequests - existing.count };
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
