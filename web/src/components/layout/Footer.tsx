import React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { DaryxLogo } from "@/components/brand/DaryxLogo";
import type { Locale } from "@/lib/types/database";

/**
 * Section 4.2 & 15.4 — Public Storefront Footer
 * - Anchored in DARYX Dark (#0C1014).
 * - Contains ONLY public discovery, customer account, supplier application, and legal links.
 * - ZERO links to /pro dashboard or /ops console.
 */
export function Footer({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";

  return (
    <footer className="bg-[#0C1014] text-[#F7F4EC] border-t border-[#1E262C] mt-20">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5 space-y-4">
            <DaryxLogo variant="dark" size="md" />
            <p className="text-sm text-[#F7F4EC]/75 max-w-md leading-relaxed">
              {isAr
                ? "داريكس (DARYX) — منصة تكنولوجيا العقارات الموثقة لاكتشاف الوحدات السكنية والتجارية والمشاريع الجديدة في مصر والشرق الأوسط ببيانات شفافة وموثقة."
                : "DARYX is a trusted real-estate technology platform connecting buyers, renters, owners, and verified professionals with transparent inventory and area insights."}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#054C4B]/40 border border-[#054C4B] text-xs font-semibold text-[#F7F4EC]">
              <ShieldCheck className="w-4 h-4 text-[#1A8C89]" />
              <span>
                {isAr
                  ? "توثيق شفاف لمصادر الإدراج والأسعار"
                  : "Transparent Source Provenance & Verification"}
              </span>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#A3AEAC]">
              {isAr ? "استكشف داريكس" : "Explore DARYX"}
            </h3>
            <ul className="space-y-2 text-sm text-[#F7F4EC]/80">
              <li>
                <Link href={`/${locale}/buy`} className="hover:text-white transition-colors">
                  {isAr ? "عقارات للبيع" : "Properties for Sale"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/rent`} className="hover:text-white transition-colors">
                  {isAr ? "عقارات للإيجار" : "Properties for Rent"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/projects`} className="hover:text-white transition-colors">
                  {isAr ? "المشاريع الجديدة والكمبوندات" : "New Projects & Developers"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/areas`} className="hover:text-white transition-colors">
                  {isAr ? "دليل المناطق والأسعار" : "Areas & Neighborhood Guides"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/brokers`} className="hover:text-white transition-colors">
                  {isAr ? "دليل الوسطاء والوكالات" : "Verified Brokers Directory"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/insights`} className="hover:text-white transition-colors">
                  {isAr ? "رؤى ومؤشرات السوق" : "Market Insights & Guides"}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#A3AEAC]">
              {isAr ? "الحسابات والخصوصية" : "Accounts & Trust"}
            </h3>
            <ul className="space-y-2 text-sm text-[#F7F4EC]/80">
              <li>
                <Link href={`/${locale}/account`} className="hover:text-white transition-colors">
                  {isAr ? "حساب العملاء (المفضلة، البحث المحفوظ، المعاينات)" : "Customer Account (Favorites, Saved Searches, Viewings)"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/apply-to-supply`} className="hover:text-white transition-colors">
                  {isAr ? "تقديم طلب اعتماد مورد / مالك / وسيط (يتطلب موافقة)" : "Apply to Supply Properties (Approval Required)"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/insights#privacy`} className="hover:text-white transition-colors">
                  {isAr ? "حقوق البيانات والخصوصية (PDPL / GDPR)" : "Privacy & Data Subject Requests (PDPL / GDPR)"}
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="hover:text-white transition-colors">
                  Sitemap XML
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A3AEAC]">
          <p>
            © 2026 DARYX (داريكس) PropTech Platform.{" "}
            {isAr ? "جميع الحقوق محفوظة." : "All rights reserved."}
          </p>
          <p>
            {isAr
              ? "الأسعار المعروضة مقدمة من مصادرها الموثقة • التقديرات استرشادية فقط"
              : "Asking prices supplied by verified sources • Estimates are indicative only"}
          </p>
        </div>
      </div>
    </footer>
  );
}
