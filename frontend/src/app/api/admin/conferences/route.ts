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

const createAdminConfSchema = z
  .object({
    name: z.string().trim().min(1, "name is required").max(100),
    title: z.string().trim().min(1, "title is required").max(300),
    date: z.string().trim().optional(),
    link: optionalHttpUrlSchema,
    status: confStatusSchema.optional(),
    leadId: objectIdSchema,
    authorIds: z.array(objectIdSchema).max(100).optional(),
    extraAuthorIds: z.array(objectIdSchema).max(100).optional(),
  })
  .strict();

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  try {
    const confs = await Conference.find()
      .populate("lead", "displayName email")
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation");
    return NextResponse.json(confs);
  } catch (err) {
    console.error("Get conferences error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to fetch conferences", 500);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, createAdminConfSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const d = parsed.data;
  let parsedDate: Date | undefined;
  if (d.date) {
    parsedDate = new Date(d.date);
    if (Number.isNaN(parsedDate.getTime())) {
      return jsonError("Invalid date format", 400);
    }
  }

  try {
    const lead = await User.findById(d.leadId);
    if (!lead || lead.role !== "lead") {
      return jsonError("Lead not found or not a lead user", 400);
    }

    const conf = await Conference.create({
      name: d.name,
      title: d.title,
      date: parsedDate,
      link: d.link || "",
      lead: lead._id,
      authors: d.authorIds || [],
      extraAuthors: d.extraAuthorIds || [],
      status: d.status || "submitted",
    });

    const populated = await Conference.findById(conf._id)
      .populate("lead", "displayName email")
      .populate("authors", "displayName email")
      .populate("extraAuthors", "name email affiliation");

    return NextResponse.json(populated, { status: 201 });
  } catch (err) {
    console.error("Admin create conference error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to create conference", 500);
  }
}
