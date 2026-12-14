import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getRootAdminEmail,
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
  roleSchema,
  teamGroupSchema,
} from "@/lib/validators";
import { User } from "@/models/User";

const manualUserSchema = z
  .object({
    email: optionalEmailSchema,
    displayName: z.string().trim().max(100).optional(),
    role: roleSchema,
    scholarLink: optionalScholarSchema,
    linkedinUrl: optionalHttpUrlSchema,
    researchGateUrl: optionalHttpUrlSchema,
    orcidUrl: optionalOrcidSchema,
    websiteUrl: optionalHttpUrlSchema,
    publicEmail: optionalEmailSchema,
    designation: z.string().trim().max(120).optional(),
    teamGroup: teamGroupSchema.optional(),
    displayOrder: z.number().int().min(0).max(10000).optional(),
    showOnHomepage: z.boolean().optional(),
    isFoundingMember: z.boolean().optional(),
    affiliation: z.string().trim().max(500).optional(),
    bio: z.string().trim().max(2000).optional(),
    researchInterests: z
      .union([z.array(z.string().trim().max(80)).max(20), z.string().max(1000)])
      .optional(),
    photoUrl: optionalPhotoUrlSchema,
  })
  .strict()
  .refine(
    (d) => Boolean(d.email?.trim() || d.displayName?.trim()),
    "Email or Name is required"
  );

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, manualUserSchema, 260_000);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  const slug =
    (d.displayName || "member")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ".")
      .replace(/^\.+|\.+$/g, "") || "member";
  const email =
    d.email?.trim().toLowerCase() ||
    `${slug}.${Date.now().toString(36)}@team.nedaas.org`;
  const rootEmail = getRootAdminEmail();
  const finalRole = email === rootEmail ? "admin" : d.role;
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
    let user = await User.findOne({ email });

    if (user) {
      user.role = email === rootEmail ? "admin" : finalRole;
      if (d.displayName) user.displayName = d.displayName;
      if (d.scholarLink !== undefined) user.scholarLink = d.scholarLink;
      if (d.linkedinUrl !== undefined) user.linkedinUrl = d.linkedinUrl;
      if (d.researchGateUrl !== undefined) user.researchGateUrl = d.researchGateUrl;
      if (d.orcidUrl !== undefined) user.orcidUrl = d.orcidUrl;
      if (d.websiteUrl !== undefined) user.websiteUrl = d.websiteUrl;
      if (d.publicEmail !== undefined) user.publicEmail = d.publicEmail;
      if (d.designation !== undefined) user.designation = d.designation;
      if (d.teamGroup !== undefined) user.teamGroup = d.teamGroup;
      if (d.displayOrder !== undefined) user.displayOrder = d.displayOrder;
      if (d.showOnHomepage !== undefined) user.showOnHomepage = d.showOnHomepage;
      if (d.isFoundingMember !== undefined) user.isFoundingMember = d.isFoundingMember;
      if (d.affiliation !== undefined) user.affiliation = d.affiliation;
      if (d.bio !== undefined) user.bio = d.bio;
      if (interests !== undefined) user.researchInterests = interests;
      if (d.photoUrl !== undefined) user.photoUrl = d.photoUrl;
      await user.save();
    } else {
      user = await User.create({
        email,
        displayName: d.displayName || null,
        role: finalRole,
        scholarLink: d.scholarLink || "",
        linkedinUrl: d.linkedinUrl || "",
        researchGateUrl: d.researchGateUrl || "",
        orcidUrl: d.orcidUrl || "",
        websiteUrl: d.websiteUrl || "",
        publicEmail: d.publicEmail || "",
        designation: d.designation || "",
        teamGroup: d.teamGroup || "none",
        displayOrder: d.displayOrder ?? 100,
        showOnHomepage:
          d.showOnHomepage ??
          Boolean(d.teamGroup && d.teamGroup !== "none" && finalRole !== "admin"),
        isFoundingMember: d.isFoundingMember ?? false,
        affiliation: d.affiliation || "",
        bio: d.bio || "",
        researchInterests: interests ?? [],
        photoUrl: d.photoUrl || "",
        uid: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    }

    const safeUser = await User.findById(user._id).select(USER_PUBLIC_FIELDS);
    return NextResponse.json(safeUser, { status: 201 });
  } catch (err) {
    console.error("Manual user error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to create/update user", 500);
  }
}
