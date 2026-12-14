import { FoundingMembersView } from "@/components/FoundingMembersView";
import type { PublicProfileDto } from "@/lib/api";
import { getPublicTeam } from "@/lib/teamDirectory";

export const dynamic = "force-dynamic";

export default async function FoundingMembersPage() {
  let initialFounding: PublicProfileDto[] | null = null;

  if (process.env.MONGODB_URI) {
    try {
      const team = await getPublicTeam();
      if (team.foundingMembers.length > 0) {
        initialFounding = team.foundingMembers;
      }
    } catch {
      initialFounding = null;
    }
  }

  return <FoundingMembersView initialFounding={initialFounding} />;
}
