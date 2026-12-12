import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getRootAdminEmail,
  jsonError,
  requireAuth,
  USER_PUBLIC_FIELDS,
} from "@/lib/auth";
import { emailSchema, parseJsonBody, roleSchema } from "@/lib/validators";
import { User } from "@/models/User";

const manualUserSchema = z
  .object({
    email: emailSchema,
    displayName: z.string().trim().max(100).optional(),
    role: roleSchema,
  })
  .strict();

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, manualUserSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const { email, displayName, role } = parsed.data;
  const rootEmail = getRootAdminEmail();
  const finalRole = email === rootEmail ? "admin" : role;

  try {
    let user = await User.findOne({ email });

    if (user) {
      user.role = email === rootEmail ? "admin" : finalRole;
      if (displayName) user.displayName = displayName;
      await user.save();
    } else {
      user = await User.create({
        email,
        displayName: displayName || null,
        role: finalRole,
        uid: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    }

    const safeUser = await User.findById(user._id).select(USER_PUBLIC_FIELDS);
    return NextResponse.json(safeUser, { status: 201 });
  } catch (err) {
    console.error("Manual user error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to create/update user", 500);
  }
}
