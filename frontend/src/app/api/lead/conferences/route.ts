import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  objectIdSchema,
  optionalHttpUrlSchema,
  parseJsonBody,
} from "@/lib/validators";
import { Conference } from "@/models/Conference";
import "@/models/Author";
import "@/models/User";

const createConfSchema = z
  .object({
    name: z.string().trim().min(1, "Conference name is required").max(100),
    title: z.string().trim().min(1, "Conference title is required").max(300),
    date: z.string().trim().optional(),
    link: optionalHttpUrlSchema,
    authorIds: z.array(objectIdSchema).max(100).optional(),
    extraAuthorIds: z.array(objectIdSchema).max(100).optional(),
  })
  .strict();

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  try {
    const confs = await Conference.find({})
      .populate("authors", "displayName email scholarLink")
      .populate("extraAuthors", "name email affiliation scholarLink")
      .populate("lead", "displayName email")
      .sort({ createdAt: -1 });
    return NextResponse.json(confs);
  } catch (err) {
    console.error("Error loading conferences:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to load conferences", 500);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, createConfSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  let parsedDate: Date | undefined;
  if (parsed.data.date) {
    parsedDate = new Date(parsed.data.date);
    if (Number.isNaN(parsedDate.getTime())) {
      return jsonError("Invalid conference date", 400);
    }
  }

  try {
    const conf = await Conference.create({
      name: parsed.data.name,
      title: parsed.data.title,
      date: parsedDate,
      link: parsed.data.link || "",
      lead: auth.user._id,
      authors: parsed.data.authorIds || [],
      extraAuthors: parsed.data.extraAuthorIds || [],
      status: "submitted",
    });

    const populated = await Conference.findById(conf._id)
      .populate("authors", "displayName email scholarLink")
      .populate("extraAuthors", "name email affiliation scholarLink")
      .populate("lead", "displayName email");

    return NextResponse.json(populated, { status: 201 });
  } catch (err) {
    console.error("Error creating conference:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to create conference", 500);
  }
}
