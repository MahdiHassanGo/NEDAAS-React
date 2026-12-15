import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, requireAuth } from "@/lib/auth";
import {
  emailSchema,
  optionalScholarSchema,
  parseJsonBody,
} from "@/lib/validators";
import { User } from "@/models/User";

const createMemberSchema = z
  .object({
    email: emailSchema,
    displayName: z.string().trim().max(100).optional(),
    mobile: z.string().trim().max(20).optional(),
    studentId: z.string().trim().max(50).optional(),
    studentEmail: z.string().trim().max(200).optional(),
    scholarLink: optionalScholarSchema,
    designation: z.string().trim().max(120).optional(),
    affiliation: z.string().trim().max(500).optional(),
  })
  .strict();

export async function POST(req: Request) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  const parsed = await parseJsonBody(req, createMemberSchema);
  if (!parsed.ok) return jsonError(parsed.message, parsed.status);

  const {
    email,
    displayName,
    mobile,
    studentId,
    studentEmail,
    scholarLink,
    designation,
    affiliation,
  } = parsed.data;

  try {
    let user = await User.findOne({ email });

    if (user) {
      if (user._id.equals(auth.user._id) || user.role !== "member") {
        return jsonError("Cannot assign non-member accounts under a lead", 403);
      }
      if (user.lead && !user.lead.equals(auth.user._id)) {
        return jsonError("User already assigned under another lead", 400);
      }
      user.lead = auth.user._id;
      if (displayName) user.displayName = displayName;
      if (mobile) user.mobile = mobile;
      if (studentId) user.studentId = studentId;
      if (studentEmail) user.studentEmail = studentEmail;
      if (scholarLink !== undefined) user.scholarLink = scholarLink;
      if (designation !== undefined) user.designation = designation;
      if (affiliation !== undefined) user.affiliation = affiliation;
      await user.save();
    } else {
      user = await User.create({
        email,
        displayName: displayName || email,
        mobile: mobile || "",
        studentId: studentId || "",
        studentEmail: studentEmail || "",
        scholarLink: scholarLink || "",
        designation: designation || "Lab Member",
        affiliation: affiliation || "",
        teamGroup: "member",
        showOnHomepage: false,
        lead: auth.user._id,
        role: "member",
      });
    }

    return NextResponse.json(
      {
        _id: user._id,
        displayName: user.displayName,
        email: user.email,
        mobile: user.mobile,
        studentId: user.studentId,
        studentEmail: user.studentEmail,
        scholarLink: user.scholarLink,
        designation: user.designation,
        affiliation: user.affiliation,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Error creating member:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to create member", 500);
  }
}
