import React from "react";
import Link from "next/link";
import { ShieldCheck, Sparkles, Radio } from "lucide-react";
import { DaryxLogo } from "@/components/brand/DaryxLogo";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/types/database";

export function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  return (
    <footer className="bg-[#0C0E10] text-[#F4F2E9] border-t border-[#222B2E] mt-20">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#222B2E]">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <DaryxLogo variant="reversed" size="lg" />
            <p className="text-sm text-[#F4F2E9]/75 max-w-md leading-relaxed">
              {dict.subTagline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0B4A3A]/30 border border-[#0B4A3A] text-xs text-[#F4F2E9]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C59F53]" />
                <span>100% PostgreSQL RLS</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#12191B] border border-[#222B2E] text-xs text-[#C59F53]">
                <Radio className="w-3.5 h-3.5 text-[#0B4A3A] brightness-150" />
                <span>Supabase Realtime &lt;300ms</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#12191B] border border-[#222B2E] text-xs text-[#F4F2E9]/80">
                <Sparkles className="w-3.5 h-3.5 text-[#C59F53]" />
                <span>Next.js + Flutter Sync</span>
              </span>
            </div>
          </div>

          {/* Prime Destinations */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59F53]">
              {isAr ? "الوجهات المعمارية الرئيسية" : "Prime Architectural Precincts"}
            </h3>
            <ul className="space-y-2 text-sm text-[#F4F2E9]/75">
              <li>
                <Link href={`/${locale}?city=New+Cairo#catalog`} className="hover:text-[#C59F53] transition-colors">
                  {isAr ? "التجمع الخامس والقاهرة الجديدة (ميفيدا • المربع الذهبي)" : "Fifth Settlement & New Cairo (Mivida • Golden Square)"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}?city=Sheikh+Zayed#catalog`} className="hover:text-[#C59F53] transition-colors">
                  {isAr ? "الشيخ زايد وزايد الجديدة (أبراج زد)" : "Sheikh Zayed & New Zayed (ZED Signature Towers)"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}?city=North+Coast#catalog`} className="hover:text-[#C59F53] transition-colors">
                  {isAr ? "الساحل الشمالي وسيدي عبد الرحمن (مراسي)" : "North Coast & Sidi Abdelrahman (Marassi Lagoon)"}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}?city=New+Administrative+Capital#catalog`} className="hover:text-[#C59F53] transition-colors">
                  {isAr ? "العاصمة الإدارية الجديدة (إل بوسكو • الحي المالي)" : "New Administrative Capital (IL Bosco • CBD Iconic Plaza)"}
                </Link>
              </li>
            </ul>
          </div>

          {/* Brand Specification Sheet 03 Swatches */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59F53]">
              {isAr ? "نظام الهوية البصرية Daryx" : "Daryx Brand System 03"}
            </h3>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="p-2 rounded-lg bg-[#0B4A3A] border border-white/10 text-white">
                <div className="font-bold">Deep Teal</div>
                <div className="opacity-80">#0B4A3A</div>
              </div>
              <div className="p-2 rounded-lg bg-[#12191B] border border-white/10 text-white">
                <div className="font-bold">Charcoal</div>
                <div className="opacity-80">#12191B</div>
              </div>
              <div className="p-2 rounded-lg bg-[#C59F53] text-[#0C0E10]">
                <div className="font-bold">Warm Gold</div>
                <div className="opacity-80">#C59F53</div>
              </div>
              <div className="p-2 rounded-lg bg-[#F4F2E9] text-[#0C0E10]">
                <div className="font-bold">Off-White</div>
                <div className="opacity-80">#F4F2E9</div>
              </div>
              <div className="p-2 rounded-lg bg-[#0C0E10] border border-white/15 text-white">
                <div className="font-bold">Onyx</div>
                <div className="opacity-80">#0C0E10</div>
              </div>
              <div className="p-2 rounded-lg bg-[#FFFFFF] text-[#0C0E10]">
                <div className="font-bold">Optic</div>
                <div className="opacity-80">#FFFFFF</div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F4F2E9]/60">
          <p>{dict.footer.rights}</p>
          <div className="flex items-center gap-4">
            <Link href="/sitemap.xml" className="hover:text-[#C59F53] transition-colors">
              sitemap.xml
            </Link>
            <Link href="/robots.txt" className="hover:text-[#C59F53] transition-colors">
              robots.txt
            </Link>
            <Link href={`/${locale}/crm`} className="hover:text-[#C59F53] transition-colors">
              {dict.nav.crm}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
