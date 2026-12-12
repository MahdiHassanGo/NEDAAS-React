import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  objectIdSchema,
  parseJsonBody,
  pubStatusSchema,
} from "@/lib/validators";
import { Publication } from "@/models/Publication";
import "@/models/User";

const statusSchema = z.object({ status: pubStatusSchema }).strict();

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid ID format", 400);

  const parsed = await parseJsonBody(req, statusSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  try {
    const pub = await Publication.findByIdAndUpdate(
      idCheck.data,
      { status: parsed.data.status },
      { new: true }
    ).populate("createdBy", "email displayName");

    if (!pub) return jsonError("Publication not found", 404);
    return NextResponse.json(pub);
  } catch (err) {
    console.error("Update publication status error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update status", 500);
  }
}
