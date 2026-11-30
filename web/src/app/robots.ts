import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://daryx.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/en",
          "/ar",
          "/en/buy",
          "/ar/buy",
          "/en/rent",
          "/ar/rent",
          "/en/projects",
          "/ar/projects",
          "/en/areas",
          "/ar/areas",
          "/en/brokers",
          "/ar/brokers",
          "/en/insights",
          "/ar/insights",
          "/en/properties/",
          "/ar/properties/",
        ],
        disallow: ["/pro", "/ops", "/crm", "/en/crm", "/ar/crm", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
