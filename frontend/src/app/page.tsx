import HomeClient from "@/components/HomeClient";
import type { PublicationDto } from "@/lib/api";
import { getApprovedPublications } from "@/lib/publicPublications";

export const revalidate = 60;

export default async function HomePage() {
  let initialPublications: PublicationDto[] | null = null;
  if (process.env.MONGODB_URI) {
    try {
      initialPublications = await getApprovedPublications();
    } catch {
      initialPublications = null;
    }
  }

  return <HomeClient initialPublications={initialPublications} />;
}
