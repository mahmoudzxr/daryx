import React from "react";
import type { Metadata } from "next";
import { MarketIntelligenceHub } from "@/components/intelligence/MarketIntelligenceHub";
import {
  fetchAreaPriceIndices,
  fetchCompoundReviews,
  fetchCompounds,
} from "@/lib/data/queries";
import type { Locale } from "@/lib/types/database";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "AqarLink Intelligence & Resident Community | Daryx (داريكس)",
  description:
    "Transparent asking-price per square metre indices, rental yield estimates, moderated resident compound reviews, and Egypt/Saudi PDPL privacy controls.",
};

export default async function IntelligencePage({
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
