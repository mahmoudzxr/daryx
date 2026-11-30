import type { Metadata } from "next";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import React from "react";
import { CustomerAccountPortal } from "@/components/account/CustomerAccountPortal";
import type { Locale } from "@/lib/types/database";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = rawLocale === "ar" ? "ar" : "en";
  return buildLocalizedMetadata({
    locale,
    path: "/account",
    titleEn: "My Customer Account — Saved Homes & Viewings",
    titleAr: "حسابي — المحفوظات ومواعيد المعاينة",
    descriptionEn: "Manage your DARYX customer profile, saved residences, search alerts, and private viewing schedule.",
    descriptionAr: "إدارة حسابك الشخصي على داريكس، الوحدات المحفوظة، تنبيهات البحث، ومواعيد المعاينات.",
    noIndex: true,
  });
}

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  return <CustomerAccountPortal locale={locale} />;
}
