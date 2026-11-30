import type { Metadata } from "next";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, Calendar, CheckCircle2, MapPin } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { fetchCompounds } from "@/lib/data/queries";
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
    path: "/projects",
    titleEn: "New Developer Projects & Compounds in Egypt — 8 to 10 Year Plans",
    titleAr: "المشاريع الجديدة والكمبوندات في مصر — خطط سداد حتى 10 سنوات",
    descriptionEn: "Compare primary developer launches including Mivida, ZED West, Marassi, and IL Bosco with verified down payments and delivery timelines.",
    descriptionAr: "قارن أحدث مشاريع المطورين مثل ميفيدا وزد ويست ومراسي وإل بوسكو بمقدمات حقيقية ومواعيد استلام موثقة.",
    noIndex: false,
  });
}

export default async function NewProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isAr = locale === "ar";
  const compounds = await fetchCompounds();

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#0C1014]">
      <Navbar locale={locale} />

      <main className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 flex-1">
        <div className="border-b border-[#DDD9CF] pb-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#054C4B]">
            {isAr
              ? "السوق الأولي • مشاريع المطورين المعتمدين"
              : "PRIMARY MARKET · VERIFIED DEVELOPER PROJECTS"}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C1014]">
            {isAr
              ? "المشاريع الجديدة والكمبوندات"
              : "New Projects & Masterplan Communities"}
          </h1>
          <p className="text-sm text-[#626A68] max-w-2xl">
            {isAr
              ? "استكشف أحدث مشروعات المطورين العقاريين الموثقة، الأسعار الابتدائية المعروضة، وسنوات الاستلام وخطط التقسيط."
              : "Explore developer communities with checked payment structures, starting asking prices, and delivery milestones."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {compounds.map((c) => (
            <article
              key={c.id}
              className="bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden flex flex-col justify-between hover:border-[#054C4B] transition-colors"
            >
              <div>
                <div className="relative h-60 w-full bg-[#F1EEE6]">
                  <Image
                    src={c.cover_image}
                    alt={isAr ? c.name_ar : c.name_en}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <span className="absolute top-4 start-4 px-3 py-1 rounded-lg bg-[#0C1014]/90 text-white text-xs font-bold">
                    {isAr ? c.developer_ar : c.developer_en}
                  </span>
                  <span className="absolute top-4 end-4 px-3 py-1 rounded-lg bg-[#054C4B] text-white text-xs font-bold inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {isAr ? "مشروع مطور موثق" : "Developer Checked"}
                    </span>
                  </span>
                </div>

                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xl font-extrabold text-[#0C1014]">
                      {isAr ? c.name_ar : c.name_en}
                    </h2>
                    <span className="text-xs font-semibold text-[#626A68] inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#054C4B]" />
                      {isAr ? c.city_ar : c.city}
                    </span>
                  </div>
                  <p className="text-sm text-[#626A68] leading-relaxed">
                    {isAr ? c.description_ar : c.description_en}
                  </p>

                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#DDD9CF] text-xs">
                    <div className="p-3 rounded-lg bg-[#F7F4EC]">
                      <div className="text-[#626A68]">
                        {isAr ? "السعر الابتدائي" : "Starting Price"}
                      </div>
                      <div className="font-extrabold text-[#0C1014] mt-0.5 tabular-nums">
                        {formatEGP(c.min_price_egp, locale)}
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#F7F4EC]">
                      <div className="text-[#626A68]">
                        {isAr ? "خطة السداد" : "Payment Plan"}
                      </div>
                      <div className="font-extrabold text-[#054C4B] mt-0.5">
                        {c.min_down_payment_pct}% · {c.max_installment_years}Y
                      </div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#F7F4EC]">
                      <div className="text-[#626A68] flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{isAr ? "الاستلام" : "Delivery"}</span>
                      </div>
                      <div className="font-extrabold text-[#0C1014] mt-0.5">
                        {c.delivery_year}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-6 py-4 bg-[#F1EEE6]/60 border-t border-[#DDD9CF] flex items-center justify-between">
                <span className="text-xs text-[#626A68] inline-flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-[#054C4B]" />
                  <span>
                    {isAr ? "إدراج مباشر من المطور" : "Primary Developer Supply"}
                  </span>
                </span>
                <Link
                  href={`/${locale}/buy?q=${encodeURIComponent(c.city)}`}
                  className="px-4 py-2 rounded-lg bg-[#054C4B] hover:bg-[#043B3A] text-white text-xs font-bold"
                >
                  {isAr ? "استعراض الوحدات المتاحة ←" : "Browse Project Units →"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
