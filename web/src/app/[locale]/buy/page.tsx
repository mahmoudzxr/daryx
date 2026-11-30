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
    path: "/buy",
    titleEn: "Properties for Sale in Egypt — Verified Villas, Apartments & Chalets",
    titleAr: "عقارات للبيع في مصر — فيلات وشقق وشاليهات موثقة",
    descriptionEn: "Browse source-verified homes for sale in New Cairo, Sheikh Zayed, North Coast, and New Capital with interactive map search and transparent pricing.",
    descriptionAr: "تصفح عقارات موثقة للبيع في القاهرة الجديدة والشيخ زايد والساحل الشمالي والعاصمة الإدارية مع بحث تفاعلي على الخريطة وأسعار شفافة.",
    noIndex: false,
  });
}

export default async function BuyPage({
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
      mode="sale"
      initialProperties={properties}
    />
  );
}
