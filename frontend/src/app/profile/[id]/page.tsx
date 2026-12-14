import type { Metadata } from "next";
import { ProfileView } from "@/components/ProfileView";
import type { ProfileDetailResponse } from "@/lib/api";
import { getPublicProfileById } from "@/lib/teamDirectory";
import { objectIdSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!process.env.MONGODB_URI || !objectIdSchema.safeParse(id).success) {
    return { title: "Researcher Profile | NEDAAS Lab" };
  }
  try {
    const data = await getPublicProfileById(id);
    if (!data) return { title: "Researcher Profile | NEDAAS Lab" };
    return {
      title: `${data.profile.displayName} | NEDAAS Lab`,
      description:
        data.profile.bio ||
        data.profile.affiliation ||
        `${data.profile.displayName} — ${data.profile.designation || "Researcher"} at NEDAAS Lab.`,
    };
  } catch {
    return { title: "Researcher Profile | NEDAAS Lab" };
  }
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let initialData: ProfileDetailResponse | null = null;

  if (process.env.MONGODB_URI && objectIdSchema.safeParse(id).success) {
    try {
      initialData = await getPublicProfileById(id);
    } catch {
      initialData = null;
    }
  }

  return <ProfileView profileId={id} initialData={initialData} />;
}
