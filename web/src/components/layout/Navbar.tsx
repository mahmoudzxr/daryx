"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Building2,
  Compass,
  Globe,
  LayoutDashboard,
  Layers,
} from "lucide-react";
import { DaryxLogo } from "@/components/brand/DaryxLogo";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { CurrencyCode, Locale } from "@/lib/types/database";

interface NavbarProps {
  locale: Locale;
  compareCount?: number;
  onOpenCompare?: () => void;
  displayCurrency?: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
}

export function Navbar({
  locale,
  compareCount = 0,
  onOpenCompare,
  displayCurrency = "EGP",
  onCurrencyChange,
}: NavbarProps) {
  const dict = getDictionary(locale);
  const isAr = locale === "ar";
  const pathname = usePathname();

  const targetLocale: Locale = locale === "ar" ? "en" : "ar";
  const switchedPath = pathname
    ? pathname.replace(/^\/(en|ar)(\/|$)/, `/${targetLocale}$2`)
    : `/${targetLocale}`;

  return (
    <header className="sticky top-0 z-50 bg-[#12191B]/95 backdrop-blur-md border-b border-[#222B2E] text-white">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3">
        {/* Official Reversed Daryx Brandmark */}
        <Link
          href={`/${locale}`}
          className="focus:outline-none group transition-opacity hover:opacity-95 shrink-0"
        >
          <DaryxLogo variant="reversed" size="md" />
        </Link>

        {/* Primary Architectural Navigation Links (4 Connected Pillars) */}
        <nav className="hidden xl:flex items-center gap-1 text-xs lg:text-sm font-medium">
          <Link
            href={`/${locale}#catalog`}
            className="px-3 py-2 rounded-lg text-[#F4F2E9]/90 hover:text-white hover:bg-white/5 transition-colors inline-flex items-center gap-1.5"
          >
            <Building2 className="w-4 h-4 text-[#C59F53]" />
            <span>{dict.nav.properties}</span>
          </Link>
          <Link
            href={`/${locale}#map-explorer`}
            className="px-3 py-2 rounded-lg text-[#F4F2E9]/90 hover:text-white hover:bg-white/5 transition-colors inline-flex items-center gap-1.5"
          >
            <Compass className="w-4 h-4 text-[#0B4A3A] brightness-175" />
            <span>{dict.nav.mapSearch}</span>
          </Link>
          <Link
            href={`/${locale}#compounds`}
            className="px-3 py-2 rounded-lg text-[#F4F2E9]/90 hover:text-white hover:bg-white/5 transition-colors inline-flex items-center gap-1.5"
          >
            <Layers className="w-4 h-4 text-[#C59F53]" />
            <span>{dict.nav.compounds}</span>
          </Link>
          <Link
            href={`/${locale}/intelligence`}
            className="px-3 py-2 rounded-lg text-[#F4F2E9]/90 hover:text-white hover:bg-white/5 transition-colors inline-flex items-center gap-1.5"
          >
            <BarChart3 className="w-4 h-4 text-[#C59F53]" />
            <span>{isAr ? "تحليلات السوق والمجتمع" : "Market Intelligence"}</span>
          </Link>
        </nav>

        {/* Right Actions: Regional Currency, Shortlist/Compare, Pro CRM, Bilingual Switcher */}
        <div className="flex items-center gap-2">
          {onCurrencyChange && (
            <select
              aria-label="Select Display Currency"
              value={displayCurrency}
              onChange={(e) =>
                onCurrencyChange(e.target.value as CurrencyCode)
              }
              className="px-2.5 py-2 rounded-lg bg-white/5 border border-[#222B2E] text-[#C59F53] text-xs font-extrabold focus:outline-none focus:border-[#C59F53] cursor-pointer"
            >
              <option value="EGP" className="bg-[#12191B] text-white">
                🇪🇬 EGP
              </option>
              <option value="SAR" className="bg-[#12191B] text-white">
                🇸🇦 SAR
              </option>
              <option value="AED" className="bg-[#12191B] text-white">
                🇦🇪 AED
              </option>
              <option value="USD" className="bg-[#12191B] text-white">
                🌐 USD
              </option>
            </select>
          )}

          {compareCount > 0 && onOpenCompare && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="px-3 py-2 rounded-lg bg-[#C59F53]/15 border border-[#C59F53]/50 text-[#C59F53] text-xs font-semibold tracking-wide hover:bg-[#C59F53]/25 transition-all inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{dict.nav.compare}</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#C59F53] text-[#0C0E10] font-bold text-[11px]">
                {compareCount}
              </span>
            </button>
          )}

          <Link
            href={`/${locale}/crm`}
            className="px-3.5 py-2 rounded-lg bg-[#0B4A3A] hover:bg-[#08382B] text-white text-xs sm:text-sm font-semibold tracking-wide border border-[#C59F53]/30 shadow-sm transition-all inline-flex items-center gap-1.5"
          >
            <LayoutDashboard className="w-4 h-4 text-[#C59F53]" />
            <span className="hidden sm:inline">{dict.nav.crm}</span>
          </Link>

          <Link
            href={switchedPath}
            className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-[#222B2E] text-[#F4F2E9] text-xs sm:text-sm font-semibold transition-colors inline-flex items-center gap-1.5"
            aria-label="Switch language between Arabic and English"
          >
            <Globe className="w-3.5 h-3.5 text-[#C59F53]" />
            <span>{dict.nav.switchLang}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
