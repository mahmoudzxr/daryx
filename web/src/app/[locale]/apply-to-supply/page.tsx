import type { Metadata } from "next";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import React from "react";
import { SupplierApplicationFlow } from "@/components/account/SupplierApplicationFlow";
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
    path: "/apply-to-supply",
    titleEn: "List a Property on DARYX — Supplier Verification Application",
    titleAr: "أدرج عقارك على داريكس — طلب اعتماد مورد",
    descriptionEn: "Apply as a verified Property Owner, Authorized Representative, Broker, Agency, Developer, or Property Manager on DARYX.",
    descriptionAr: "تقدم بطلب اعتماد كمالك عقار أو مفوّض أو وسيط أو وكالة أو مطور عقاري أو مدير أملاك على منصة داريكس.",
    noIndex: false,
  });
}

export default async function ApplyToSupplyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  return <SupplierApplicationFlow locale={locale} />;
}
