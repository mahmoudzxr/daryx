import React from "react";
import type { Metadata } from "next";
import { StorefrontExplorer } from "@/components/catalog/StorefrontExplorer";
import {
  fetchAreaPriceIndices,
  fetchCompounds,
  fetchPublishedProperties,
} from "@/lib/data/queries";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import type { Locale } from "@/lib/types/database";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";

  return buildLocalizedMetadata({
    locale,
    path: "",
    titleEn: "DARYX | Where Architecture Meets Clarity — Verified Luxury Real Estate",
    titleAr: "داريكس (DARYX) | حيث تلتقي العمارة بالوضوح — عقارات مصر الموثقة",
    descriptionEn:
      "Search verified luxury villas, apartments, chalets, and primary developer projects across New Cairo, Sheikh Zayed, North Coast, and New Capital with explicit source provenance.",
    descriptionAr:
      "اكتشف وحدات للبيع والإيجار ومشاريع المطورين الموثقة في القاهرة الجديدة والشيخ زايد والساحل الشمالي والعاصمة الإدارية بمصدر إدراج واضح ومؤشرات أسعار حية.",
  });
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
