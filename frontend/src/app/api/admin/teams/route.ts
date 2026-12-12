import { NextResponse } from "next/server";
import { jsonError, requireAuth, USER_PUBLIC_FIELDS } from "@/lib/auth";
import { User } from "@/models/User";

export async function GET(req: Request) {
  const auth = await requireAuth(req, ["admin"]);
  if ("error" in auth) return auth.error;

  try {
    const leads = await User.find({ role: "lead" }, "_id displayName email");
    const leadIds = leads.map((l) => l._id);
    const members = await User.find({ lead: { $in: leadIds } }).select(
      USER_PUBLIC_FIELDS
    );

    const grouped = leads.map((lead) => ({
      lead,
      members: members.filter(
        (m) => m.lead && m.lead.toString() === lead._id.toString()
      ),
    }));

    return NextResponse.json(grouped);
  } catch (err) {
    console.error("Get teams error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to fetch teams", 500);
  }
}
