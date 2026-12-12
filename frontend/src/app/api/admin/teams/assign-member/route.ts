import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth, USER_PUBLIC_FIELDS } from "@/lib/auth";
import { objectIdSchema, parseJsonBody } from "@/lib/validators";
import { User } from "@/models/User";

const assignSchema = z
  .object({
    memberId: objectIdSchema,
    leadId: objectIdSchema,
  })
  .strict();

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, assignSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const { memberId, leadId } = parsed.data;
  if (memberId === leadId) {
    return jsonError("User cannot be assigned as their own lead", 400);
  }

  try {
    const [member, lead] = await Promise.all([
      User.findById(memberId),
      User.findById(leadId),
    ]);

    if (!member || !lead) return jsonError("Member or Lead not found", 404);
    if (lead.role !== "lead") {
      return jsonError("Target user is not a lead", 400);
    }

    member.lead = lead._id;
    await member.save();
    const safeMember = await User.findById(member._id).select(USER_PUBLIC_FIELDS);
    return NextResponse.json(safeMember);
  } catch (err) {
    console.error("Assign member error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to assign member", 500);
  }
}
