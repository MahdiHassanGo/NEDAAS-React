import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import { safeUrl } from "@/lib/safeUrl";
import { syncAuthorsFromPublicationPayload } from "@/lib/teamDirectory";
import {
  authorsPayloadSchema,
  doiOrUrlSchema,
  objectIdSchema,
  optionalHttpUrlSchema,
  parseJsonBody,
} from "@/lib/validators";
import { Conference } from "@/models/Conference";
import { Publication } from "@/models/Publication";

const publishPaperSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required").max(500),
    authors: authorsPayloadSchema,
    description: z.string().trim().min(1, "Description is required").max(2000),
    doi: doiOrUrlSchema,
    meta: z.string().trim().max(100).optional(),
    tag: z.string().trim().max(100).optional(),
    link: optionalHttpUrlSchema,
    linkLabel: z.string().trim().max(50).optional(),
  })
  .strict();

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid conference ID", 400);

  const parsed = await parseJsonBody(req, publishPaperSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const { title, authors, description, doi, meta, tag, link, linkLabel } =
    parsed.data;

  const cleanDoi = doi || "";
  const resolvedLink =
    (link || "") ||
    (cleanDoi
      ? safeUrl(cleanDoi) || `https://doi.org/${cleanDoi}`
      : "");

  if (!resolvedLink || !safeUrl(resolvedLink)) {
    return jsonError("Either Paper Link or DOI Link is required", 400);
  }

  try {
    const conf = await Conference.findOne({
      _id: idCheck.data,
      lead: auth.user._id,
    });
    if (!conf) {
      return jsonError("Conference not found or not owned by this lead", 404);
    }
    if (conf.paper?.title) {
      return jsonError(
        "Paper has already been submitted for this conference",
        409
      );
    }

    const cleanMeta = meta || "Conference Paper";
    const cleanTag = tag || "Conference";
    const cleanLinkLabel = linkLabel || "View article";

    const syncedAuthors = await syncAuthorsFromPublicationPayload(
      authors,
      auth.user._id
    );

    const publication = await Publication.create({
      meta: cleanMeta,
      title,
      authors: syncedAuthors,
      description,
      tag: cleanTag,
      link: resolvedLink,
      linkLabel: cleanLinkLabel,
      status: "pending",
      createdBy: auth.user._id,
    });

    conf.paper = {
      title,
      authors: syncedAuthors,
      description,
      doi: cleanDoi,
      meta: cleanMeta,
      tag: cleanTag,
      link: resolvedLink,
      linkLabel: cleanLinkLabel,
    };
    await conf.save();

    return NextResponse.json(
      {
        message: "Paper submitted for publication review",
        conference: conf,
        publication,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error publishing paper:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to publish paper", 500);
  }
}
