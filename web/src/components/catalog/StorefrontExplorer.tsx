"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bath,
  BedDouble,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Heart,
  MapPin,
  Maximize2,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  ParallaxBackdrop,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
  TiltCard,
} from "@/components/motion/MotionPrimitives";
import { formatCurrency, getRateDisclosure } from "@/lib/regional/currency";
import {
  getDeliveryStatusLabel,
  getListingSourceLabel,
  getVerificationBadgeMeta,
} from "@/lib/search/naturalLanguageSearch";
import { supabase } from "@/lib/supabase/client";
import type {
  AreaPriceIndex,
  Compound,
  CurrencyCode,
  Locale,
  PropertyType,
  PropertyWithRelations,
} from "@/lib/types/database";

interface StorefrontExplorerProps {
  locale: Locale;
  initialProperties: PropertyWithRelations[];
  compounds: Compound[];
  areaIndices: AreaPriceIndex[];
}

/**
 * DARYX v3.0 Public Storefront Home
 * - Modern luxury gradient architecture (#0C1014 -> #054C4B -> #0C6F6D on #F7F4EC Cream)
 * - Apple & Nilo scroll-storytelling choreography (Lenis + Framer Motion)
 * - 100% live Supabase data (properties, compounds, area_price_indices, favorites)
 * - ZERO hardcoded arrays & ZERO dashboard/CRM links anywhere
 */
export function StorefrontExplorer({
  locale,
  initialProperties,
  compounds,
  areaIndices,
}: StorefrontExplorerProps) {
  const isAr = locale === "ar";
  const router = useRouter();

  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>("EGP");
  const [searchMode, setSearchMode] = useState<"buy" | "rent" | "projects">(
    "buy"
  );
  const [locationQuery, setLocationQuery] = useState("");
  const [propertyType, setPropertyType] = useState<"all" | PropertyType>("all");
  const [maxPrice, setMaxPrice] = useState<string>("0");
  const [minBeds, setMinBeds] = useState<string>("0");

  // Live favorite state synced with Supabase `public.favorites` (or localStorage for guests)
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [userId, setUserId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const sb = supabase;
    sb.auth.getUser().then(async ({ data }) => {
      const uid = data.user?.id ?? null;
      setUserId(uid);
      if (uid) {
        const { data: favs } = await sb
          .from("favorites")
          .select("property_id")
          .eq("user_id", uid);
        if (favs) {
          setFavoriteIds(new Set(favs.map((f: { property_id: string }) => f.property_id)));
        }
      } else {
        try {
          const saved = JSON.parse(localStorage.getItem("daryx_favorites") || "[]");
          if (Array.isArray(saved)) setFavoriteIds(new Set(saved));
        } catch {
          // ignore storage errors
        }
      }
    });
  }, []);

  const toggleFavorite = async (e: React.MouseEvent, propertyId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const isSaved = favoriteIds.has(propertyId);
    const next = new Set(favoriteIds);
    if (isSaved) next.delete(propertyId);
    else next.add(propertyId);
    setFavoriteIds(next);

    if (userId) {
      const sb = supabase;
      if (isSaved) {
        await sb
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("property_id", propertyId);
      } else {
        await sb
          .from("favorites")
          .upsert({ user_id: userId, property_id: propertyId });
      }
    } else {
      try {
        localStorage.setItem("daryx_favorites", JSON.stringify(Array.from(next)));
      } catch {
        // ignore
      }
    }

    setToast(
      isSaved
        ? isAr
          ? "تمت إزالة العقار من المحفوظات"
          : "Removed from Saved Homes"
        : isAr
        ? "تم حفظ العقار في قائمتك"
        : "Saved to your Favorites"
    );
    setTimeout(() => setToast(null), 2400);
  };

  const featuredProperties = useMemo(
    () => initialProperties.slice(0, 6),
    [initialProperties]
  );

  // Dynamically pick the flagship hero property from live Supabase data
  const heroProperty = useMemo(
    () =>
      initialProperties.find((p) => p.is_featured) ||
      initialProperties[0] ||
      null,
    [initialProperties]
  );

  // Dynamically derive popular areas from live Supabase `area_price_indices` + property imagery
  const liveAreas = useMemo(() => {
    const byCity = new Map<string, AreaPriceIndex>();
    for (const idx of areaIndices) {
      const existing = byCity.get(idx.city_en);
      if (!existing || idx.period_label > existing.period_label) {
        byCity.set(idx.city_en, idx);
      }
    }
    return Array.from(byCity.values())
      .slice(0, 4)
      .map((idx) => {
        const matchedProp = initialProperties.find(
          (p) => p.city.toLowerCase() === idx.city_en.toLowerCase()
        );
        const matchedCompound = compounds.find(
          (c) => c.city.toLowerCase() === idx.city_en.toLowerCase()
        );
        const listingCount = initialProperties.filter(
          (p) => p.city.toLowerCase() === idx.city_en.toLowerCase()
        ).length;

        return {
          ...idx,
          listingCount,
          image:
            matchedCompound?.cover_image ||
            matchedProp?.media?.[0]?.public_url ||
            "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80",
        };
      });
  }, [areaIndices, initialProperties, compounds]);

  // Live metrics computed directly from Supabase rows
  const liveMetrics = useMemo(() => {
    const verifiedCount = initialProperties.filter(
      (p) => Boolean(p.verification_level)
    ).length;
    const avgYoy =
      liveAreas.length > 0
        ? (
            liveAreas.reduce((sum, a) => sum + Number(a.yoy_change_pct || 0), 0) /
            liveAreas.length
          ).toFixed(1)
        : "0.0";
    return {
      totalListings: initialProperties.length,
      verifiedCount,
      totalCompounds: compounds.length,
      avgYoy,
    };
  }, [initialProperties, compounds, liveAreas]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchMode === "projects") {
      router.push(
        `/${locale}/projects${
          locationQuery.trim() ? `?q=${encodeURIComponent(locationQuery.trim())}` : ""
        }`
      );
      return;
    }
    const params = new URLSearchParams();
    if (locationQuery.trim()) params.set("q", locationQuery.trim());
    if (propertyType !== "all") params.set("type", propertyType);
    if (maxPrice !== "0") params.set("maxPrice", maxPrice);
    if (minBeds !== "0") params.set("beds", minBeds);
    const qs = params.toString();
    router.push(`/${locale}/${searchMode}${qs ? `?${qs}` : ""}`);
  };

  const rateDisclosure = getRateDisclosure(displayCurrency, locale);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#0C1014]">
      <Navbar
        locale={locale}
        displayCurrency={displayCurrency}
        onCurrencyChange={setDisplayCurrency}
      />

      {rateDisclosure && (
        <div className="bg-daryx-teal-gradient text-white text-xs py-2 px-4 text-center font-medium">
          {rateDisclosure}
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 end-6 z-50 px-4 py-3 rounded-xl bg-daryx-hero text-white text-xs font-bold shadow-xl border border-white/15 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}

      {/* ================= CHAPTER 1: ARCHITECTURAL MODERN GRADIENT HERO ================= */}
      <section className="relative overflow-hidden bg-daryx-hero text-white">
        {/* Subtle luminous atmospheric accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -end-32 w-[540px] h-[540px] rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #0C6F6D 0%, transparent 70%)",
          }}
        />

        <div className="relative max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left 7 Columns: Editorial Narrative + Frosted Glass Search */}
            <ScrollReveal className="lg:col-span-7 space-y-6" y={20}>
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-dark text-[11px] font-bold uppercase tracking-[0.18em] text-[#F7F4EC]">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  <span>
                    {isAr
                      ? "داريكس • حيث تلتقي العمارة بالوضوح"
                      : "DARYX • WHERE ARCHITECTURE MEETS CLARITY"}
                  </span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold tracking-tight leading-[1.06] text-white">
                  {isAr
                    ? "اكتشف المكان الذي يشبهك، ببيانات حقيقية ومصدر موثق."
                    : "Find a place that feels right, backed by verified clarity."}
                </h1>

                <p className="text-base sm:text-lg text-white/75 max-w-xl leading-relaxed">
                  {isAr
                    ? "منصة عقارية معمارية تربطك مباشرة بوحدات موثقة، مشاريع مطورين، ومؤشرات أسعار حية لكل منطقة — بدون إعلانات مكررة."
                    : "An architectural property marketplace connecting you to live verified residences, primary developer launches, and transparent area price indices."}
                </p>
              </div>

              {/* Frosted Glass Search Module */}
              <form
                onSubmit={handleHeroSearch}
                className="bg-white/95 backdrop-blur-xl text-[#0C1014] rounded-2xl border border-white/40 p-4 sm:p-5 shadow-2xl space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex p-1 rounded-xl bg-[#F1EEE6] border border-[#DDD9CF]">
                    {(
                      [
                        { id: "buy", en: "Buy", ar: "شراء" },
                        { id: "rent", en: "Rent", ar: "إيجار" },
                        { id: "projects", en: "New Projects", ar: "مشاريع جديدة" },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setSearchMode(tab.id)}
                        className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                          searchMode === tab.id
                            ? "bg-daryx-teal-gradient text-white shadow-sm"
                            : "text-[#626A68] hover:text-[#0C1014]"
                        }`}
                      >
                        {isAr ? tab.ar : tab.en}
                      </button>
                    ))}
                  </div>
                  <span className="text-[11px] font-semibold text-[#626A68] tabular-nums">
                    {liveMetrics.totalListings}{" "}
                    {isAr ? "وحدة متاحة الآن" : "live residences"}
                  </span>
                </div>

                {/* Location Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-[#626A68] absolute top-1/2 -translate-y-1/2 start-3.5" />
                  <input
                    type="text"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder={
                      isAr
                        ? "المدينة، المنطقة أو الكمبوند (ميفيدا، الشيخ زايد، مراسي، العاصمة)..."
                        : "City, district or compound (Mivida, Sheikh Zayed, Marassi, New Capital)..."
                    }
                    className="w-full ps-10 pe-4 py-3.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-sm text-[#0C1014] placeholder:text-[#626A68] focus:outline-none focus:border-[#054C4B] transition-colors"
                  />
                </div>

                {/* Filters + Gradient Search CTA */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <select
                    aria-label="Property Type"
                    value={propertyType}
                    onChange={(e) =>
                      setPropertyType(e.target.value as "all" | PropertyType)
                    }
                    className="px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold text-[#0C1014]"
                  >
                    <option value="all">
                      {isAr ? "كل الأنواع" : "All Property Types"}
                    </option>
                    <option value="villa">{isAr ? "فيلا" : "Villa"}</option>
                    <option value="apartment">{isAr ? "شقة" : "Apartment"}</option>
                    <option value="penthouse">
                      {isAr ? "بنتهاوس" : "Penthouse"}
                    </option>
                    <option value="chalet">{isAr ? "شاليه" : "Chalet"}</option>
                    <option value="twin_house">
                      {isAr ? "توين هاوس" : "Twin House"}
                    </option>
                    <option value="commercial">
                      {isAr ? "تجاري / إداري" : "Commercial"}
                    </option>
                  </select>

                  <select
                    aria-label="Max Budget"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold text-[#0C1014]"
                  >
                    <option value="0">{isAr ? "أي ميزانية" : "Any Budget"}</option>
                    <option value="12000000">
                      {isAr ? "حتى 12 مليون" : "Up to 12M EGP"}
                    </option>
                    <option value="20000000">
                      {isAr ? "حتى 20 مليون" : "Up to 20M EGP"}
                    </option>
                    <option value="40000000">
                      {isAr ? "حتى 40 مليون" : "Up to 40M EGP"}
                    </option>
                  </select>

                  <select
                    aria-label="Bedrooms"
                    value={minBeds}
                    onChange={(e) => setMinBeds(e.target.value)}
                    className="px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold text-[#0C1014]"
                  >
                    <option value="0">{isAr ? "الغرف" : "Any Beds"}</option>
                    <option value="3">3+ {isAr ? "غرف" : "Beds"}</option>
                    <option value="4">4+ {isAr ? "غرف" : "Beds"}</option>
                    <option value="5">5+ {isAr ? "غرف" : "Beds"}</option>
                  </select>

                  <button
                    type="submit"
                    className="py-2.5 px-4 rounded-xl bg-daryx-teal-gradient text-white text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer"
                  >
                    {isAr ? "بحث الآن" : "Search"}
                  </button>
                </div>
              </form>

              {/* Live Platform Pulse Strip */}
              <div className="grid grid-cols-3 gap-4 pt-2 max-w-lg">
                <div>
                  <div className="text-2xl font-extrabold text-white tabular-nums">
                    {liveMetrics.verifiedCount}/{liveMetrics.totalListings}
                  </div>
                  <div className="text-xs text-white/65">
                    {isAr ? "إدراجات موثقة المصدر" : "Source-Verified Listings"}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-white tabular-nums">
                    {liveMetrics.totalCompounds}
                  </div>
                  <div className="text-xs text-white/65">
                    {isAr ? "مجتمعات مطورين رئيسية" : "Primary Developer Hubs"}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-emerald-300 tabular-nums">
                    +{liveMetrics.avgYoy}%
                  </div>
                  <div className="text-xs text-white/65">
                    {isAr ? "متوسط النمو السنوي" : "Avg. Area YoY Index"}
                  </div>
                </div>
              </div>
            </ScrollReveal>

            {/* Right 5 Columns: Parallax Architectural Showcase (100% Live Flagship Listing) */}
            <ScrollReveal className="lg:col-span-5" delay={0.12} y={28}>
              {heroProperty && (
                <TiltCard maxTilt={3.5}>
                  <div className="relative aspect-[4/4.3] w-full rounded-3xl overflow-hidden border border-white/20 shadow-2xl bg-[#0C1014]">
                    <ParallaxBackdrop className="w-full h-full" distance={28}>
                      <Image
                        src={
                          heroProperty.media?.[0]?.public_url ||
                          "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80"
                        }
                        alt={isAr ? heroProperty.title_ar : heroProperty.title_en}
                        fill
                        priority
                        sizes="(max-width: 1024px) 100vw, 42vw"
                        className="object-cover scale-105"
                      />
                    </ParallaxBackdrop>
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#0C1014]/90 via-[#0C1014]/20 to-transparent"
                    />
                    <div className="absolute top-4 start-4 px-3 py-1.5 rounded-full glass-dark text-[11px] font-bold text-white flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                      <span>
                        {getListingSourceLabel(heroProperty.listing_source, locale)}
                      </span>
                    </div>

                    <div className="absolute bottom-4 start-4 end-4 bg-white/95 backdrop-blur-md text-[#0C1014] rounded-2xl p-4 border border-white/40 shadow-xl flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold text-[#054C4B] uppercase tracking-wider">
                          {isAr ? heroProperty.city_ar : heroProperty.city} ·{" "}
                          {formatCurrency(
                            heroProperty.price_egp,
                            displayCurrency,
                            locale,
                            true
                          )}
                        </div>
                        <div className="text-sm font-extrabold text-[#0C1014] truncate mt-0.5">
                          {isAr ? heroProperty.title_ar : heroProperty.title_en}
                        </div>
                      </div>
                      <Link
                        href={`/${locale}/properties/${heroProperty.slug}`}
                        className="px-4 py-2 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold shrink-0 shadow-sm"
                      >
                        {isAr ? "استكشف" : "Explore"}
                      </Link>
                    </div>
                  </div>
                </TiltCard>
              )}
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* ================= CHAPTER 2: FEATURED VERIFIED RESIDENCES ================= */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#054C4B] mb-2">
              {isAr ? "01 / وحدات حية من قاعدة البيانات" : "01 / LIVE VERIFIED INVENTORY"}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C1014]">
              {isAr ? "وحدات موثقة ومختارة" : "Featured Verified Residences"}
            </h2>
            <p className="text-sm text-[#626A68] mt-1.5 max-w-xl">
              {isAr
                ? "كل وحدة تعرض مصدر الإدراج بدقة مع إمكانية الحفظ الفوري والمقارنة."
                : "Every residence discloses its exact supplier provenance and verification check."}
            </p>
          </div>
          <Link
            href={`/${locale}/buy`}
            className="text-sm font-bold text-[#054C4B] hover:underline inline-flex items-center gap-1.5"
          >
            <span>
              {isAr ? "تصفح جميع عقارات البيع" : "Browse all properties for sale"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {featuredProperties.map((property) => {
            const title = isAr ? property.title_ar : property.title_en;
            const city = isAr ? property.city_ar : property.city;
            const coverUrl =
              property.media?.[0]?.public_url ||
              "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80";
            const sourceLabel = getListingSourceLabel(
              property.listing_source,
              locale
            );
            const verMeta = getVerificationBadgeMeta(
              property.verification_level,
              locale
            );
            const deliveryLabel = getDeliveryStatusLabel(
              property.delivery_status,
              locale
            );
            const isSaved = favoriteIds.has(property.id);

            return (
              <StaggerItem key={property.id}>
                <TiltCard maxTilt={3}>
                  <article className="bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden hover:border-[#054C4B] hover:shadow-xl transition-all duration-300 flex flex-col justify-between h-full">
                    <div>
                      <div className="relative aspect-[16/10] w-full bg-[#F1EEE6] overflow-hidden">
                        <Link
                          href={`/${locale}/properties/${property.slug}`}
                          className="block w-full h-full"
                        >
                          <Image
                            src={coverUrl}
                            alt={title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover hover:scale-105 transition-transform duration-500"
                          />
                        </Link>
                        <span className="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-[#0C1014]/85 backdrop-blur-sm text-white text-[11px] font-bold">
                          {property.listing_type === "rent"
                            ? isAr
                              ? "للإيجار"
                              : "For Rent"
                            : isAr
                            ? "للبيع"
                            : "For Sale"}{" "}
                          · {deliveryLabel}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(e, property.id)}
                          aria-label={isAr ? "حفظ العقار" : "Save property"}
                          className={`absolute top-3 end-3 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-all cursor-pointer ${
                            isSaved
                              ? "bg-[#B43A36] text-white shadow-md"
                              : "bg-white/90 text-[#0C1014] hover:bg-white"
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`}
                          />
                        </button>
                      </div>

                      <div className="p-5 space-y-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="text-xl font-extrabold text-[#0C1014] tabular-nums">
                            {formatCurrency(
                              property.price_egp,
                              displayCurrency,
                              locale
                            )}
                            {property.listing_type === "rent" && (
                              <span className="text-xs font-medium text-[#626A68] ms-1">
                                /{isAr ? "شهرياً" : "mo"}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-[#626A68] tabular-nums">
                            {formatCurrency(
                              Math.round(property.price_egp / property.area_sqm),
                              displayCurrency,
                              locale,
                              true
                            )}
                            /m²
                          </span>
                        </div>

                        <Link
                          href={`/${locale}/properties/${property.slug}`}
                          className="block text-base font-bold text-[#0C1014] hover:text-[#054C4B] line-clamp-1"
                        >
                          {title}
                        </Link>

                        <div className="text-xs text-[#626A68] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#054C4B]" />
                          <span>{city}</span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#DDD9CF] text-xs text-[#626A68] font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5 text-[#0C1014]" />
                            {property.bedrooms} {isAr ? "غرف" : "Beds"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Bath className="w-3.5 h-3.5 text-[#0C1014]" />
                            {property.bathrooms} {isAr ? "حمام" : "Baths"}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Maximize2 className="w-3.5 h-3.5 text-[#0C1014]" />
                            {property.area_sqm} m²
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 py-3 bg-[#F1EEE6]/70 border-t border-[#DDD9CF] flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#0C1014] inline-flex items-center gap-1 truncate">
                        <FileCheck2 className="w-3.5 h-3.5 text-[#054C4B] shrink-0" />
                        <span className="truncate">{sourceLabel}</span>
                      </span>
                      <span
                        title={verMeta.whatWasChecked}
                        className="font-bold text-[#054C4B] inline-flex items-center gap-1 shrink-0"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isAr ? "موثق" : "Checked"}</span>
                      </span>
                    </div>
                  </article>
                </TiltCard>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* ================= CHAPTER 3: LIVE AREA PRICE INDICES (100% SUPABASE) ================= */}
      <section className="bg-daryx-cream-gradient border-y border-[#DDD9CF] py-16 lg:py-20">
        <div className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal className="flex items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#054C4B] mb-2">
                {isAr ? "02 / مؤشرات المناطق الحية" : "02 / LIVE MARKET INDICES"}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C1014]">
                {isAr ? "استكشف أبرز المناطق" : "Explore High-Growth Areas"}
              </h2>
              <p className="text-sm text-[#626A68] mt-1.5">
                {isAr
                  ? "بيانات حقيقية لوسيط سعر المتر ونسبة النمو السنوي مباشرة من قاعدة البيانات."
                  : "Real-time asking price medians per m² and YoY growth streamed directly from DARYX indices."}
              </p>
            </div>
            <Link
              href={`/${locale}/areas`}
              className="text-sm font-bold text-[#054C4B] hover:underline"
            >
              {isAr ? "كل المناطق ←" : "All Areas →"}
            </Link>
          </ScrollReveal>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {liveAreas.map((area) => (
              <StaggerItem key={area.id}>
                <Link
                  href={`/${locale}/buy?q=${encodeURIComponent(area.city_en)}`}
                  className="group block bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden hover:border-[#054C4B] hover:shadow-lg transition-all h-full"
                >
                  <div className="relative h-44 w-full bg-[#F1EEE6] overflow-hidden">
                    <Image
                      src={area.image}
                      alt={isAr ? area.city_ar : area.city_en}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 end-3 px-2.5 py-1 rounded-full bg-daryx-teal-gradient text-white text-[11px] font-bold tabular-nums shadow-sm">
                      +{Number(area.yoy_change_pct).toFixed(1)}% YoY
                    </span>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-extrabold text-base text-[#0C1014] group-hover:text-[#054C4B]">
                        {isAr ? area.city_ar : area.city_en}
                      </h3>
                      <span className="text-[11px] font-semibold text-[#626A68] tabular-nums">
                        {area.listingCount} {isAr ? "وحدة" : "units"}
                      </span>
                    </div>
                    <p className="text-xs text-[#626A68]">
                      {isAr ? "فترة المؤشر:" : "Index period:"} {area.period_label}
                    </p>
                    <div className="pt-2 border-t border-[#DDD9CF] text-xs font-bold text-[#054C4B] tabular-nums">
                      {isAr ? "وسيط السعر:" : "Median Asking:"}{" "}
                      {formatCurrency(area.median_asking_price_sqm, displayCurrency, locale)} / m²
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* ================= CHAPTER 4: NEW DEVELOPER PROJECTS ================= */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <ScrollReveal className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#054C4B] mb-2">
              {isAr ? "03 / السوق الأولي والمطورون" : "03 / PRIMARY DEVELOPER LAUNCHES"}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C1014]">
              {isAr ? "المشاريع الجديدة والكمبوندات" : "Featured New Projects"}
            </h2>
            <p className="text-sm text-[#626A68] mt-1.5">
              {isAr
                ? "مشاريع المطورين الموثقة بخطط سداد حتى 10 سنوات."
                : "Verified primary-market developer communities with structured payment plans."}
            </p>
          </div>
          <Link
            href={`/${locale}/projects`}
            className="text-sm font-bold text-[#054C4B] hover:underline"
          >
            {isAr ? "دليل المشاريع ←" : "View All Projects →"}
          </Link>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {compounds.map((c) => (
            <StaggerItem key={c.id}>
              <Link
                href={`/${locale}/projects?q=${encodeURIComponent(c.name_en)}`}
                className="group bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden hover:border-[#054C4B] hover:shadow-lg transition-all flex flex-col justify-between h-full"
              >
                <div>
                  <div className="relative h-44 w-full bg-[#F1EEE6] overflow-hidden">
                    <Image
                      src={c.cover_image}
                      alt={isAr ? c.name_ar : c.name_en}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 start-3 px-2.5 py-1 rounded-lg bg-[#0C1014]/90 text-white text-[11px] font-bold">
                      {isAr ? c.developer_ar : c.developer_en}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <h3 className="font-extrabold text-base text-[#0C1014] group-hover:text-[#054C4B]">
                      {isAr ? c.name_ar : c.name_en}
                    </h3>
                    <p className="text-xs text-[#626A68]">
                      {isAr ? c.city_ar : c.city} · {isAr ? "استلام" : "Delivery"}{" "}
                      {c.delivery_year}
                    </p>
                  </div>
                </div>
                <div className="px-4 py-3 bg-[#F1EEE6]/60 border-t border-[#DDD9CF] flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#0C1014] tabular-nums">
                    {formatCurrency(
                      c.min_price_egp,
                      displayCurrency,
                      locale,
                      true
                    )}
                  </span>
                  <span className="font-bold text-[#054C4B]">
                    {c.min_down_payment_pct}% / {c.max_installment_years}Y
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ================= CHAPTER 5: STORYTELLING TRUST & SUPPLIER CTA ================= */}
      <section className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <ScrollReveal className="rounded-3xl bg-daryx-dark-gradient text-white p-8 sm:p-12 lg:p-14 shadow-2xl space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-3">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald-300">
                {isAr ? "04 / معيار داريكس للثقة" : "04 / THE DARYX STANDARD"}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                {isAr
                  ? "صُممت لتنهي فوضى السوق العقاري في مصر والمنطقة."
                  : "Engineered to end real-estate ambiguity."}
              </h2>
            </div>
            <div className="lg:col-span-4 flex lg:justify-end">
              <Link
                href={`/${locale}/apply-to-supply`}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0C1014] hover:bg-[#F7F4EC] text-sm font-extrabold shadow-lg transition-colors"
              >
                <Building2 className="w-4 h-4 text-[#054C4B]" />
                <span>
                  {isAr ? "تقدم بطلب لإدراج عقارك" : "List a Property on DARYX"}
                </span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-dark rounded-2xl p-6 space-y-3">
              <ShieldCheck className="w-6 h-6 text-emerald-300" />
              <h3 className="font-extrabold text-lg text-white">
                {isAr ? "مصدر الإدراج واضح دائماً" : "Explicit Source Provenance"}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                {isAr
                  ? "نفرق بوضوح بين المالك المباشر والوسيط والوكالة والمطور، ونوضح ما تم فحصه وتاريخ آخر تأكيد للإتاحة."
                  : "Every listing states whether it is Owner, Broker, Agency, or Developer listed and exactly what was checked."}
              </p>
            </div>

            <div className="glass-dark rounded-2xl p-6 space-y-3">
              <TrendingUp className="w-6 h-6 text-emerald-300" />
              <h3 className="font-extrabold text-lg text-white">
                {isAr ? "مؤشرات سوق شفافة" : "Live Market Intelligence"}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                {isAr
                  ? "تتبع متوسط سعر المتر وتوقعات العائد الإيجاري وحاسبة التمويل العقاري بأرقام حية قابلة للمقارنة."
                  : "Track asking-price medians, rental yields, and mortgage affordability with real live numbers."}
              </p>
            </div>

            <div className="glass-dark rounded-2xl p-6 space-y-3">
              <Compass className="w-6 h-6 text-emerald-300" />
              <h3 className="font-extrabold text-lg text-white">
                {isAr ? "تجربة تفاعلية متكاملة" : "Seamless Web & Mobile Sync"}
              </h3>
              <p className="text-sm text-white/75 leading-relaxed">
                {isAr
                  ? "المحفوظات والمواعيد والرسائل تتزامن لحظياً بين الموقع وتطبيق داريكس على أندرويد."
                  : "Your saved homes, viewing appointments, and inquiries sync in real time across Web and Daryx Mobile."}
              </p>
            </div>
          </div>
        </ScrollReveal>
      </section>

      <Footer locale={locale} />
    </div>
  );
}
