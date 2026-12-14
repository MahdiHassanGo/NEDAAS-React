import { NextResponse } from "next/server";
import { z } from "zod";
import {
  enforceRateLimit,
  jsonError,
  requireAuth,
  USER_PUBLIC_FIELDS,
} from "@/lib/auth";
import {
  optionalEmailSchema,
  optionalHttpUrlSchema,
  optionalOrcidSchema,
  optionalPhotoUrlSchema,
  optionalScholarSchema,
  parseJsonBody,
} from "@/lib/validators";
import { User } from "@/models/User";

const updateMeSchema = z
  .object({
    displayName: z.string().trim().min(1, "Display name cannot be empty").max(100).optional(),
    designation: z.string().trim().max(120).optional(),
    affiliation: z.string().trim().max(500).optional(),
    bio: z.string().trim().max(2000).optional(),
    researchInterests: z
      .union([z.array(z.string().trim().max(80)).max(20), z.string().max(1000)])
      .optional(),
    photoUrl: optionalPhotoUrlSchema,
    scholarLink: optionalScholarSchema,
    linkedinUrl: optionalHttpUrlSchema,
    researchGateUrl: optionalHttpUrlSchema,
    orcidUrl: optionalOrcidSchema,
    websiteUrl: optionalHttpUrlSchema,
    publicEmail: optionalEmailSchema,
    mobile: z.string().trim().max(20).optional(),
    studentId: z.string().trim().max(50).optional(),
    studentEmail: optionalEmailSchema,
  })
  .strict();

export async function GET(req: Request) {
  const limited = enforceRateLimit(req, "auth:me", 60);
  if (limited) return limited;

  const auth = await requireAuth(req);
  if ("error" in auth) return auth.error;

  try {
    const user = await User.findById(auth.user._id)
      .select(USER_PUBLIC_FIELDS)
      .populate("lead", "displayName email mobile");

    if (!user) return jsonError("User not found", 404);
    return NextResponse.json(user);
  } catch (err) {
    console.error("/api/auth/me error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Server error", 500);
  }
}

export async function PUT(req: Request) {
  const limited = enforceRateLimit(req, "auth:me:put", 40);
  if (limited) return limited;

  const auth = await requireAuth(req);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, updateMeSchema, 260_000);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  const interests =
    d.researchInterests === undefined
      ? undefined
      : Array.isArray(d.researchInterests)
        ? d.researchInterests.filter(Boolean).slice(0, 20)
        : d.researchInterests
            .split(",")
            .map((x) => x.trim().slice(0, 80))
            .filter(Boolean)
            .slice(0, 20);

  try {
    const updates: Record<string, unknown> = {
      ...(d.displayName !== undefined && { displayName: d.displayName }),
      ...(d.designation !== undefined && { designation: d.designation }),
      ...(d.affiliation !== undefined && { affiliation: d.affiliation }),
      ...(d.bio !== undefined && { bio: d.bio }),
      ...(interests !== undefined && { researchInterests: interests }),
      ...(d.photoUrl !== undefined && { photoUrl: d.photoUrl }),
      ...(d.scholarLink !== undefined && { scholarLink: d.scholarLink }),
      ...(d.linkedinUrl !== undefined && { linkedinUrl: d.linkedinUrl }),
      ...(d.researchGateUrl !== undefined && {
        researchGateUrl: d.researchGateUrl,
      }),
      ...(d.orcidUrl !== undefined && { orcidUrl: d.orcidUrl }),
      ...(d.websiteUrl !== undefined && { websiteUrl: d.websiteUrl }),
      ...(d.publicEmail !== undefined && { publicEmail: d.publicEmail }),
      ...(d.mobile !== undefined && { mobile: d.mobile }),
      ...(d.studentId !== undefined && { studentId: d.studentId }),
      ...(d.studentEmail !== undefined && { studentEmail: d.studentEmail }),
    };

    const user = await User.findByIdAndUpdate(auth.user._id, updates, {
      new: true,
      runValidators: true,
    })
      .select(USER_PUBLIC_FIELDS)
      .populate("lead", "displayName email mobile");

    if (!user) return jsonError("User not found", 404);
    return NextResponse.json(user);
  } catch (err) {
    console.error("PUT /api/auth/me error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update profile", 500);
  }
}
