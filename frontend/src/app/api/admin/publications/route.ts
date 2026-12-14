import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import { syncAuthorsFromPublicationPayload } from "@/lib/teamDirectory";
import {
  authorsPayloadSchema,
  httpUrlSchema,
  parseJsonBody,
  quarterSchema,
} from "@/lib/validators";
import { Publication } from "@/models/Publication";
import "@/models/User";

const createPubSchema = z
  .object({
    meta: z.string().trim().min(1, "Meta is required").max(100),
    title: z.string().trim().min(1, "Title is required").max(500),
    authors: authorsPayloadSchema,
    description: z.string().trim().min(1, "Description is required").max(5000),
    tag: z.string().trim().min(1, "Tag is required").max(100),
    link: httpUrlSchema,
    linkLabel: z.string().trim().max(50).optional(),
    quarter: quarterSchema.optional(),
    publisher: z.string().trim().max(100).optional(),
    scopusIndexed: z.boolean().optional(),
  })
  .strict();

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  try {
    const publications = await Publication.find()
      .populate("createdBy", "email displayName")
      .sort({ createdAt: -1 });
    return NextResponse.json(publications);
  } catch (err) {
    console.error("Get publications error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to fetch publications", 500);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, createPubSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  try {
    const syncedAuthors = await syncAuthorsFromPublicationPayload(
      d.authors,
      auth.user._id
    );
    const pub = await Publication.create({
      meta: d.meta,
      title: d.title,
      authors: syncedAuthors,
      description: d.description,
      tag: d.tag,
      link: d.link,
      linkLabel: d.linkLabel || "View article",
      quarter: d.quarter || "Other",
      publisher: d.publisher || "Other",
      scopusIndexed: Boolean(d.scopusIndexed),
      status: "approved",
      createdBy: auth.user._id,
    });
    return NextResponse.json(pub, { status: 201 });
  } catch (err) {
    console.error("Create publication error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Invalid publication data", 400);
  }
}
