import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getRootAdminEmail,
  jsonError,
  requireAuth,
  USER_PUBLIC_FIELDS,
} from "@/lib/auth";
import {
  emailSchema,
  objectIdSchema,
  optionalEmailSchema,
  optionalHttpUrlSchema,
  optionalOrcidSchema,
  optionalPhotoUrlSchema,
  optionalScholarSchema,
  parseJsonBody,
  roleSchema,
  teamGroupSchema,
} from "@/lib/validators";
import { Author } from "@/models/Author";
import { User } from "@/models/User";
import { mergeExistingUserIntoProfile } from "@/lib/teamDirectory";

const updateUserSchema = z
  .object({
    displayName: z.string().trim().max(100).optional(),
    role: roleSchema.optional(),
    email: emailSchema.optional(),
    mobile: z.string().trim().max(20).optional(),
    studentId: z.string().trim().max(50).optional(),
    studentEmail: z.string().trim().max(200).optional(),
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
    scholarLink: optionalScholarSchema,
    linkedinUrl: optionalHttpUrlSchema,
    researchGateUrl: optionalHttpUrlSchema,
    orcidUrl: optionalOrcidSchema,
    websiteUrl: optionalHttpUrlSchema,
    publicEmail: optionalEmailSchema,
  })
  .strict();

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid ID format", 400);

  const parsed = await parseJsonBody(req, updateUserSchema, 260_000);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  const rootEmail = getRootAdminEmail();

  try {
    const user = await User.findById(idCheck.data).lean();
    if (!user) return jsonError("User not found", 404);

    if (user.email === rootEmail) {
      if (d.role && d.role !== "admin") {
        return jsonError("Root admin role is locked to 'admin'", 403);
      }
      if (d.email && d.email !== rootEmail) {
        return jsonError("Root admin email is locked", 403);
      }
    }

    let updates: Record<string, unknown> = {};
    let mergedFrom:
      | { _id: string; email?: string; displayName?: string }
      | undefined;

    if (d.displayName !== undefined) updates.displayName = d.displayName;
    if (d.role !== undefined) updates.role = user.email === rootEmail ? "admin" : d.role;
    if (d.mobile !== undefined) updates.mobile = d.mobile;
    if (d.studentId !== undefined) updates.studentId = d.studentId;
    if (d.studentEmail !== undefined) updates.studentEmail = d.studentEmail;
    if (d.designation !== undefined) updates.designation = d.designation;
    if (d.teamGroup !== undefined) updates.teamGroup = d.teamGroup;
    if (d.displayOrder !== undefined) updates.displayOrder = d.displayOrder;
    if (d.showOnHomepage !== undefined) updates.showOnHomepage = d.showOnHomepage;
    if (d.isFoundingMember !== undefined) updates.isFoundingMember = d.isFoundingMember;
    if (d.affiliation !== undefined) updates.affiliation = d.affiliation;
    if (d.bio !== undefined) updates.bio = d.bio;
    if (d.researchInterests !== undefined) {
      updates.researchInterests = Array.isArray(d.researchInterests)
        ? d.researchInterests.filter(Boolean).slice(0, 20)
        : d.researchInterests
            .split(",")
            .map((x) => x.trim().slice(0, 80))
            .filter(Boolean)
            .slice(0, 20);
    }
    if (d.photoUrl !== undefined) updates.photoUrl = d.photoUrl;
    if (d.scholarLink !== undefined) updates.scholarLink = d.scholarLink;
    if (d.linkedinUrl !== undefined) updates.linkedinUrl = d.linkedinUrl;
    if (d.researchGateUrl !== undefined) updates.researchGateUrl = d.researchGateUrl;
    if (d.orcidUrl !== undefined) updates.orcidUrl = d.orcidUrl;
    if (d.websiteUrl !== undefined) updates.websiteUrl = d.websiteUrl;
    if (d.publicEmail !== undefined) updates.publicEmail = d.publicEmail;

    if (d.email && d.email !== user.email) {
      updates.email = d.email;
      const conflict = await User.findOne({ email: d.email }).lean();
      if (conflict && String(conflict._id) !== String(user._id)) {
        const mergeRes = await mergeExistingUserIntoProfile({
          sourceUser: conflict as unknown as Record<string, unknown>,
          targetUser: user as unknown as Record<string, unknown>,
          updates,
          requestUserId: auth.user._id,
          rootAdminEmail: rootEmail,
        });
        if ("error" in mergeRes) {
          return jsonError(mergeRes.error.message, mergeRes.error.status);
        }
        updates = mergeRes.updates;
        mergedFrom = mergeRes.mergedFrom;
      }
    }

    const safeUser =
      Object.keys(updates).length > 0
        ? await User.findByIdAndUpdate(
            user._id,
            { $set: updates },
            { new: true, runValidators: true }
          )
            .select(USER_PUBLIC_FIELDS)
            .lean()
        : await User.findById(user._id).select(USER_PUBLIC_FIELDS).lean();

    return NextResponse.json(
      mergedFrom ? { ...safeUser, _mergedFrom: mergedFrom } : safeUser
    );
  } catch (err) {
    console.error("Put user error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update user", 500);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid ID format", 400);

  const rootEmail = getRootAdminEmail();
  try {
    const user = await User.findById(idCheck.data);
    if (!user) return jsonError("User not found", 404);
    if (user.email === rootEmail) {
      return jsonError("Root admin cannot be deleted", 403);
    }
    if (String(user._id) === String(auth.user._id)) {
      return jsonError("You cannot delete your own account", 403);
    }

    await Promise.all([
      User.updateMany({ lead: user._id }, { $set: { lead: null } }),
      Author.updateMany({ lead: user._id }, { $set: { lead: null } }),
      User.findByIdAndDelete(user._id),
    ]);
    return NextResponse.json({ message: "Team member / user deleted" });
  } catch (err) {
    console.error("Delete user error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to delete user", 500);
  }
}
