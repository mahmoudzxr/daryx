import React from "react";
import { CustomerAccountPortal } from "@/components/account/CustomerAccountPortal";
import type { Locale } from "@/lib/types/database";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  return <CustomerAccountPortal locale={locale} />;
}
