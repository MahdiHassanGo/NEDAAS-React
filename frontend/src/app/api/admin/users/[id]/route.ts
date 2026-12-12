import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getRootAdminEmail,
  jsonError,
  requireAuth,
  USER_PUBLIC_FIELDS,
} from "@/lib/auth";
import {
  emailSchema,
  objectIdSchema,
  parseJsonBody,
  roleSchema,
} from "@/lib/validators";
import { User } from "@/models/User";

const updateUserSchema = z
  .object({
    displayName: z.string().trim().max(100).optional(),
    role: roleSchema.optional(),
    email: emailSchema.optional(),
    mobile: z.string().trim().max(20).optional(),
    studentId: z.string().trim().max(50).optional(),
    studentEmail: z.string().trim().max(200).optional(),
  })
  .strict();

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) return jsonError("Invalid ID format", 400);

  const parsed = await parseJsonBody(req, updateUserSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const { displayName, role, email, mobile, studentId, studentEmail } =
    parsed.data;
  const rootEmail = getRootAdminEmail();

  try {
    const user = await User.findById(idCheck.data);
    if (!user) return jsonError("User not found", 404);

    if (user.email === rootEmail) {
      if (role && role !== "admin") {
        return jsonError("Root admin role is locked to 'admin'", 403);
      }
      if (email && email !== rootEmail) {
        return jsonError("Root admin email is locked", 403);
      }
    }

    if (email && email !== user.email) {
      const conflict = await User.findOne({ email });
      if (conflict) return jsonError("Email already in use", 400);
      user.email = email;
    }

    if (displayName !== undefined) user.displayName = displayName;
    if (role !== undefined) user.role = user.email === rootEmail ? "admin" : role;
    if (mobile !== undefined) user.mobile = mobile;
    if (studentId !== undefined) user.studentId = studentId;
    if (studentEmail !== undefined) user.studentEmail = studentEmail;

    await user.save();
    const safeUser = await User.findById(user._id).select(USER_PUBLIC_FIELDS);
    return NextResponse.json(safeUser);
  } catch (err) {
    console.error("Put user error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to update user", 500);
  }
}
