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
import { User } from "@/models/User";
import "@/models/Author";

const updateAdminConfSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    title: z.string().trim().min(1).max(300).optional(),
    date: z.string().trim().optional(),
    link: optionalHttpUrlSchema,
    status: confStatusSchema.optional(),
    leadId: z.union([z.literal(""), objectIdSchema]).optional(),
    authorIds: z.array(objectIdSchema).max(100).optional(),
    extraAuthorIds: z.array(objectIdSchema).max(100).optional(),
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

  const parsed = await parseJsonBody(req, updateAdminConfSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  let parsedDate: Date | null | undefined;
  if (d.date !== undefined) {
    if (d.date === "") {
      parsedDate = null;
    } else {
      const dt = new Date(d.date);
      if (Number.isNaN(dt.getTime())) return jsonError("Invalid date format", 400);
      parsedDate = dt;
    }
  }

  try {
    const conf = await Conference.findById(idCheck.data);
    if (!conf) return jsonError("Conference not found", 404);

    if (d.leadId) {
      const lead = await User.findById(d.leadId);
      if (!lead || lead.role !== "lead") {
        return jsonError("Lead not found or not a lead user", 400);
      }
      conf.lead = lead._id;
    }

    if (d.name !== undefined) conf.name = d.name;
    if (d.title !== undefined) conf.title = d.title;
    if (parsedDate !== undefined) conf.date = parsedDate;
    if (d.link !== undefined) conf.link = d.link;
    if (d.status !== undefined) conf.status = d.status;
    if (d.authorIds !== undefined) {
      conf.authors = d.authorIds as unknown as typeof conf.authors;
    }
    if (d.extraAuthorIds !== undefined) {
      conf.extraAuthors = d.extraAuthorIds as unknown as typeof conf.extraAuthors;
    }

    await conf.save();

    const populated = await Conference.findById(conf._id)
      .populate("lead", "displayName email")
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation");

    return NextResponse.json(populated);
  } catch (err) {
    console.error("Admin update conference error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update conference", 500);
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
    const conf = await Conference.findByIdAndDelete(idCheck.data);
    if (!conf) return jsonError("Conference not found", 404);
    return NextResponse.json({ message: "Conference deleted" });
  } catch (err) {
    console.error("Admin delete conference error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to delete conference", 500);
  }
}
