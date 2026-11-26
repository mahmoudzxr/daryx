import type { MetadataRoute } from "next";
import { fetchPublishedProperties } from "@/lib/data/queries";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://daryx.vercel.app";
  const properties = await fetchPublishedProperties();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/en`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
      alternates: {
        languages: {
          en: `${siteUrl}/en`,
          ar: `${siteUrl}/ar`,
        },
      },
    },
    {
      url: `${siteUrl}/ar`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
      alternates: {
        languages: {
          en: `${siteUrl}/en`,
          ar: `${siteUrl}/ar`,
        },
      },
    },
    {
      url: `${siteUrl}/en/intelligence`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
      alternates: {
        languages: {
          en: `${siteUrl}/en/intelligence`,
          ar: `${siteUrl}/ar/intelligence`,
        },
      },
    },
    {
      url: `${siteUrl}/ar/intelligence`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.85,
      alternates: {
        languages: {
          en: `${siteUrl}/en/intelligence`,
          ar: `${siteUrl}/ar/intelligence`,
        },
      },
    },
  ];

  const propertyRoutes: MetadataRoute.Sitemap = properties.flatMap((prop) => [
    {
      url: `${siteUrl}/en/properties/${prop.slug}`,
      lastModified: new Date(prop.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.9,
      alternates: {
        languages: {
          en: `${siteUrl}/en/properties/${prop.slug}`,
          ar: `${siteUrl}/ar/properties/${prop.slug}`,
        },
      },
    },
    {
      url: `${siteUrl}/ar/properties/${prop.slug}`,
      lastModified: new Date(prop.created_at),
      changeFrequency: "weekly" as const,
      priority: 0.9,
      alternates: {
        languages: {
          en: `${siteUrl}/en/properties/${prop.slug}`,
          ar: `${siteUrl}/ar/properties/${prop.slug}`,
        },
      },
    },
  ]);

  return [...staticRoutes, ...propertyRoutes];
}
