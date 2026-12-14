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

const createAdminAuthorSchema = z
  .object({
    name: z.string().trim().min(1, "Author name is required").max(100),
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

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  try {
    const authors = await Author.find()
      .populate("lead", "displayName email")
      .sort({ name: 1 });
    return NextResponse.json(authors);
  } catch (err) {
    console.error("Get authors error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to fetch authors", 500);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, createAdminAuthorSchema, 260_000);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  try {
    let resolvedLead = null;
    if (d.leadId) {
      const lead = await User.findById(d.leadId);
      if (!lead || lead.role !== "lead") {
        return jsonError("Lead not found or not a lead user", 400);
      }
      resolvedLead = lead._id;
    }

    const author = await Author.create({
      name: d.name,
      email: d.email || "",
      affiliation: d.affiliation || "",
      photoUrl: d.photoUrl || "",
      scholarLink: d.scholarLink || "",
      linkedinUrl: d.linkedinUrl || "",
      researchGateUrl: d.researchGateUrl || "",
      orcidUrl: d.orcidUrl || "",
      websiteUrl: d.websiteUrl || "",
      bio: d.bio || "",
      lead: resolvedLead,
    });
    const populated = await Author.findById(author._id).populate(
      "lead",
      "displayName email"
    );
    return NextResponse.json(populated, { status: 201 });
  } catch (err) {
    console.error("Error creating author:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to create author", 500);
  }
}
