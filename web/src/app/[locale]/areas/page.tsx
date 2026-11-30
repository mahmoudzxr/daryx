import type { Metadata } from "next";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import React from "react";
import Link from "next/link";
import { MapPin, TrendingUp } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { fetchAreaPriceIndices } from "@/lib/data/queries";
import { formatEGP } from "@/lib/i18n/dictionaries";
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
    path: "/areas",
    titleEn: "Egypt Real Estate Area Guides & Median Price per m²",
    titleAr: "دليل مناطق مصر العقارية ومتوسط سعر المتر",
    descriptionEn: "Explore live asking-price medians per square meter, YoY growth, and neighborhood guides for New Cairo, Sheikh Zayed, North Coast, and New Capital.",
    descriptionAr: "تعرّف على وسيط سعر المتر ونسبة النمو السنوي ودليل الأحياء في القاهرة الجديدة والشيخ زايد والساحل الشمالي والعاصمة الإدارية.",
    noIndex: false,
  });
}

export default async function AreasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isAr = locale === "ar";
  const indices = await fetchAreaPriceIndices();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#0C1014]">
      <Navbar locale={locale} />

      <main className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 flex-1">
        <div className="border-b border-[#DDD9CF] pb-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#054C4B]">
            {isAr ? "دليل المناطق والأحياء" : "AREAS & LOCATION GUIDES"}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C1014]">
            {isAr
              ? "استكشف المناطق ومؤشرات أسعار المتر"
              : "Explore Areas & Asking-Price Benchmarks"}
          </h1>
          <p className="text-sm text-[#626A68] max-w-2xl">
            {isAr
              ? "مقارنة أسعار العرض للمتر المربع، نسب العائد الإيجاري الاسترشادي، وحجم العينة لكل منطقة."
              : "Compare median asking prices per m², indicative rental yields, and sample sizes across Egypt's primary real estate hubs."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {indices.map((area) => (
            <div
              key={area.id}
              className="bg-white rounded-2xl border border-[#DDD9CF] p-6 flex flex-col justify-between space-y-5 hover:border-[#054C4B] transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0C1014] flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#054C4B]" />
                      <span>{isAr ? area.city_ar : area.city_en}</span>
                    </h2>
                    <p className="text-xs text-[#626A68] mt-0.5">
                      {isAr ? area.district_ar : area.district_en}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-md bg-[#F1EEE6] text-[#054C4B] text-[11px] font-bold">
                    n = {area.sample_size}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#DDD9CF]">
                  <div className="p-3 rounded-xl bg-[#F7F4EC]">
                    <div className="text-[11px] text-[#626A68]">
                      {isAr ? "وسيط سعر العرض / م²" : "Median Asking / m²"}
                    </div>
                    <div className="text-base font-extrabold text-[#0C1014] mt-0.5 tabular-nums">
                      {formatEGP(area.median_asking_price_sqm, locale)}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#F7F4EC]">
                    <div className="text-[11px] text-[#626A68]">
                      {isAr ? "العائد الإيجاري المقدر" : "Est. Gross Yield"}
                    </div>
                    <div className="text-base font-extrabold text-[#054C4B] mt-0.5 tabular-nums flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" />
                      {area.estimated_gross_yield_pct}%
                    </div>
                  </div>
                </div>

                <div className="text-[11px] text-[#626A68]">
                  {isAr ? "تصنيف البيانات:" : "Data Class:"}{" "}
                  <strong className="text-[#0C1014]">
                    {area.data_class.replace(/_/g, " ")}
                  </strong>{" "}
                  · {area.period_label}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Link
                  href={`/${locale}/buy?q=${encodeURIComponent(area.city_en)}`}
                  className="flex-1 py-2 rounded-lg bg-[#054C4B] text-white text-center text-xs font-bold"
                >
                  {isAr ? "وحدات للبيع" : "Homes for Sale"}
                </Link>
                <Link
                  href={`/${locale}/insights`}
                  className="px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-[#0C1014] text-xs font-bold"
                >
                  {isAr ? "التحليل" : "Insights"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
