import { NextResponse } from "next/server";
import { enforceRateLimit, jsonError } from "@/lib/rateLimit";
import { getPublicProfileById } from "@/lib/teamDirectory";
import { objectIdSchema } from "@/lib/validators";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const limited = enforceRateLimit(req, "public:profile-detail", 200);
  if (limited) return limited;

  const { id } = await params;
  const idCheck = objectIdSchema.safeParse(id);
  if (!idCheck.success) {
    return jsonError("Invalid profile ID format", 400);
  }

  try {
    const data = await getPublicProfileById(idCheck.data);
    if (!data) return jsonError("Researcher profile not found", 404);
    return NextResponse.json(data);
  } catch (err) {
    console.error(
      "GET /api/profiles/[id] error:",
      err instanceof Error ? err.message : "unknown"
    );
    return jsonError("Failed to load profile", 500);
  }
}
