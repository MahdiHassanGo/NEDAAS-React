import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  objectIdSchema,
  optionalEmailSchema,
  parseJsonBody,
} from "@/lib/validators";
import { Author } from "@/models/Author";

const updateAuthorSchema = z
  .object({
    name: z.string().trim().min(1, "Author name cannot be empty").max(100).optional(),
    email: optionalEmailSchema,
    affiliation: z.string().trim().max(200).optional(),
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
  if (!idCheck.success) return jsonError("Invalid author ID", 400);

  const parsed = await parseJsonBody(req, updateAuthorSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  try {
    const author = await Author.findOneAndUpdate(
      { _id: idCheck.data, lead: auth.user._id },
      {
        ...(parsed.data.name !== undefined && { name: parsed.data.name }),
        ...(parsed.data.email !== undefined && { email: parsed.data.email }),
        ...(parsed.data.affiliation !== undefined && {
          affiliation: parsed.data.affiliation,
        }),
      },
      { new: true }
    );

    if (!author) return jsonError("Author not found for this lead", 404);
    return NextResponse.json(author);
  } catch (err) {
    console.error("Error updating author:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update author", 500);
  }
}
