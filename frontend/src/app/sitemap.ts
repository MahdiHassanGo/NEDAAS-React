import type { MetadataRoute } from "next";
import { getApprovedPublications } from "@/lib/publicPublications";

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
    const pubs = await getApprovedPublications();
    const pubRoutes: MetadataRoute.Sitemap = pubs.map((pub) => ({
      url: `https://www.nedaas.org/publications/${pub._id}`,
      lastModified: pub.createdAt ? new Date(pub.createdAt) : new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    }));
    return [...staticRoutes, ...pubRoutes];
  } catch {
    return staticRoutes;
  }
}
