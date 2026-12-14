import HomeClient from "@/components/HomeClient";
import type { PublicationDto, TeamDirectoryResponse } from "@/lib/api";
import { getApprovedPublications } from "@/lib/publicPublications";
import { getPublicTeam } from "@/lib/teamDirectory";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialPublications: PublicationDto[] | null = null;
  let initialTeam: TeamDirectoryResponse | null = null;

  if (process.env.MONGODB_URI) {
    try {
      const [pubs, team] = await Promise.all([
        getApprovedPublications(),
        getPublicTeam(),
      ]);
      initialPublications = pubs;
      if ((team.totalUsers ?? team.totalProfiles) > 0) {
        initialTeam = team;
      }
    } catch {
      initialPublications = null;
      initialTeam = null;
    }
  }

  return (
    <HomeClient
      initialPublications={initialPublications}
      initialTeam={initialTeam}
    />
  );
}
