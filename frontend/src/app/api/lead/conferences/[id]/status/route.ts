import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  confStatusSchema,
  objectIdSchema,
  parseJsonBody,
} from "@/lib/validators";
import { Conference } from "@/models/Conference";
import "@/models/Author";
import "@/models/User";

const statusSchema = z.object({ status: confStatusSchema }).strict();

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid conference ID", 400);

  const parsed = await parseJsonBody(req, statusSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  try {
    const conf = await Conference.findOneAndUpdate(
      { _id: idCheck.data, lead: auth.user._id },
      { status: parsed.data.status },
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
    console.error("Error updating conference status:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update conference status", 500);
  }
}
