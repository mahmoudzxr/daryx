import React from "react";
import { SupplierApplicationFlow } from "@/components/account/SupplierApplicationFlow";
import type { Locale } from "@/lib/types/database";

export default async function ApplyToSupplyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  return <SupplierApplicationFlow locale={locale} />;
}
