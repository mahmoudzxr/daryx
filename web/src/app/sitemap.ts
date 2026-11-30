import type { MetadataRoute } from "next";
import { fetchPublishedProperties } from "@/lib/data/queries";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://daryx.vercel.app";
  const properties = await fetchPublishedProperties();

  const publicSections = [
    "",
    "/buy",
    "/rent",
    "/projects",
    "/areas",
    "/brokers",
    "/insights",
  ];

  const staticRoutes: MetadataRoute.Sitemap = publicSections.flatMap(
    (section) => [
      {
        url: `${siteUrl}/en${section}`,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: section === "" ? 1.0 : 0.85,
      },
      {
        url: `${siteUrl}/ar${section}`,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: section === "" ? 1.0 : 0.85,
      },
    ]
  );

  const propertyRoutes: MetadataRoute.Sitemap = properties.flatMap((prop) => [
    {
      url: `${siteUrl}/en/properties/${prop.slug}`,
      lastModified: new Date(prop.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
    {
      url: `${siteUrl}/ar/properties/${prop.slug}`,
      lastModified: new Date(prop.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    },
  ]);

  return [...staticRoutes, ...propertyRoutes];
}
