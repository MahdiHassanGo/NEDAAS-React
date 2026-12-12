import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { enforceRateLimit, jsonError } from "@/lib/rateLimit";
import { objectIdSchema } from "@/lib/validators";
import { Publication } from "@/models/Publication";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const limited = enforceRateLimit(req, "public:pub-detail", 200);
  if (limited) return limited;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) {
    return jsonError("Invalid publication ID format", 400);
  }

  try {
    await connectDB();
    const pub = await Publication.findOne({
      _id: idCheck.data,
      status: "approved",
    }).select("-createdBy");

    if (!pub) return jsonError("Publication not found or not approved", 404);
    return NextResponse.json(pub);
  } catch (err) {
    console.error("Get publication detail error:", err instanceof Error ? err.message : "unknown");
    return jsonError("Failed to fetch publication details", 500);
  }
}
