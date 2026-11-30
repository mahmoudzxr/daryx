import React from "react";
import { PropertySearchWorkspace } from "@/components/catalog/PropertySearchWorkspace";
import { fetchPublishedProperties } from "@/lib/data/queries";
import type { Locale } from "@/lib/types/database";

export const revalidate = 60;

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
