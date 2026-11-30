import type { Metadata } from "next";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import React from "react";
import { PropertySearchWorkspace } from "@/components/catalog/PropertySearchWorkspace";
import { fetchPublishedProperties } from "@/lib/data/queries";
import type { Locale } from "@/lib/types/database";

export const revalidate = 60;


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "ar" ? "ar" : "en";
  return buildLocalizedMetadata({
    locale,
    path: "/rent",
    titleEn: "Properties for Rent in Egypt — Luxury Apartments, Villas & Offices",
    titleAr: "عقارات للإيجار في مصر — شقق وفيلات ومكاتب فاخرة",
    descriptionEn: "Explore verified luxury residences and Grade-A offices for rent across Cairo, Zamalek, New Cairo, and Sheikh Zayed.",
    descriptionAr: "استكشف وحدات سكنية ومكاتب إدارية موثقة للإيجار في القاهرة والزمالك والقاهرة الجديدة والشيخ زايد.",
    noIndex: false,
  });
}

export default async function RentPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const properties = await fetchPublishedProperties();

  return (
    <PropertySearchWorkspace
      locale={locale}
      mode="rent"
      initialProperties={properties}
    />
  );
}
