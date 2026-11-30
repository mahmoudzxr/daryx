"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, Scale, User, X } from "lucide-react";
import { DaryxLogo } from "@/components/brand/DaryxLogo";
import { supabase } from "@/lib/supabase/client";
import type { CurrencyCode, Locale } from "@/lib/types/database";

interface NavbarProps {
  locale: Locale;
  compareCount?: number;
  onOpenCompare?: () => void;
  displayCurrency?: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
}

/**
 * Section 4.1 & 15.7 — Public Storefront Header
 * - Calm DARYX Cream (#F7F4EC) / White (#FFFFFF) canvas with DARYX Dark (#0C1014) text & DARYX Teal (#054C4B) active state.
 * - Primary tabs: Home, Buy, Rent, New Projects, Areas, Brokers, Insights.
 * - STRICTLY ZERO dashboard, broker CRM, or partner login links anywhere in the storefront!
 */
export function Navbar({
  locale,
  compareCount = 0,
  onOpenCompare,
  displayCurrency = "EGP",
  onCurrencyChange,
}: NavbarProps) {
  const isAr = locale === "ar";
  const pathname = usePathname() || `/${locale}`;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [customerEmail, setCustomerEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCustomerEmail(data.user?.email ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setCustomerEmail(session?.user?.email ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const targetLocale: Locale = isAr ? "en" : "ar";
  const switchedPath = pathname.replace(/^\/(en|ar)(\/|$)/, `/${targetLocale}$2`);

  const navItems = [
    { href: `/${locale}`, label: isAr ? "الرئيسية" : "Home", exact: true },
    { href: `/${locale}/buy`, label: isAr ? "شراء" : "Buy" },
    { href: `/${locale}/rent`, label: isAr ? "إيجار" : "Rent" },
    { href: `/${locale}/projects`, label: isAr ? "مشاريع جديدة" : "New Projects" },
    { href: `/${locale}/areas`, label: isAr ? "المناطق" : "Areas" },
    { href: `/${locale}/brokers`, label: isAr ? "الوسطاء" : "Brokers" },
    { href: `/${locale}/insights`, label: isAr ? "رؤى السوق" : "Insights" },
  ];

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 bg-[#F7F4EC]/95 backdrop-blur-md border-b border-[#DDD9CF] text-[#0C1014]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-3">
        {/* Official Light DARYX Brandmark on Calm Cream */}
        <Link href={`/${locale}`} className="shrink-0 focus:outline-none">
          <div className="hidden sm:block">
            <DaryxLogo variant="light" size="sm" />
          </div>
          <div className="sm:hidden">
            <DaryxLogo variant="light" size="sm" symbolOnly />
          </div>
        </Link>

        {/* Primary Public Discovery Tabs */}
        <nav
          aria-label="Primary Storefront Navigation"
          className="hidden xl:flex items-center gap-1 text-sm font-semibold"
        >
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg transition-colors ${
                  active
                    ? "text-[#054C4B] bg-[#054C4B]/10 font-bold"
                    : "text-[#0C1014]/80 hover:text-[#0C1014] hover:bg-[#F1EEE6]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Currency, Compare, List a Property (Application Only), Customer Account, EN/AR */}
        <div className="flex items-center gap-2">
          {onCurrencyChange && (
            <select
              aria-label="Select Display Currency"
              value={displayCurrency}
              onChange={(e) =>
                onCurrencyChange(e.target.value as CurrencyCode)
              }
              className="px-2.5 py-2 rounded-lg bg-white border border-[#DDD9CF] text-[#0C1014] text-xs font-bold focus:outline-none focus:border-[#054C4B] cursor-pointer"
            >
              <option value="EGP">EGP</option>
              <option value="SAR">SAR</option>
              <option value="AED">AED</option>
              <option value="USD">USD</option>
            </select>
          )}

          {compareCount > 0 && onOpenCompare && (
            <button
              type="button"
              onClick={onOpenCompare}
              className="px-3 py-2 rounded-lg bg-white border border-[#054C4B] text-[#054C4B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{compareCount}</span>
            </button>
          )}

          {/* Section 15.5: List a Property opens Supplier Application ONLY (never dashboard) */}
          <Link
            href={`/${locale}/apply-to-supply`}
            className="hidden md:inline-flex px-3.5 py-2 rounded-lg bg-white hover:bg-[#F1EEE6] border border-[#DDD9CF] text-[#0C1014] text-xs font-bold transition-colors"
          >
            {isAr ? "اعرض عقارك" : "List a Property"}
          </Link>

          {/* Customer Account Sign In / Profile */}
          <Link
            href={`/${locale}/account`}
            className="px-3.5 py-2 rounded-lg bg-[#054C4B] hover:bg-[#043B3A] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <User className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">
              {customerEmail
                ? isAr
                  ? "حسابي"
                  : "My Account"
                : isAr
                ? "تسجيل الدخول"
                : "Sign In"}
            </span>
          </Link>

          <Link
            href={switchedPath}
            className="px-2.5 py-2 rounded-lg bg-white hover:bg-[#F1EEE6] border border-[#DDD9CF] text-[#0C1014] text-xs font-bold inline-flex items-center gap-1"
            aria-label="Switch language"
          >
            <Globe className="w-3.5 h-3.5 text-[#054C4B]" />
            <span>{isAr ? "EN" : "عربي"}</span>
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="xl:hidden p-2 rounded-lg bg-white border border-[#DDD9CF] text-[#0C1014] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer (Public Storefront Tabs Only) */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-white border-t border-[#DDD9CF] px-4 py-4 space-y-1.5 shadow-lg">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`block px-3.5 py-2.5 rounded-lg text-sm font-semibold ${
                isActive(item.href, item.exact)
                  ? "bg-[#054C4B]/10 text-[#054C4B] font-bold"
                  : "text-[#0C1014] hover:bg-[#F7F4EC]"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-2 mt-2 border-t border-[#DDD9CF] flex flex-col gap-2">
            <Link
              href={`/${locale}/apply-to-supply`}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3.5 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-sm font-bold text-[#0C1014] text-center"
            >
              {isAr ? "تقديم طلب لعرض عقار (للملاك والوسطاء)" : "List a Property (Supplier Application)"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
