import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  objectIdSchema,
  optionalScholarSchema,
  parseJsonBody,
} from "@/lib/validators";
import { User } from "@/models/User";

const updateMemberSchema = z
  .object({
    displayName: z.string().trim().max(100).optional(),
    mobile: z.string().trim().max(20).optional(),
    studentId: z.string().trim().max(50).optional(),
    studentEmail: z.string().trim().max(200).optional(),
    scholarLink: optionalScholarSchema,
    designation: z.string().trim().max(120).optional(),
    affiliation: z.string().trim().max(500).optional(),
  })
  .strict();

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ memberId: string }> }
) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  const { memberId } = await params;
  const idCheck = objectIdSchema.safeParse(memberId);
  if (!idCheck.success) return jsonError("Invalid member ID", 400);

  const parsed = await parseJsonBody(req, updateMemberSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const {
    displayName,
    mobile,
    studentId,
    studentEmail,
    scholarLink,
    designation,
    affiliation,
  } = parsed.data;

  try {
    const member = await User.findOneAndUpdate(
      { _id: idCheck.data, lead: auth.user._id },
      {
        ...(displayName !== undefined && { displayName }),
        ...(mobile !== undefined && { mobile }),
        ...(studentId !== undefined && { studentId }),
        ...(studentEmail !== undefined && { studentEmail }),
        ...(scholarLink !== undefined && { scholarLink }),
        ...(designation !== undefined && { designation }),
        ...(affiliation !== undefined && { affiliation }),
      },
      { new: true }
    ).select(
      "displayName email mobile studentId studentEmail scholarLink designation affiliation"
    );

    if (!member) return jsonError("Member not found or not under this lead", 404);
    return NextResponse.json(member);
  } catch (err) {
    console.error("Error updating member:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update member", 500);
  }
}
