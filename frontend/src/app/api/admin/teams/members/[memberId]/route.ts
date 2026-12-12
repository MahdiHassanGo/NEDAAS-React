import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth, USER_PUBLIC_FIELDS } from "@/lib/auth";
import { objectIdSchema, parseJsonBody } from "@/lib/validators";
import { User } from "@/models/User";

const updateTeamMemberSchema = z
  .object({
    displayName: z.string().trim().max(100).optional(),
    mobile: z.string().trim().max(20).optional(),
    studentId: z.string().trim().max(50).optional(),
    studentEmail: z.string().trim().max(200).optional(),
  })
  .strict();

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ memberId: string }> }
) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const { memberId } = await params;
  const idCheck = objectIdSchema.safeParse(memberId);
  if (!idCheck.success) return jsonError("Invalid ID format", 400);

  const parsed = await parseJsonBody(req, updateTeamMemberSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const { displayName, mobile, studentId, studentEmail } = parsed.data;

  try {
    const member = await User.findByIdAndUpdate(
      idCheck.data,
      {
        ...(displayName !== undefined && { displayName }),
        ...(mobile !== undefined && { mobile }),
        ...(studentId !== undefined && { studentId }),
        ...(studentEmail !== undefined && { studentEmail }),
      },
      { new: true, runValidators: true }
    ).select(USER_PUBLIC_FIELDS);

    if (!member) return jsonError("Member not found", 404);
    return NextResponse.json(member);
  } catch (err) {
    console.error("Update team member error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update member", 500);
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ memberId: string }> }
) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const { memberId } = await params;
  const idCheck = objectIdSchema.safeParse(memberId);
  if (!idCheck.success) return jsonError("Invalid ID format", 400);

  try {
    const member = await User.findByIdAndUpdate(
      idCheck.data,
      { lead: null },
      { new: true }
    ).select(USER_PUBLIC_FIELDS);

    if (!member) return jsonError("Member not found", 404);
    return NextResponse.json({ message: "Member removed from lead", member });
  } catch (err) {
    console.error("Remove team member error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to remove member from lead", 500);
  }
}
