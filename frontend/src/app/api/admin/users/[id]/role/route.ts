import { NextResponse } from "next/server";
import { z } from "zod";
import { getRootAdminEmail, jsonError, requireAuth } from "@/lib/auth";
import { objectIdSchema, parseJsonBody, roleSchema } from "@/lib/validators";
import { User } from "@/models/User";

const patchRoleSchema = z.object({ role: roleSchema }).strict();

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid ID format", 400);

  const parsed = await parseJsonBody(req, patchRoleSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  try {
    const user = await User.findById(idCheck.data).lean();
    if (!user) return jsonError("User not found", 404);

    if (user.email === getRootAdminEmail() && parsed.data.role !== "admin") {
      return jsonError("Root admin role is locked", 403);
    }

    const updated = await User.findByIdAndUpdate(
      user._id,
      { $set: { role: parsed.data.role } },
      { new: true, runValidators: true }
    )
      .select("_id email role")
      .lean();
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Patch role error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update role", 500);
  }
}
