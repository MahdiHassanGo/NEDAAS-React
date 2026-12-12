import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import { optionalEmailSchema, parseJsonBody } from "@/lib/validators";
import { Author } from "@/models/Author";

const createAuthorSchema = z
  .object({
    name: z.string().trim().min(1, "Author name is required").max(100),
    email: optionalEmailSchema,
    affiliation: z.string().trim().max(200).optional(),
  })
  .strict();

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  try {
    const authors = await Author.find({ lead: auth.user._id }).sort({
      createdAt: -1,
    });
    return NextResponse.json(authors);
  } catch (err) {
    console.error("Error loading authors:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to load authors", 500);
  }
}

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, createAuthorSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  try {
    const author = await Author.create({
      lead: auth.user._id,
      name: parsed.data.name,
      email: parsed.data.email || "",
      affiliation: parsed.data.affiliation || "",
    });
    return NextResponse.json(author, { status: 201 });
  } catch (err) {
    console.error("Error creating author:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to create author", 500);
  }
}
