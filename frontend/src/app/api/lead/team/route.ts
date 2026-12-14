import { NextResponse } from "next/server";
import { jsonError, requireAuth } from "@/lib/auth";
import { User } from "@/models/User";

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["lead", "admin"]);
  if ("error" in auth) return auth.error;

  try {
    const lead = await User.findById(auth.user._id).select(
      "_id displayName email scholarLink designation affiliation"
    );
    if (!lead) return jsonError("Lead not found", 404);
    const members = await User.find({ lead: lead._id }).select(
      "displayName email mobile studentId studentEmail scholarLink designation affiliation"
    );
    return NextResponse.json({ lead, members });
  } catch (err) {
    console.error("Error loading team:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to load team", 500);
  }
}
