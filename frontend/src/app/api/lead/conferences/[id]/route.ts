import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  confStatusSchema,
  objectIdSchema,
  optionalHttpUrlSchema,
  parseJsonBody,
} from "@/lib/validators";
import { Conference } from "@/models/Conference";
import "@/models/Author";
import "@/models/User";

const updateConfSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    title: z.string().trim().min(1).max(300).optional(),
    date: z.string().trim().optional(),
    link: optionalHttpUrlSchema,
    status: confStatusSchema.optional(),
    authorIds: z.array(objectIdSchema).max(100).optional(),
    extraAuthorIds: z.array(objectIdSchema).max(100).optional(),
  })
  .strict();

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid conference ID", 400);

  const parsed = await parseJsonBody(req, updateConfSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  let parsedDate: Date | null | undefined;
  if (parsed.data.date !== undefined) {
    if (parsed.data.date === "") {
      parsedDate = null;
    } else {
      const d = new Date(parsed.data.date);
      if (Number.isNaN(d.getTime())) return jsonError("Invalid conference date", 400);
      parsedDate = d;
    }
  }

  try {
    const conf = await Conference.findOneAndUpdate(
      { _id: idCheck.data, lead: auth.user._id },
      {
        ...(parsed.data.name !== undefined && { name: parsed.data.name }),
        ...(parsed.data.title !== undefined && { title: parsed.data.title }),
        ...(parsedDate !== undefined && { date: parsedDate }),
        ...(parsed.data.link !== undefined && { link: parsed.data.link }),
        ...(parsed.data.authorIds !== undefined && {
          authors: parsed.data.authorIds,
        }),
        ...(parsed.data.extraAuthorIds !== undefined && {
          extraAuthors: parsed.data.extraAuthorIds,
        }),
        ...(parsed.data.status !== undefined && { status: parsed.data.status }),
      },
      { new: true }
    )
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation")
      .populate("lead", "displayName email");

    if (!conf) {
      return jsonError("Conference not found or not owned by this lead", 404);
    }
    return NextResponse.json(conf);
  } catch (err) {
    console.error("Error updating conference:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update conference", 500);
  }
}
