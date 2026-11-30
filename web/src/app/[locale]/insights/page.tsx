import React from "react";
import { MarketIntelligenceHub } from "@/components/intelligence/MarketIntelligenceHub";
import {
  fetchAreaPriceIndices,
  fetchCompoundReviews,
  fetchCompounds,
} from "@/lib/data/queries";
import type { Locale } from "@/lib/types/database";

export const revalidate = 60;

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
