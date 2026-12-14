import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  objectIdSchema,
  optionalEmailSchema,
  optionalHttpUrlSchema,
  optionalOrcidSchema,
  optionalPhotoUrlSchema,
  optionalScholarSchema,
  parseJsonBody,
} from "@/lib/validators";
import { Author } from "@/models/Author";
import { User } from "@/models/User";

const updateAdminAuthorSchema = z
  .object({
    name: z.string().trim().min(1, "Author name cannot be empty").max(100).optional(),
    email: optionalEmailSchema,
    affiliation: z.string().trim().max(200).optional(),
    photoUrl: optionalPhotoUrlSchema,
    scholarLink: optionalScholarSchema,
    linkedinUrl: optionalHttpUrlSchema,
    researchGateUrl: optionalHttpUrlSchema,
    orcidUrl: optionalOrcidSchema,
    websiteUrl: optionalHttpUrlSchema,
    bio: z.string().trim().max(2000).optional(),
    leadId: z.union([z.literal(""), objectIdSchema]).nullable().optional(),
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

  const parsed = await parseJsonBody(req, updateAdminAuthorSchema, 260_000);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  try {
    const updates: Record<string, unknown> = {
      ...(d.name !== undefined && { name: d.name }),
      ...(d.email !== undefined && { email: d.email }),
      ...(d.affiliation !== undefined && { affiliation: d.affiliation }),
      ...(d.photoUrl !== undefined && { photoUrl: d.photoUrl }),
      ...(d.scholarLink !== undefined && { scholarLink: d.scholarLink }),
      ...(d.linkedinUrl !== undefined && { linkedinUrl: d.linkedinUrl }),
      ...(d.researchGateUrl !== undefined && {
        researchGateUrl: d.researchGateUrl,
      }),
      ...(d.orcidUrl !== undefined && { orcidUrl: d.orcidUrl }),
      ...(d.websiteUrl !== undefined && { websiteUrl: d.websiteUrl }),
      ...(d.bio !== undefined && { bio: d.bio }),
    };

    if (d.leadId !== undefined) {
      if (!d.leadId) {
        updates.lead = null;
      } else {
        const lead = await User.findById(d.leadId);
        if (!lead || lead.role !== "lead") {
          return jsonError("Lead not found or not a lead user", 400);
        }
        updates.lead = lead._id;
      }
    }

    const author = await Author.findByIdAndUpdate(idCheck.data, updates, {
      new: true,
    }).populate("lead", "displayName email");

    if (!author) return jsonError("Author not found", 404);
    return NextResponse.json(author);
  } catch (err) {
    console.error("Error updating author:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update author", 500);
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

  try {
    const author = await Author.findByIdAndDelete(idCheck.data);
    if (!author) return jsonError("Author not found", 404);
    return NextResponse.json({ message: "Author deleted" });
  } catch (err) {
    console.error("Error deleting author:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to delete author", 500);
  }
}
