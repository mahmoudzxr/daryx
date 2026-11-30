import type { Metadata } from "next";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import React from "react";
import { MarketIntelligenceHub } from "@/components/intelligence/MarketIntelligenceHub";
import {
  fetchAreaPriceIndices,
  fetchCompoundReviews,
  fetchCompounds,
} from "@/lib/data/queries";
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
    path: "/insights",
    titleEn: "Egypt Property Market Insights, Price Indices & Yield Analytics",
    titleAr: "تحليلات ومؤشرات السوق العقاري المصري والعائد الاستثماري",
    descriptionEn: "Transparent real estate market intelligence: asking-price indices, estimated rental yields, and moderated compound resident reviews.",
    descriptionAr: "بيانات شفافة للسوق العقاري: مؤشرات أسعار المتر، العوائد الإيجارية المقدرة، وتقييمات السكان الموثقة للكمبوندات.",
    noIndex: false,
  });
}

export default async function InsightsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";

  const [indices, reviews, compounds] = await Promise.all([
    fetchAreaPriceIndices(),
    fetchCompoundReviews(),
    fetchCompounds(),
  ]);

  return (
    <MarketIntelligenceHub
      locale={locale}
      indices={indices}
      reviews={reviews}
      compounds={compounds}
    />
  );
}
