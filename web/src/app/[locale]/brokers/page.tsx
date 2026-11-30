import type { Metadata } from "next";
import { buildLocalizedMetadata } from "@/lib/seo/metadata";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Building2, CheckCircle2, Clock, PhoneCall } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { fetchAgencies, fetchBrokers } from "@/lib/data/queries";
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
    path: "/brokers",
    titleEn: "Verified Real Estate Brokers & Agencies Directory — DARYX",
    titleAr: "دليل الوسطاء والوكالات العقارية المعتمدة — داريكس",
    descriptionEn: "Connect with DARYX-approved independent brokers, luxury agencies, and developer advisors across Egypt.",
    descriptionAr: "تواصل مباشرة مع الوسطاء المعتمدين والوكالات العقارية ومستشاري المطورين الموثقين على منصة داريكس.",
    noIndex: false,
  });
}

export default async function BrokersDirectoryPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isAr = locale === "ar";
  const [brokers, agencies] = await Promise.all([
    fetchBrokers(),
    fetchAgencies(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#0C1014]">
      <Navbar locale={locale} />

      <main className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 flex-1">
        <div className="border-b border-[#DDD9CF] pb-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#054C4B]">
            {isAr
              ? "دليل المستشارين والوكالات المعتمدة"
              : "ACCOUNTABLE PROFESSIONALS DIRECTORY"}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C1014]">
            {isAr
              ? "الوسطاء والوكالات الموثقة على داريكس"
              : "Verified Brokers & Agencies"}
          </h1>
          <p className="text-sm text-[#626A68] max-w-2xl">
            {isAr
              ? "كل مستشار ووكالة في هذا الدليل تم فحص هويته وسجله التجاري ومؤشرات سرعة الاستجابة."
              : "Every broker and agency listed here has passed DARYX credential verification with transparent response-time indicators."}
          </p>
        </div>

        {/* Verified Brokers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {brokers.map((b) => {
            const name = isAr ? b.full_name_ar || b.full_name : b.full_name;
            const agency = isAr
              ? b.agency_name_ar || b.agency_name
              : b.agency_name;
            const bio = isAr ? b.bio_ar || b.bio_en : b.bio_en;

            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#F1EEE6] border border-[#DDD9CF] shrink-0">
                      {b.avatar_url ? (
                        <Image
                          src={b.avatar_url}
                          alt={name}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-extrabold text-[#054C4B]">
                          {name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h2 className="font-extrabold text-base text-[#0C1014] truncate">
                          {name}
                        </h2>
                        {b.verified && (
                          <CheckCircle2 className="w-4 h-4 text-[#054C4B] shrink-0" />
                        )}
                      </div>
                      <p className="text-xs font-semibold text-[#054C4B] truncate">
                        {agency || "DARYX Verified Advisor"}
                      </p>
                      <p className="text-[11px] text-[#626A68]">
                        {b.years_experience > 0
                          ? `${b.years_experience} ${
                              isAr ? "سنوات خبرة" : "Years Experience"
                            }`
                          : isAr
                          ? "مستشار معتمد"
                          : "Approved Supplier"}
                      </p>
                    </div>
                  </div>

                  {bio && (
                    <p className="text-xs text-[#626A68] leading-relaxed line-clamp-3">
                      {bio}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t border-[#DDD9CF] flex items-center justify-between gap-2">
                  <a
                    href={`tel:${b.phone || "+201009876543"}`}
                    className="px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-bold text-[#0C1014] inline-flex items-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-[#054C4B]" />
                    <span>{isAr ? "اتصال" : "Call"}</span>
                  </a>
                  <Link
                    href={`/${locale}/buy`}
                    className="px-3.5 py-2 rounded-lg bg-[#054C4B] text-white text-xs font-bold"
                  >
                    {isAr ? "استعراض العقارات" : "View Listings"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Verified Agencies Table */}
        <div className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-[#0C1014] flex items-center gap-2">
            <Building2 className="w-5 h-5 text-[#054C4B]" />
            <span>
              {isAr ? "الوكالات العقارية المرخصة" : "Verified Partner Agencies"}
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {agencies.map((ag) => (
              <div
                key={ag.id}
                className="p-4 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] space-y-1.5 text-xs"
              >
                <div className="font-extrabold text-sm text-[#0C1014]">
                  {isAr ? ag.name_ar : ag.name_en}
                </div>
                <div className="text-[#626A68]">
                  License: <code>{ag.license_number}</code>
                </div>
                <div className="text-[#054C4B] font-bold inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>
                    {isAr
                      ? `متوسط الاستجابة: ${ag.median_response_minutes} دقيقة`
                      : `Median Response: ${ag.median_response_minutes} mins`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
