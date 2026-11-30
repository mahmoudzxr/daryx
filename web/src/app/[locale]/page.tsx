import React from "react";
import type { Metadata } from "next";
import { StorefrontExplorer } from "@/components/catalog/StorefrontExplorer";
import {
  fetchAreaPriceIndices,
  fetchCompounds,
  fetchPublishedProperties,
} from "@/lib/data/queries";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/types/database";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const dict = getDictionary(locale);
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://daryx.vercel.app";

  return {
    title:
      locale === "ar"
        ? "داريكس (Daryx) | العقار برؤية معمارية واضحة — عقارات مصر الفاخرة"
        : "Daryx (داريكس) | Where Architecture Meets Clarity",
    description: dict.subTagline,
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        en: `${siteUrl}/en`,
        "ar-EG": `${siteUrl}/ar`,
      },
    },
  };
}

export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";

  const [properties, compounds, areaIndices] = await Promise.all([
    fetchPublishedProperties(),
    fetchCompounds(),
    fetchAreaPriceIndices(),
  ]);

  return (
    <StorefrontExplorer
      locale={locale}
      initialProperties={properties}
      compounds={compounds}
      areaIndices={areaIndices}
    />
  );
}
