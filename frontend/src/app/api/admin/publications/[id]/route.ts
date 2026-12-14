import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import { syncAuthorsFromPublicationPayload } from "@/lib/teamDirectory";
import {
  authorsPayloadSchema,
  httpUrlSchema,
  objectIdSchema,
  parseJsonBody,
  quarterSchema,
} from "@/lib/validators";
import { Publication } from "@/models/Publication";
import "@/models/User";

const updatePubSchema = z
  .object({
    meta: z.string().trim().min(1).max(100).optional(),
    title: z.string().trim().min(1).max(500).optional(),
    authors: authorsPayloadSchema.optional(),
    description: z.string().trim().min(1).max(5000).optional(),
    tag: z.string().trim().min(1).max(100).optional(),
    link: httpUrlSchema.optional(),
    linkLabel: z.string().trim().max(50).optional(),
    quarter: quarterSchema.optional(),
    publisher: z.string().trim().max(100).optional(),
    scopusIndexed: z.boolean().optional(),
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

  const parsed = await parseJsonBody(req, updatePubSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  const syncedAuthors =
    d.authors !== undefined
      ? await syncAuthorsFromPublicationPayload(d.authors, auth.user._id)
      : undefined;
  const updates = {
    ...(d.meta !== undefined && { meta: d.meta }),
    ...(d.title !== undefined && { title: d.title }),
    ...(syncedAuthors !== undefined && { authors: syncedAuthors }),
    ...(d.description !== undefined && { description: d.description }),
    ...(d.tag !== undefined && { tag: d.tag }),
    ...(d.link !== undefined && { link: d.link }),
    ...(d.linkLabel !== undefined && { linkLabel: d.linkLabel || "View article" }),
    ...(d.quarter !== undefined && { quarter: d.quarter }),
    ...(d.publisher !== undefined && { publisher: d.publisher || "Other" }),
    ...(d.scopusIndexed !== undefined && { scopusIndexed: d.scopusIndexed }),
  };

  try {
    const pub = await Publication.findByIdAndUpdate(idCheck.data, updates, {
      new: true,
      runValidators: true,
    }).populate("createdBy", "email displayName");

    if (!pub) return jsonError("Publication not found", 404);
    return NextResponse.json(pub);
  } catch (err) {
    console.error("Update publication error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Invalid publication data", 400);
  }
}
