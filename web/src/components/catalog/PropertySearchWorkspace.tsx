"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bath,
  BedDouble,
  CheckCircle2,
  FileCheck2,
  Heart,
  List,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Scale,
  Search,
  Wand2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DynamicPropertyMap } from "@/components/map/DynamicPropertyMap";
import { formatCurrency } from "@/lib/regional/currency";
import {
  getDeliveryStatusLabel,
  getListingSourceLabel,
  getVerificationBadgeMeta,
  interpretNaturalLanguageQuery,
} from "@/lib/search/naturalLanguageSearch";
import type {
  CurrencyCode,
  DeliveryStatus,
  ListingType,
  Locale,
  MarketSegment,
  PropertyType,
  PropertyWithRelations,
} from "@/lib/types/database";

interface PropertySearchWorkspaceProps {
  locale: Locale;
  mode: ListingType; // 'sale' for Buy, 'rent' for Rent
  initialProperties: PropertyWithRelations[];
}

export function PropertySearchWorkspace({
  locale,
  mode,
  initialProperties,
}: PropertySearchWorkspaceProps) {
  const isAr = locale === "ar";
  const isRent = mode === "rent";

  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>("EGP");
  const [viewMode, setViewMode] = useState<"split" | "list" | "map">("split");
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("all");
  const [propertyType, setPropertyType] = useState<"all" | PropertyType>("all");
  const [deliveryStatus, setDeliveryStatus] = useState<"all" | DeliveryStatus>(
    "all"
  );
  const [marketSegment, setMarketSegment] = useState<"all" | MarketSegment>(
    "all"
  );
  const [minBeds, setMinBeds] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [sortBy, setSortBy] = useState<"relevance" | "price_asc" | "price_desc">(
    "relevance"
  );
  const [activeMapId, setActiveMapId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const modeProperties = useMemo(
    () => initialProperties.filter((p) => p.listing_type === mode),
    [initialProperties, mode]
  );

  const cities = useMemo(() => {
    const map = new Map<string, { en: string; ar: string }>();
    modeProperties.forEach((p) => map.set(p.city, { en: p.city, ar: p.city_ar }));
    return Array.from(map.values());
  }, [modeProperties]);

  const interpreted = useMemo(() => interpretNaturalLanguageQuery(query), [query]);

  const filtered = useMemo(() => {
    const list = modeProperties.filter((p) => {
      if (city !== "all" && p.city !== city) return false;
      if (propertyType !== "all" && p.property_type !== propertyType)
        return false;
      if (
        deliveryStatus !== "all" &&
        (p.delivery_status ?? "ready") !== deliveryStatus
      )
        return false;
      if (
        !isRent &&
        marketSegment !== "all" &&
        (p.market_segment ?? "primary") !== marketSegment
      )
        return false;
      if (minBeds > 0 && p.bedrooms < minBeds) return false;
      if (maxPrice > 0 && p.price_egp > maxPrice) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hit =
          p.title_en.toLowerCase().includes(q) ||
          p.title_ar.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.city_ar.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return a.price_egp - b.price_egp;
      if (sortBy === "price_desc") return b.price_egp - a.price_egp;
      return Number(b.is_featured) - Number(a.is_featured);
    });
  }, [
    modeProperties,
    city,
    propertyType,
    deliveryStatus,
    marketSegment,
    minBeds,
    maxPrice,
    query,
    sortBy,
    isRent,
  ]);

  const comparedProperties = useMemo(
    () => modeProperties.filter((p) => compareIds.includes(p.id)),
    [modeProperties, compareIds]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#0C1014]">
      <Navbar
        locale={locale}
        displayCurrency={displayCurrency}
        onCurrencyChange={setDisplayCurrency}
        compareCount={compareIds.length}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <main className="max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 flex-1">
        {/* Page Header + View Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#DDD9CF]">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#054C4B]">
              {isRent
                ? isAr
                  ? "داريكس • سوق الإيجارات الموثقة"
                  : "DARYX · VERIFIED RENTALS"
                : isAr
                ? "داريكس • عقارات للبيع والتمليك"
                : "DARYX · PROPERTIES FOR SALE"}
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0C1014] mt-1">
              {isRent
                ? isAr
                  ? `عقارات للإيجار (${filtered.length})`
                  : `Properties for Rent (${filtered.length})`
                : isAr
                ? `عقارات للبيع (${filtered.length})`
                : `Properties for Sale (${filtered.length})`}
            </h1>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-white border border-[#DDD9CF] self-start">
            {(
              [
                { id: "split", icon: MapIcon, en: "Split View", ar: "خريطة وقائمة" },
                { id: "list", icon: List, en: "List", ar: "قائمة" },
                { id: "map", icon: MapPin, en: "Map", ar: "خريطة" },
              ] as const
            ).map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                    viewMode === v.id
                      ? "bg-[#054C4B] text-white"
                      : "text-[#626A68] hover:text-[#0C1014]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{isAr ? v.ar : v.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-xl border border-[#DDD9CF] p-4 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
            <div className="md:col-span-2 relative">
              <Search className="w-4 h-4 text-[#626A68] absolute top-1/2 -translate-y-1/2 start-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحث بالمنطقة أو اسم الكمبوند..."
                    : "Search city, district, compound..."
                }
                className="w-full ps-9 pe-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-medium focus:outline-none focus:border-[#054C4B]"
              />
            </div>

            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold"
            >
              <option value="all">{isAr ? "كل المدن" : "All Cities"}</option>
              {cities.map((c) => (
                <option key={c.en} value={c.en}>
                  {isAr ? c.ar : c.en}
                </option>
              ))}
            </select>

            <select
              value={propertyType}
              onChange={(e) =>
                setPropertyType(e.target.value as "all" | PropertyType)
              }
              className="px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold"
            >
              <option value="all">{isAr ? "كل الأنواع" : "All Types"}</option>
              <option value="villa">{isAr ? "فيلا" : "Villa"}</option>
              <option value="apartment">{isAr ? "شقة" : "Apartment"}</option>
              <option value="penthouse">{isAr ? "بنتهاوس" : "Penthouse"}</option>
              <option value="chalet">{isAr ? "شاليه" : "Chalet"}</option>
              <option value="twin_house">{isAr ? "توين هاوس" : "Twin House"}</option>
              <option value="commercial">{isAr ? "تجاري" : "Commercial"}</option>
            </select>

            {!isRent ? (
              <select
                value={marketSegment}
                onChange={(e) =>
                  setMarketSegment(e.target.value as "all" | MarketSegment)
                }
                className="px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold"
              >
                <option value="all">
                  {isAr ? "أولي + إعادة بيع" : "Primary & Resale"}
                </option>
                <option value="primary">
                  {isAr ? "أولي (من المطور)" : "Primary"}
                </option>
                <option value="resale">{isAr ? "إعادة بيع" : "Resale"}</option>
              </select>
            ) : (
              <select
                value={minBeds}
                onChange={(e) => setMinBeds(Number(e.target.value))}
                className="px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold"
              >
                <option value={0}>{isAr ? "كل الغرف" : "Any Beds"}</option>
                <option value={2}>2+ Beds</option>
                <option value={3}>3+ Beds</option>
                <option value={4}>4+ Beds</option>
              </select>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold"
            >
              <option value="relevance">
                {isAr ? "الأكثر صلة وتوثيقاً" : "Relevance & Verified"}
              </option>
              <option value="price_asc">
                {isAr ? "السعر: من الأقل" : "Price: Low to High"}
              </option>
              <option value="price_desc">
                {isAr ? "السعر: من الأعلى" : "Price: High to Low"}
              </option>
            </select>
          </div>

          {interpreted && (
            <div className="p-2.5 rounded-lg bg-[#F1EEE6] border border-[#DDD9CF] flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-[#054C4B]" />
                <span className="font-bold text-[#054C4B]">
                  {isAr ? "فلاتر مقترحة:" : "Interpreted Filters:"}
                </span>
                {(isAr ? interpreted.explanationAr : interpreted.explanationEn).map(
                  (c, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-white border border-[#DDD9CF] font-semibold"
                    >
                      {c}
                    </span>
                  )
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  if (interpreted.city) setCity(interpreted.city);
                  if (interpreted.propertyType)
                    setPropertyType(interpreted.propertyType);
                  if (interpreted.deliveryStatus)
                    setDeliveryStatus(interpreted.deliveryStatus);
                  if (interpreted.maxPriceEgp)
                    setMaxPrice(interpreted.maxPriceEgp);
                  setQuery("");
                }}
                className="px-3 py-1 rounded-md bg-[#054C4B] text-white font-bold cursor-pointer"
              >
                {isAr ? "تطبيق" : "Apply"}
              </button>
            </div>
          )}
        </div>

        {/* Results Grid + Interactive Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {viewMode !== "map" && (
            <div
              className={`${
                viewMode === "split"
                  ? "lg:col-span-7 grid-cols-1 md:grid-cols-2"
                  : "lg:col-span-12 grid-cols-1 md:grid-cols-3"
              } grid gap-5`}
            >
              {filtered.map((p) => {
                const title = isAr ? p.title_ar : p.title_en;
                const cityLabel = isAr ? p.city_ar : p.city;
                const coverUrl =
                  p.media?.[0]?.public_url ||
                  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80";
                const verMeta = getVerificationBadgeMeta(
                  p.verification_level,
                  locale
                );
                const sourceLabel = getListingSourceLabel(
                  p.listing_source,
                  locale
                );
                const isFav = favorites.includes(p.id);
                const isComp = compareIds.includes(p.id);

                return (
                  <article
                    key={p.id}
                    onMouseEnter={() => setActiveMapId(p.id)}
                    className={`bg-white rounded-xl border overflow-hidden flex flex-col justify-between transition-colors ${
                      activeMapId === p.id
                        ? "border-[#054C4B] ring-1 ring-[#054C4B]/30"
                        : "border-[#DDD9CF] hover:border-[#054C4B]"
                    }`}
                  >
                    <div>
                      <div className="relative aspect-[16/10] bg-[#F1EEE6]">
                        <Image
                          src={coverUrl}
                          alt={title}
                          fill
                          sizes="(max-width: 768px) 100vw, 40vw"
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFavorites((prev) =>
                              prev.includes(p.id)
                                ? prev.filter((x) => x !== p.id)
                                : [...prev, p.id]
                            )
                          }
                          aria-label="Save favorite"
                          className={`absolute top-3 end-3 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer ${
                            isFav
                              ? "bg-[#054C4B] text-white"
                              : "bg-white/90 text-[#0C1014]"
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isFav ? "fill-current" : ""}`}
                          />
                        </button>
                      </div>

                      <div className="p-4 space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="text-lg font-extrabold text-[#0C1014] tabular-nums">
                            {formatCurrency(
                              p.price_egp,
                              displayCurrency,
                              locale
                            )}
                            {isRent && (
                              <span className="text-xs font-normal text-[#626A68]">
                                /{isAr ? "شهرياً" : "mo"}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-semibold text-[#626A68]">
                            {getDeliveryStatusLabel(p.delivery_status, locale)}
                          </span>
                        </div>

                        <Link
                          href={`/${locale}/properties/${p.slug}`}
                          className="block text-sm font-bold text-[#0C1014] hover:text-[#054C4B] line-clamp-1"
                        >
                          {title}
                        </Link>

                        <div className="text-xs text-[#626A68] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#054C4B]" />
                          <span>{cityLabel}</span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-[#DDD9CF] text-xs text-[#626A68] font-semibold">
                          <span className="inline-flex items-center gap-1">
                            <BedDouble className="w-3.5 h-3.5" />
                            {p.bedrooms}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Bath className="w-3.5 h-3.5" />
                            {p.bathrooms}
                          </span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Maximize2 className="w-3.5 h-3.5" />
                            {p.area_sqm} m²
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-2.5 bg-[#F1EEE6]/70 border-t border-[#DDD9CF] flex items-center justify-between gap-2 text-[11px]">
                      <span
                        title={verMeta.whatWasChecked}
                        className="font-semibold text-[#054C4B] inline-flex items-center gap-1 truncate"
                      >
                        <FileCheck2 className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{sourceLabel}</span>
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setCompareIds((prev) =>
                              prev.includes(p.id)
                                ? prev.filter((x) => x !== p.id)
                                : prev.length >= 3
                                ? [...prev.slice(1), p.id]
                                : [...prev, p.id]
                            )
                          }
                          className={`px-2 py-1 rounded border text-[11px] font-bold cursor-pointer ${
                            isComp
                              ? "bg-[#0C1014] text-white border-[#0C1014]"
                              : "bg-white text-[#0C1014] border-[#DDD9CF]"
                          }`}
                        >
                          <Scale className="w-3 h-3 inline me-1" />
                          {isAr ? "قارن" : "Compare"}
                        </button>
                        <Link
                          href={`/${locale}/properties/${p.slug}`}
                          className="px-2.5 py-1 rounded bg-[#054C4B] text-white font-bold"
                        >
                          {isAr ? "التفاصيل" : "Details"}
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {viewMode !== "list" && (
            <div
              className={`${
                viewMode === "split"
                  ? "lg:col-span-5 lg:sticky lg:top-24"
                  : "lg:col-span-12"
              }`}
            >
              <DynamicPropertyMap
                properties={filtered}
                locale={locale}
                selectedId={activeMapId}
                onSelectProperty={(p) => setActiveMapId(p.id)}
                heightClass={viewMode === "map" ? "h-[640px]" : "h-[560px]"}
              />
            </div>
          )}
        </div>
      </main>

      {/* Compare Modal */}
      {compareOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#DDD9CF] max-w-4xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#DDD9CF]">
              <h3 className="font-extrabold text-lg text-[#0C1014]">
                {isAr ? "مقارنة الوحدات" : "Compare Properties"}
              </h3>
              <button
                type="button"
                onClick={() => setCompareOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F7F4EC] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {comparedProperties.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] space-y-2 text-xs"
                >
                  <div className="font-bold text-sm text-[#0C1014]">
                    {isAr ? p.title_ar : p.title_en}
                  </div>
                  <div className="text-base font-extrabold text-[#054C4B] tabular-nums">
                    {formatCurrency(p.price_egp, displayCurrency, locale)}
                  </div>
                  <div>
                    {p.area_sqm} m² · {p.bedrooms} Beds · {p.bathrooms} Baths
                  </div>
                  <div className="inline-flex items-center gap-1 text-[#054C4B] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {getListingSourceLabel(p.listing_source, locale)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Footer locale={locale} />
    </div>
  );
}
