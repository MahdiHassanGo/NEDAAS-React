import type { MetadataRoute } from "next";
import { getApprovedPublications } from "@/lib/publicPublications";
import { getPublicTeam } from "@/lib/teamDirectory";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: "https://www.nedaas.org/",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://www.nedaas.org/publications",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: "https://www.nedaas.org/founding-members",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];

  if (!process.env.MONGODB_URI) {
    return staticRoutes;
  }

  try {
    const [pubs, team] = await Promise.all([
      getApprovedPublications(),
      getPublicTeam(),
    ]);
    const pubRoutes: MetadataRoute.Sitemap = pubs.map((pub) => ({
      url: `https://www.nedaas.org/publications/${pub._id}`,
      lastModified: pub.createdAt ? new Date(pub.createdAt) : new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    }));

    const allTeam = [
      ...team.groups.director,
      ...team.groups.deputyDirectors,
      ...team.groups.advisors,
      ...team.groups.leads,
      ...team.groups.associates,
      ...team.groups.members,
      ...team.groups.hrm,
      ...team.groups.designer,
      ...team.groups.it,
    ];
    const profileRoutes: MetadataRoute.Sitemap = allTeam.map((p) => ({
      url: `https://www.nedaas.org/profile/${p._id}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    return [...staticRoutes, ...pubRoutes, ...profileRoutes];
  } catch {
    return staticRoutes;
  }
}
