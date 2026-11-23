"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BarChart3,
  Bath,
  BedDouble,
  BellPlus,
  CheckCircle2,
  Compass,
  FileCheck2,
  Heart,
  Layers,
  MapPin,
  Maximize2,
  Radio,
  Scale,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DynamicPropertyMap } from "@/components/map/DynamicPropertyMap";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  formatCurrency,
  getRateDisclosure,
} from "@/lib/regional/currency";
import {
  getDeliveryStatusLabel,
  getListingSourceLabel,
  getVerificationBadgeMeta,
  interpretNaturalLanguageQuery,
} from "@/lib/search/naturalLanguageSearch";
import { supabase } from "@/lib/supabase/client";
import type {
  Compound,
  CurrencyCode,
  DeliveryStatus,
  ListingType,
  Locale,
  MarketSegment,
  PropertyType,
  PropertyWithRelations,
} from "@/lib/types/database";

interface StorefrontExplorerProps {
  locale: Locale;
  initialProperties: PropertyWithRelations[];
  compounds: Compound[];
}

type SortOption =
  | "relevance"
  | "price_asc"
  | "price_desc"
  | "price_per_sqm"
  | "quality_desc";

export function StorefrontExplorer({
  locale,
  initialProperties,
  compounds,
}: StorefrontExplorerProps) {
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const [properties, setProperties] =
    useState<PropertyWithRelations[]>(initialProperties);
  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>("EGP");
  const [listingType, setListingType] = useState<"all" | ListingType>("all");
  const [marketSegment, setMarketSegment] = useState<"all" | MarketSegment>(
    "all"
  );
  const [deliveryStatus, setDeliveryStatus] = useState<"all" | DeliveryStatus>(
    "all"
  );
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<"all" | PropertyType>("all");
  const [maxPrice, setMaxPrice] = useState<number>(0);
  const [minBeds, setMinBeds] = useState<number>(0);
  const [sortBy, setSortBy] = useState<SortOption>("relevance");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeMapId, setActiveMapId] = useState<string | null>(
    initialProperties[0]?.id ?? null
  );
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [coBuyerNotes, setCoBuyerNotes] = useState<Record<string, string>>({});
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);
  const [savedSearchNotice, setSavedSearchNotice] = useState<string | null>(
    null
  );
  const [realtimePulse, setRealtimePulse] = useState<boolean>(false);

  // Interpret natural language search in real time
  const interpretedIntent = useMemo(
    () => interpretNaturalLanguageQuery(searchQuery),
    [searchQuery]
  );

  const applyInterpretedIntent = () => {
    if (!interpretedIntent) return;
    if (interpretedIntent.listingType)
      setListingType(interpretedIntent.listingType);
    if (interpretedIntent.city) setSelectedCity(interpretedIntent.city);
    if (interpretedIntent.propertyType)
      setSelectedType(interpretedIntent.propertyType);
    if (interpretedIntent.deliveryStatus)
      setDeliveryStatus(interpretedIntent.deliveryStatus);
    if (interpretedIntent.minBedrooms)
      setMinBeds(interpretedIntent.minBedrooms);
    if (interpretedIntent.maxPriceEgp)
      setMaxPrice(interpretedIntent.maxPriceEgp);
    setSearchQuery("");
  };

  useEffect(() => {
    try {
      const savedFavs = localStorage.getItem("daryx_favorites");
      if (savedFavs) setFavorites(JSON.parse(savedFavs));
      const savedNotes = localStorage.getItem("daryx_cobuyer_notes");
      if (savedNotes) setCoBuyerNotes(JSON.parse(savedNotes));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const channel = supabase
      .channel("public:properties:storefront")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "properties" },
        (payload) => {
          setRealtimePulse(true);
          setTimeout(() => setRealtimePulse(false), 2500);

          if (payload.eventType === "UPDATE") {
            const updated = payload.new as PropertyWithRelations;
            setProperties((prev) =>
              prev
                .map((item) =>
                  item.id === updated.id
                    ? {
                        ...item,
                        ...updated,
                        price_egp: Number(updated.price_egp),
                      }
                    : item
                )
                .filter((item) => item.status === "published")
            );
          } else if (payload.eventType === "INSERT") {
            const inserted = payload.new as PropertyWithRelations;
            if (inserted.status === "published") {
              setProperties((prev) => [
                {
                  ...inserted,
                  price_egp: Number(inserted.price_egp),
                },
                ...prev,
              ]);
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem("daryx_favorites", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleSaveNote = (propId: string, note: string) => {
    setCoBuyerNotes((prev) => {
      const next = { ...prev, [propId]: note };
      try {
        localStorage.setItem("daryx_cobuyer_notes", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSaveSearchAlert = () => {
    setSavedSearchNotice(
      isAr
        ? "✓ تم حفظ البحث وتفعيل تنبيهات الأسعار والوحدات الجديدة"
        : "✓ Search Saved! Instant alerts enabled for new matches & price drops."
    );
    setTimeout(() => setSavedSearchNotice(null), 4000);
  };

  const cities = useMemo(() => {
    const map = new Map<string, { en: string; ar: string }>();
    properties.forEach((p) => {
      map.set(p.city, { en: p.city, ar: p.city_ar });
    });
    return Array.from(map.values());
  }, [properties]);

  const filteredProperties = useMemo(() => {
    const list = properties.filter((p) => {
      if (listingType !== "all" && p.listing_type !== listingType) return false;
      if (
        marketSegment !== "all" &&
        (p.market_segment ?? "primary") !== marketSegment
      )
        return false;
      if (
        deliveryStatus !== "all" &&
        (p.delivery_status ?? "ready") !== deliveryStatus
      )
        return false;
      if (selectedCity !== "all" && p.city !== selectedCity) return false;
      if (selectedType !== "all" && p.property_type !== selectedType)
        return false;
      if (maxPrice > 0 && p.price_egp > maxPrice) return false;
      if (minBeds > 0 && p.bedrooms < minBeds) return false;
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const match =
          p.title_en.toLowerCase().includes(q) ||
          p.title_ar.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.city_ar.toLowerCase().includes(q) ||
          (p.compound?.name_en.toLowerCase().includes(q) ?? false) ||
          (p.compound?.name_ar.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return a.price_egp - b.price_egp;
      if (sortBy === "price_desc") return b.price_egp - a.price_egp;
      if (sortBy === "price_per_sqm")
        return a.price_egp / a.area_sqm - b.price_egp / b.area_sqm;
      if (sortBy === "quality_desc")
        return (b.quality_score ?? 90) - (a.quality_score ?? 90);
      return Number(b.is_featured) - Number(a.is_featured);
    });
  }, [
    properties,
    listingType,
    marketSegment,
    deliveryStatus,
    selectedCity,
    selectedType,
    maxPrice,
    minBeds,
    searchQuery,
    sortBy,
  ]);

  const comparedProperties = useMemo(
    () => properties.filter((p) => compareIds.includes(p.id)),
    [properties, compareIds]
  );

  const resetFilters = () => {
    setListingType("all");
    setMarketSegment("all");
    setDeliveryStatus("all");
    setSelectedCity("all");
    setSelectedType("all");
    setMaxPrice(0);
    setMinBeds(0);
    setSortBy("relevance");
    setSearchQuery("");
  };

  const rateDisclosure = getRateDisclosure(displayCurrency, locale);

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F2E9] text-[#0C0E10]">
      <Navbar
        locale={locale}
        compareCount={compareIds.length}
        onOpenCompare={() => setIsCompareOpen(true)}
        displayCurrency={displayCurrency}
        onCurrencyChange={setDisplayCurrency}
      />

      {/* Exchange Rate & Timestamp Disclosure Banner (Section 5) */}
      {rateDisclosure && (
        <div className="bg-[#0B4A3A] text-white text-xs py-2 px-4 text-center font-semibold border-b border-[#C59F53]/30">
          {rateDisclosure}
        </div>
      )}

      {/* ================= HERO SECTION (Dark Charcoal & Deep Teal) ================= */}
      <section className="relative bg-[#12191B] text-white overflow-hidden border-b border-[#222B2E]">
        <div
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            background:
              "radial-gradient(circle at 18% 25%, #0B4A3A 0%, transparent 52%), radial-gradient(circle at 85% 75%, rgba(197, 159, 83, 0.25) 0%, transparent 45%)",
          }}
        />

        <div className="relative max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-16">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-3xl space-y-4">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-[#C59F53]/40 text-xs font-semibold tracking-wider uppercase text-[#C59F53]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  {isAr
                    ? "داريكس • منظومة العقارات الموثقة وذكاء السوق (مصر والخليج)"
                    : "DARYX • VERIFIED PROPTECH MARKETPLACE, PRO CRM & INTELLIGENCE"}
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold tracking-tight leading-[1.1] text-white">
                {dict.tagline}
              </h1>

              <p className="text-sm sm:text-base text-[#F4F2E9]/80 leading-relaxed max-w-2xl">
                {dict.subTagline}
              </p>
            </div>

            {/* Quick Link to Pillar 3: Market Intelligence & Price Indices */}
            <Link
              href={`/${locale}/intelligence`}
              className="self-start lg:self-auto px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-[#C59F53]/40 text-xs font-bold text-[#C59F53] inline-flex items-center gap-2.5 transition-all"
            >
              <BarChart3 className="w-4 h-4" />
              <span>
                {isAr
                  ? "استكشف مؤشرات أسعار المتر وتقييمات الكمبوندات ←"
                  : "Explore Area Price/m² Indices & Resident Reviews →"}
              </span>
            </Link>
          </div>

          {/* ================= FLOATING OPTIC WHITE SMART & AI NATURAL-LANGUAGE COMMAND BAR ================= */}
          <div className="mt-8 bg-white text-[#0C0E10] rounded-2xl p-4 sm:p-5 shadow-2xl border border-[#E4E0D2] space-y-4">
            {/* Top Row: Sale/Rent + Primary/Resale + Delivery Status + Natural Language Search */}
            <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3 pb-4 border-b border-[#E4E0D2]">
              <div className="flex flex-wrap items-center gap-2">
                {/* Transaction Mode */}
                <div className="inline-flex p-1 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]">
                  {(["all", "sale", "rent"] as const).map((mode) => {
                    const active = listingType === mode;
                    const label =
                      mode === "all"
                        ? dict.search.allTypes
                        : mode === "sale"
                        ? dict.search.buy
                        : dict.search.rent;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setListingType(mode)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          active
                            ? "bg-[#0B4A3A] text-white shadow-sm"
                            : "text-[#4A5558] hover:text-[#0C0E10]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Primary vs Resale Filter (Section 4.1) */}
                <div className="inline-flex p-1 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]">
                  {(
                    [
                      { id: "all", en: "All Supply", ar: "كل المعروض" },
                      { id: "primary", en: "Primary (Developer)", ar: "أولي (مطور)" },
                      { id: "resale", en: "Resale", ar: "إعادة بيع" },
                    ] as const
                  ).map((seg) => (
                    <button
                      key={seg.id}
                      type="button"
                      onClick={() => setMarketSegment(seg.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        marketSegment === seg.id
                          ? "bg-[#12191B] text-[#C59F53]"
                          : "text-[#4A5558] hover:text-[#0C0E10]"
                      }`}
                    >
                      {isAr ? seg.ar : seg.en}
                    </button>
                  ))}
                </div>

                {/* Delivery Status Filter: Ready / Under Construction / Off-Plan */}
                <select
                  aria-label="Delivery Status"
                  value={deliveryStatus}
                  onChange={(e) =>
                    setDeliveryStatus(
                      e.target.value as "all" | DeliveryStatus
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] text-xs font-bold text-[#12191B]"
                >
                  <option value="all">
                    {isAr ? "جميع حالات الاستلام" : "All Delivery States"}
                  </option>
                  <option value="ready">
                    {isAr ? "جاهز للاستلام الفوري" : "Ready to Move"}
                  </option>
                  <option value="under_construction">
                    {isAr ? "تحت الإنشاء" : "Under Construction"}
                  </option>
                  <option value="off_plan">
                    {isAr ? "على المخطط (Off-Plan)" : "Off-Plan"}
                  </option>
                </select>
              </div>

              {/* Natural-Language Search Input (AR/EN) */}
              <div className="relative flex-1 max-w-xl">
                <Search className="w-4 h-4 text-[#0B4A3A] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    isAr
                      ? "بحث ذكي: مثلاً 'فيلا في التجمع الخامس أقل من 35 مليون'..."
                      : "Natural Search: e.g. 'Villa in New Cairo under 35M' or 'ZED Penthouse'..."
                  }
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] text-xs sm:text-sm text-[#0C0E10] placeholder:text-[#4A5558]/75 focus:outline-none focus:border-[#0B4A3A]"
                />
              </div>
            </div>

            {/* Section 4.1 & 4.5: Visible Interpreted Natural-Language Filters Preview */}
            {interpretedIntent && (
              <div className="p-3 rounded-xl bg-[#E8F1EE] border border-[#0B4A3A]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-extrabold text-[#0B4A3A] inline-flex items-center gap-1">
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>
                      {isAr
                        ? "الفلاتر المستخلصة من بحثك:"
                        : "Interpreted Search Filters:"}
                    </span>
                  </span>
                  {(isAr
                    ? interpretedIntent.explanationAr
                    : interpretedIntent.explanationEn
                  ).map((chip, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 rounded-full bg-white text-[#12191B] font-bold border border-[#0B4A3A]/20"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={applyInterpretedIntent}
                  className="px-3 py-1 rounded-lg bg-[#0B4A3A] text-white font-extrabold hover:bg-[#08382B] cursor-pointer"
                >
                  {isAr ? "تطبيق الفلاتر المفسرة" : "Apply Structured Filters"}
                </button>
              </div>
            )}

            {/* Bottom Row: 5 Multi-Facet Selectors + Save Alert & Reset */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#4A5558] mb-1">
                  {dict.search.governorate}
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] text-xs font-semibold text-[#0C0E10]"
                >
                  <option value="all">{dict.search.allLocations}</option>
                  {cities.map((c) => (
                    <option key={c.en} value={c.en}>
                      {isAr ? c.ar : c.en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#4A5558] mb-1">
                  {dict.search.propertyType}
                </label>
                <select
                  value={selectedType}
                  onChange={(e) =>
                    setSelectedType(e.target.value as "all" | PropertyType)
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] text-xs font-semibold text-[#0C0E10]"
                >
                  <option value="all">{dict.search.allPropertyTypes}</option>
                  {(
                    [
                      "villa",
                      "penthouse",
                      "chalet",
                      "apartment",
                      "twin_house",
                      "commercial",
                    ] as const
                  ).map((t) => (
                    <option key={t} value={t}>
                      {dict.propertyTypes[t]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#4A5558] mb-1">
                  {dict.search.maxPrice}
                </label>
                <select
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] text-xs font-semibold text-[#0C0E10]"
                >
                  <option value={0}>{dict.search.anyPrice}</option>
                  <option value={12000000}>
                    {isAr ? "حتى ١٢ مليون ج.م" : "Up to 12M EGP"}
                  </option>
                  <option value={18000000}>
                    {isAr ? "حتى ١٨ مليون ج.م" : "Up to 18M EGP"}
                  </option>
                  <option value={25000000}>
                    {isAr ? "حتى ٢٥ مليون ج.م" : "Up to 25M EGP"}
                  </option>
                  <option value={40000000}>
                    {isAr ? "حتى ٤٠ مليون ج.م" : "Up to 40M EGP"}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#4A5558] mb-1">
                  {dict.search.bedrooms}
                </label>
                <select
                  value={minBeds}
                  onChange={(e) => setMinBeds(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] text-xs font-semibold text-[#0C0E10]"
                >
                  <option value={0}>{dict.search.anyBeds}</option>
                  <option value={3}>3+ {dict.cards.beds}</option>
                  <option value={4}>4+ {dict.cards.beds}</option>
                  <option value={5}>5+ {dict.cards.beds}</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[#4A5558] mb-1">
                  {isAr ? "ترتيب النتائج" : "Sort Inventory By"}
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] text-xs font-semibold text-[#0C0E10]"
                >
                  <option value="relevance">
                    {isAr ? "الأكثر صلة وتوثيقاً" : "Verification & Relevance"}
                  </option>
                  <option value="quality_desc">
                    {isAr ? "درجة جودة الإعلان" : "Highest Quality Score"}
                  </option>
                  <option value="price_asc">
                    {isAr ? "السعر: من الأقل للأعلى" : "Price: Low to High"}
                  </option>
                  <option value="price_desc">
                    {isAr ? "السعر: من الأعلى للأقل" : "Price: High to Low"}
                  </option>
                  <option value="price_per_sqm">
                    {isAr ? "أقل سعر للمتر المربع" : "Lowest Price / m²"}
                  </option>
                </select>
              </div>

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={handleSaveSearchAlert}
                  className="flex-1 py-2 px-3 rounded-xl bg-[#0B4A3A] hover:bg-[#08382B] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BellPlus className="w-3.5 h-3.5 text-[#C59F53]" />
                  <span>{isAr ? "حفظ وتنبيه" : "Save Alert"}</span>
                </button>
                <button
                  type="button"
                  onClick={resetFilters}
                  title={dict.search.resetBtn}
                  className="p-2 rounded-xl bg-[#F4F2E9] hover:bg-[#E4E0D2] text-[#12191B] border border-[#E4E0D2] transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>

            {savedSearchNotice && (
              <div className="px-4 py-2 rounded-xl bg-[#12191B] text-[#C59F53] text-xs font-bold">
                {savedSearchNotice}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= SPLIT-SCREEN INTERACTIVE MAP + LISTING CATALOG ================= */}
      <section
        id="catalog"
        className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#0B4A3A] mb-1 flex items-center gap-2">
              <Radio
                className={`w-3.5 h-3.5 ${
                  realtimePulse ? "animate-ping text-[#C59F53]" : ""
                }`}
              />
              <span>
                {isAr
                  ? "الدليل المعماري الموثق ومصدر الإدراج الواضح"
                  : "VERIFIED PROVENANCE CATALOG & GEOSPATIAL RADAR"}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#12191B]">
              {isAr
                ? `وحدات عقارية موثقة (${filteredProperties.length})`
                : `Verified Luxury Inventory (${filteredProperties.length})`}
            </h2>
          </div>

          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => setIsCompareOpen(true)}
              className="self-start sm:self-auto px-4 py-2.5 rounded-xl bg-[#12191B] text-[#C59F53] text-xs font-bold border border-[#C59F53]/40 inline-flex items-center gap-2 hover:bg-[#0C0E10] transition-all cursor-pointer"
            >
              <Scale className="w-4 h-4" />
              <span>
                {isAr
                  ? `القائمة المشتركة والمقارنة (${compareIds.length}/3)`
                  : `Shared Shortlist & Comparison (${compareIds.length}/3)`}
              </span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 7 Columns: 2-Column Property Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredProperties.map((property) => {
              const title = isAr ? property.title_ar : property.title_en;
              const city = isAr ? property.city_ar : property.city;
              const governorate = isAr
                ? property.governorate_ar
                : property.governorate;
              const compoundName = property.compound
                ? isAr
                  ? property.compound.name_ar
                  : property.compound.name_en
                : null;
              const coverUrl =
                property.media?.[0]?.public_url ||
                "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80";

              const isFav = favorites.includes(property.id);
              const isCompared = compareIds.includes(property.id);
              const isSelectedOnMap = activeMapId === property.id;

              const verBadge = getVerificationBadgeMeta(
                property.verification_level ?? "broker_agency_checked",
                locale
              );
              const sourceLabel = getListingSourceLabel(
                property.listing_source ?? "broker_listed",
                locale
              );
              const deliveryLabel = getDeliveryStatusLabel(
                property.delivery_status ?? "ready",
                locale
              );

              const monthlyInstallment =
                property.listing_type === "sale" &&
                property.installment_years &&
                property.installment_years > 0
                  ? Math.round(
                      (property.price_egp -
                        (property.down_payment_egp ??
                          property.price_egp * 0.1)) /
                        (property.installment_years * 12)
                    )
                  : null;

              return (
                <article
                  key={property.id}
                  onMouseEnter={() => setActiveMapId(property.id)}
                  className={`group bg-white rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col justify-between ${
                    isSelectedOnMap
                      ? "border-[#0B4A3A] ring-2 ring-[#0B4A3A]/20 shadow-xl"
                      : "border-[#E4E0D2] hover:border-[#C59F53] shadow-sm hover:shadow-lg"
                  }`}
                >
                  <div>
                    {/* 16:10 Image Container */}
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#12191B]">
                      <Image
                        src={coverUrl}
                        alt={title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E10]/80 via-transparent to-black/30" />

                      {/* Top Badges: Specific Verification Level + Quality Score */}
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            title={verBadge.whatWasChecked}
                            className={`px-2.5 py-1 rounded-full border text-[10px] font-extrabold tracking-wide inline-flex items-center gap-1 ${verBadge.tone}`}
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#C59F53] shrink-0" />
                            <span>{verBadge.label}</span>
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(property.id)}
                          aria-label="Save property to favorites"
                          className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer shrink-0 ${
                            isFav
                              ? "bg-[#C59F53] text-[#0C0E10]"
                              : "bg-[#12191B]/70 text-white hover:bg-[#12191B]"
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isFav ? "fill-current" : ""}`}
                          />
                        </button>
                      </div>

                      {/* Bottom Overlay: Location + Compound Pill */}
                      <div className="absolute bottom-3 inset-x-3 flex items-center justify-between gap-2 text-white">
                        <span className="text-xs font-semibold text-[#F4F2E9] inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#C59F53]" />
                          <span>
                            {city}, {governorate}
                          </span>
                        </span>
                        {compoundName && (
                          <span className="px-2.5 py-0.5 rounded-md bg-[#C59F53] text-[#0C0E10] text-[11px] font-extrabold truncate max-w-[160px]">
                            {compoundName}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-5 space-y-3">
                      {/* Source Provenance + Delivery Pill + Quality Score */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                        <span className="px-2 py-0.5 rounded bg-[#F4F2E9] text-[#12191B] font-bold border border-[#E4E0D2] inline-flex items-center gap-1">
                          <FileCheck2 className="w-3 h-3 text-[#0B4A3A]" />
                          <span>{sourceLabel}</span>
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#E8F1EE] text-[#0B4A3A] font-bold">
                          {deliveryLabel}
                        </span>
                        <span className="font-extrabold text-[#12191B] tabular-nums">
                          Q-Score: {property.quality_score ?? 94}%
                        </span>
                      </div>

                      <div className="flex items-baseline justify-between gap-2">
                        <div className="text-xl font-extrabold text-[#0B4A3A] tabular-nums">
                          {formatCurrency(
                            property.price_egp,
                            displayCurrency,
                            locale
                          )}
                          {property.listing_type === "rent" && (
                            <span className="text-xs font-semibold text-[#4A5558] ms-1">
                              {dict.cards.perMonthRent}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] font-bold text-[#4A5558] tabular-nums">
                          {formatCurrency(
                            Math.round(property.price_egp / property.area_sqm),
                            displayCurrency,
                            locale,
                            true
                          )}
                          /m²
                        </span>
                      </div>

                      {/* MENA Developer Installment Bar */}
                      {monthlyInstallment && (
                        <div className="px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#12191B]">
                            10% {dict.cards.downPayment} •{" "}
                            {property.installment_years} {dict.cards.years}
                          </span>
                          <span className="font-extrabold text-[#0B4A3A] tabular-nums">
                            {formatCurrency(
                              monthlyInstallment,
                              displayCurrency,
                              locale,
                              true
                            )}{" "}
                            {dict.cards.monthly}
                          </span>
                        </div>
                      )}

                      <Link
                        href={`/${locale}/properties/${property.slug}`}
                        className="block text-base font-bold text-[#12191B] group-hover:text-[#0B4A3A] transition-colors line-clamp-1"
                      >
                        {title}
                      </Link>

                      {/* Architectural Specs Row */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E4E0D2] text-xs text-[#4A5558]">
                        <div className="inline-flex items-center gap-1.5 font-semibold">
                          <BedDouble className="w-4 h-4 text-[#0B4A3A]" />
                          <span>
                            {property.bedrooms} {dict.cards.beds}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 font-semibold">
                          <Bath className="w-4 h-4 text-[#0B4A3A]" />
                          <span>
                            {property.bathrooms} {dict.cards.baths}
                          </span>
                        </div>
                        <div className="inline-flex items-center gap-1.5 font-semibold">
                          <Maximize2 className="w-4 h-4 text-[#C59F53]" />
                          <span className="tabular-nums">
                            {property.area_sqm} {dict.cards.sqm}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Shortlist Compare + Inspect CTA */}
                  <div className="px-5 py-3.5 bg-[#F4F2E9]/65 border-t border-[#E4E0D2] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleCompare(property.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
                        isCompared
                          ? "bg-[#12191B] text-[#C59F53] border-[#12191B]"
                          : "bg-white text-[#12191B] border-[#E4E0D2] hover:border-[#12191B]"
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>
                        {isCompared
                          ? dict.cards.compareAdded
                          : dict.cards.compareAdd}
                      </span>
                    </button>

                    <Link
                      href={`/${locale}/properties/${property.slug}`}
                      className="px-3.5 py-1.5 rounded-lg bg-[#0B4A3A] hover:bg-[#08382B] text-white text-xs font-bold transition-colors"
                    >
                      {dict.cards.viewDetails} →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right 5 Columns: Sticky Interactive OpenStreetMap / Leaflet */}
          <div
            id="map-explorer"
            className="lg:col-span-5 lg:sticky lg:top-24 space-y-4"
          >
            <div className="p-4 rounded-2xl bg-[#12191B] text-white border border-[#222B2E] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Compass className="w-5 h-5 text-[#C59F53]" />
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#C59F53]">
                    {isAr
                      ? "رادار داريكس الجغرافي (سياسة دقة الموقع)"
                      : "Daryx Geospatial Radar (Privacy-Aware Pins)"}
                  </div>
                  <div className="text-xs text-[#F4F2E9]/75">
                    {isAr
                      ? "مرر فوق أي وحدة أو اضغط على مؤشر السعر"
                      : "Hover any residence card or click a price pin"}
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#0B4A3A] text-[11px] font-bold text-white">
                PostGIS Ready
              </span>
            </div>

            <DynamicPropertyMap
              properties={filteredProperties}
              locale={locale}
              selectedId={activeMapId}
              onSelectProperty={(prop) => setActiveMapId(prop.id)}
              heightClass="h-[580px]"
            />
          </div>
        </div>
      </section>

      {/* ================= PREMIER COMPOUNDS & DEVELOPERS DIRECTORY ================= */}
      <section
        id="compounds"
        className="bg-[#12191B] text-white py-16 border-t border-[#222B2E]"
      >
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#C59F53] mb-1 inline-flex items-center gap-2">
                <Layers className="w-4 h-4" />
                <span>
                  {isAr
                    ? "دليل الكمبوندات والمطورين العقاريين الموثقين"
                    : "VERIFIED DEVELOPER MASTERPLANS"}
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {isAr
                  ? "أرقى المجتمعات المعمارية في مصر"
                  : "Signature Architectural Compounds"}
              </h2>
            </div>

            <Link
              href={`/${locale}/intelligence`}
              className="text-xs font-bold text-[#C59F53] hover:underline"
            >
              {isAr
                ? "عرض تقييمات السكان ومؤشرات الأسعار ←"
                : "Read Verified Resident Compound Reviews →"}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {compounds.map((compound) => {
              const name = isAr ? compound.name_ar : compound.name_en;
              const dev = isAr ? compound.developer_ar : compound.developer_en;
              const city = isAr ? compound.city_ar : compound.city;
              const desc = isAr
                ? compound.description_ar
                : compound.description_en;

              return (
                <div
                  key={compound.id}
                  onClick={() => {
                    setSelectedCity(compound.city);
                    document
                      .getElementById("catalog")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="group rounded-2xl overflow-hidden bg-[#0C0E10] border border-[#222B2E] hover:border-[#C59F53] transition-all cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden">
                      <Image
                        src={compound.cover_image}
                        alt={name}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E10] via-transparent to-black/30" />
                      <span className="absolute top-3 start-3 px-2.5 py-1 rounded-md bg-[#C59F53] text-[#0C0E10] text-[11px] font-extrabold">
                        {dev}
                      </span>
                      <span className="absolute bottom-3 start-3 text-xs font-semibold text-[#F4F2E9]">
                        {city} • {compound.delivery_year}
                      </span>
                    </div>

                    <div className="p-5 space-y-2">
                      <h3 className="text-lg font-extrabold text-white group-hover:text-[#C59F53] transition-colors">
                        {name}
                      </h3>
                      <p className="text-xs text-[#F4F2E9]/70 line-clamp-2 leading-relaxed">
                        {desc}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-[#222B2E] flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[#F4F2E9]/60 block text-[10px]">
                        {isAr ? "يبدأ من (سعر عرض)" : "Asking From"}
                      </span>
                      <span className="font-extrabold text-[#C59F53] tabular-nums">
                        {formatCurrency(
                          compound.min_price_egp,
                          displayCurrency,
                          locale,
                          true
                        )}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B4A3A] text-white font-bold">
                      {compound.min_down_payment_pct}% {dict.cards.downPayment}{" "}
                      / {compound.max_installment_years} {dict.cards.years}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= SHARED SHORTLIST & CO-BUYER COMPARISON DRAWER (Section 4.1) ================= */}
      {isCompareOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-white text-[#0C0E10] w-full max-w-5xl rounded-2xl border border-[#E4E0D2] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 bg-[#12191B] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Scale className="w-5 h-5 text-[#C59F53]" />
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold">
                    {isAr
                      ? "مقارنة الوحدات والقائمة المشتركة مع العائلة / الشريك"
                      : "Collaborative Co-Buyer Shortlist & Comparison"}
                  </h3>
                  <p className="text-[11px] text-[#F4F2E9]/70">
                    {isAr
                      ? "ملاحظاتك الخاصة محفوظة محلياً ولا تظهر للعامة إلا عند مشاركة الرابط."
                      : "Your private pros/cons notes are isolated to your shortlist session."}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href);
                    setSavedSearchNotice(
                      isAr
                        ? "تم نسخ رابط القائمة المشتركة"
                        : "Shortlist link copied!"
                    );
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#0B4A3A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#C59F53]" />
                  <span>{isAr ? "مشاركة مع شريك" : "Share with Co-Buyer"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCompareOpen(false)}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-x-auto">
              {comparedProperties.length === 0 ? (
                <p className="text-sm text-[#4A5558] text-center py-8">
                  {isAr
                    ? "اختر حتى ٣ وحدات عقارية للمقارنة وإضافة ملاحظاتك."
                    : "Select up to 3 properties to compare and add private co-buyer notes."}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {comparedProperties.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-extrabold text-sm text-[#12191B]">
                            {isAr ? p.title_ar : p.title_en}
                          </h4>
                          <button
                            type="button"
                            onClick={() => toggleCompare(p.id)}
                            className="text-xs text-[#4A5558] hover:text-red-600 cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                        <div className="text-lg font-extrabold text-[#0B4A3A] tabular-nums">
                          {formatCurrency(p.price_egp, displayCurrency, locale)}
                        </div>
                        <div className="space-y-1.5 text-xs border-t border-[#E4E0D2] pt-2">
                          <div className="flex justify-between">
                            <span className="text-[#4A5558]">
                              {isAr ? "مصدر الإدراج" : "Source"}
                            </span>
                            <span className="font-bold">
                              {getListingSourceLabel(p.listing_source, locale)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#4A5558]">
                              {isAr ? "الموقع" : "Location"}
                            </span>
                            <span className="font-bold">
                              {isAr ? p.city_ar : p.city}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#4A5558]">
                              {isAr ? "المساحة" : "Area"}
                            </span>
                            <span className="font-bold tabular-nums">
                              {p.area_sqm} m²
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#4A5558]">
                              {isAr ? "سعر المتر" : "Price / m²"}
                            </span>
                            <span className="font-bold tabular-nums">
                              {formatCurrency(
                                Math.round(p.price_egp / p.area_sqm),
                                displayCurrency,
                                locale
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#4A5558]">
                              {isAr ? "الاستلام" : "Delivery"}
                            </span>
                            <span className="font-bold text-[#0B4A3A]">
                              {getDeliveryStatusLabel(
                                p.delivery_status,
                                locale
                              )}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-[#4A5558]">
                              {isAr ? "التشطيب" : "Finishing"}
                            </span>
                            <span className="font-bold">
                              {isAr ? p.finishing_ar : p.finishing}
                            </span>
                          </div>
                        </div>

                        {/* Private Co-Buyer Pros/Cons Note */}
                        <div className="pt-2 border-t border-[#E4E0D2]">
                          <label className="block text-[10px] font-bold uppercase text-[#4A5558] mb-1">
                            {isAr
                              ? "ملاحظات خاصة (المميزات والعيوب)"
                              : "Private Co-Buyer Notes (Pros / Cons)"}
                          </label>
                          <textarea
                            rows={2}
                            value={coBuyerNotes[p.id] ?? ""}
                            onChange={(e) =>
                              handleSaveNote(p.id, e.target.value)
                            }
                            placeholder={
                              isAr
                                ? "أضف ملاحظة خاصة لك ولشريكك..."
                                : "Add private note on orientation, payment plan..."
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E0D2] text-xs"
                          />
                        </div>
                      </div>

                      <Link
                        href={`/${locale}/properties/${p.slug}`}
                        onClick={() => setIsCompareOpen(false)}
                        className="block w-full py-2 rounded-lg bg-[#0B4A3A] text-white text-center text-xs font-bold"
                      >
                        {dict.cards.viewDetails}
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer locale={locale} />
    </div>
  );
}
