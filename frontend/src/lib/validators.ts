import { z } from "zod";
import { safeUrl } from "./safeUrl";

const OBJECT_ID_RE = /^[0-9a-fA-F]{24}$/;
const DOI_RE = /^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/;

export const objectIdSchema = z
  .string()
  .trim()
  .regex(OBJECT_ID_RE, "Invalid ID format");

export const emailSchema = z
  .string()
  .trim()
  .max(254)
  .toLowerCase()
  .pipe(z.email("Valid email is required"));

export const optionalEmailSchema = z
  .union([z.literal(""), emailSchema])
  .optional();

export const httpUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((v) => safeUrl(v) !== null, "URL must use http(s)");

export const optionalHttpUrlSchema = z
  .union([z.literal(""), httpUrlSchema])
  .optional();

export const roleSchema = z.enum([
  "member",
  "lead",
  "advisor",
  "director",
  "admin",
]);

export const pubStatusSchema = z.enum(["pending", "approved", "rejected"]);
export const confStatusSchema = z.enum([
  "submitted",
  "accepted",
  "presented",
  "published",
]);
export const calendarStatusSchema = z.enum([
  "submitted",
  "camera-ready",
  "registered",
  "presented",
]);
export const quarterSchema = z.enum(["Q1", "Q2", "Q3", "Q4", "Other"]);

export function validateAuthorsPayload(
  authors: unknown
): { valid: true; value: string } | { valid: false; message: string } {
  if (typeof authors !== "string" || !authors.trim()) {
    return { valid: false, message: "Authors field is required" };
  }
  const trimmed = authors.trim();
  if (!trimmed.startsWith("[")) {
    return { valid: true, value: trimmed.slice(0, 2000) };
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return { valid: false, message: "At least one author is required" };
    }
    const sanitized: Array<{ name: string; scholarLink: string }> = [];
    for (const item of parsed) {
      if (
        !item ||
        typeof item !== "object" ||
        typeof (item as { name?: unknown }).name !== "string" ||
        !(item as { name: string }).name.trim()
      ) {
        return { valid: false, message: "Each author must have a valid name" };
      }
      const rawLink = (item as { scholarLink?: unknown }).scholarLink;
      const scholarLink = typeof rawLink === "string" ? rawLink.trim() : "";
      if (scholarLink && !safeUrl(scholarLink)) {
        return {
          valid: false,
          message: "Author scholarLink must be a valid http(s) URL",
        };
      }
      sanitized.push({
        name: (item as { name: string }).name.trim().slice(0, 120),
        scholarLink: scholarLink.slice(0, 500),
      });
    }
    return { valid: true, value: JSON.stringify(sanitized) };
  } catch {
    return { valid: false, message: "Invalid authors JSON format" };
  }
}

export const authorsPayloadSchema = z
  .string()
  .trim()
  .min(1, "Authors field is required")
  .transform((val, ctx) => {
    const res = validateAuthorsPayload(val);
    if (!res.valid) {
      ctx.addIssue({ code: "custom", message: res.message });
      return z.NEVER;
    }
    return res.value;
  });

export const doiOrUrlSchema = z
  .string()
  .trim()
  .max(200)
  .refine(
    (v) => v === "" || safeUrl(v) !== null || DOI_RE.test(v),
    "Invalid DOI or DOI URL"
  )
  .optional();

// Strip MongoDB $-operators and prototype-pollution keys recursively
export function stripDangerousKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(stripDangerousKeys);
  }
  if (value && typeof value === "object") {
    const clean: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value)) {
      if (
        key.startsWith("$") ||
        key.includes(".") ||
        key === "__proto__" ||
        key === "constructor" ||
        key === "prototype"
      ) {
        continue;
      }
      clean[key] = stripDangerousKeys(val);
    }
    return clean;
  }
  return value;
}

export async function parseJsonBody<T extends z.ZodTypeAny>(
  req: Request,
  schema: T,
  maxBytes = 50_000
): Promise<
  | { ok: true; data: z.infer<T> }
  | { ok: false; status: number; message: string }
> {
  const contentType = req.headers.get("content-type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return { ok: false, status: 415, message: "Content-Type must be application/json" };
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return { ok: false, status: 400, message: "Failed to read request body" };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return { ok: false, status: 413, message: "Payload too large" };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawText);
  } catch {
    return { ok: false, status: 400, message: "Invalid JSON payload" };
  }

  const sanitized = stripDangerousKeys(parsedJson);
  const result = schema.safeParse(sanitized);
  if (!result.success) {
    const firstIssue = result.error.issues[0]?.message || "Invalid input";
    return { ok: false, status: 400, message: firstIssue };
  }

  return { ok: true, data: result.data };
}
