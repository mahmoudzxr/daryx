import React from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  CalendarCheck2,
  CheckCircle2,
  MapPin,
  Maximize2,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DynamicPropertyMap } from "@/components/map/DynamicPropertyMap";
import { MortgageCalculator } from "@/components/property/MortgageCalculator";
import { LeadSubmissionCard } from "@/components/property/LeadSubmissionCard";
import { PropertyDetailClientActions } from "@/components/property/PropertyDetailClientActions";
import {
  fetchPropertyBySlug,
  fetchPublishedProperties,
} from "@/lib/data/queries";
import { formatEGP, getDictionary } from "@/lib/i18n/dictionaries";
import {
  getListingSourceLabel,
  getVerificationBadgeMeta,
} from "@/lib/search/naturalLanguageSearch";
import type { Locale } from "@/lib/types/database";

export const revalidate = 60;

export async function generateStaticParams() {
  const properties = await fetchPublishedProperties();
  const locales = ["en", "ar"];
  return locales.flatMap((locale) =>
    properties.map((p) => ({ locale, slug: p.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const property = await fetchPropertyBySlug(slug);

  if (!property) {
    return { title: "Residence Not Found" };
  }

  const title = locale === "ar" ? property.title_ar : property.title_en;
  const description =
    locale === "ar" ? property.description_ar : property.description_en;
  const cover =
    property.media?.[0]?.public_url ||
    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80";
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://daryx.vercel.app";

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/${locale}/properties/${slug}`,
      languages: {
        en: `${siteUrl}/en/properties/${slug}`,
        "ar-EG": `${siteUrl}/ar/properties/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      images: [{ url: cover, width: 1200, height: 630, alt: title }],
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = rawLocale === "ar" ? "ar" : "en";
  const isAr = locale === "ar";
  const dict = getDictionary(locale);

  const [property, allProperties] = await Promise.all([
    fetchPropertyBySlug(slug),
    fetchPublishedProperties(),
  ]);

  if (!property) {
    notFound();
  }

  const title = isAr ? property.title_ar : property.title_en;
  const description = isAr ? property.description_ar : property.description_en;
  const city = isAr ? property.city_ar : property.city;
  const governorate = isAr ? property.governorate_ar : property.governorate;
  const address = isAr ? property.address_ar : property.address_en;
  const finishing = isAr ? property.finishing_ar : property.finishing;
  const verBadge = getVerificationBadgeMeta(
    property.verification_level ?? "broker_agency_checked",
    locale
  );
  const sourceLabel = getListingSourceLabel(
    property.listing_source ?? "broker_listed",
    locale
  );

  const mediaList =
    property.media && property.media.length > 0
      ? property.media
      : [
          {
            id: "fallback-1",
            property_id: property.id,
            storage_path: "",
            public_url:
              "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80",
            alt_en: title,
            alt_ar: title,
            sort_order: 0,
            is_cover: true,
          },
        ];

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://daryx.vercel.app";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "RealEstateListing",
        name: title,
        description,
        url: `${siteUrl}/${locale}/properties/${property.slug}`,
        image: mediaList.map((m) => m.public_url),
        datePosted: property.created_at,
        offers: {
          "@type": "Offer",
          priceCurrency: "EGP",
          price: property.price_egp,
          availability: "https://schema.org/InStock",
        },
        contentLocation: {
          "@type": "Place",
          name: `${city}, ${governorate}`,
          address: address || `${city}, ${governorate}, Egypt`,
          geo: {
            "@type": "GeoCoordinates",
            latitude: property.lat,
            longitude: property.lng,
          },
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Daryx",
            item: `${siteUrl}/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: city,
            item: `${siteUrl}/${locale}?city=${encodeURIComponent(
              property.city
            )}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: title,
            item: `${siteUrl}/${locale}/properties/${property.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F2E9] text-[#0C0E10]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar locale={locale} />

      <main className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        {/* Back Breadcrumb & Specific Verification Provenance */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/${locale}#catalog`}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#12191B] hover:text-[#0B4A3A] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{dict.detail.backToCatalog}</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white text-[#12191B] text-xs font-extrabold border border-[#E4E0D2]">
              {sourceLabel}
            </span>
            {property.compound && (
              <span className="px-3 py-1 rounded-full bg-[#12191B] text-[#C59F53] text-xs font-extrabold border border-[#C59F53]/40">
                {isAr ? property.compound.name_ar : property.compound.name_en} •{" "}
                {isAr
                  ? property.compound.developer_ar
                  : property.compound.developer_en}
              </span>
            )}
            <span
              title={verBadge.whatWasChecked}
              className="px-3 py-1 rounded-full bg-[#0B4A3A] text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#C59F53]" />
              <span>{verBadge.label}</span>
            </span>
          </div>
        </div>

        {/* Architectural Bento Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-2xl overflow-hidden">
          <div
            className={`${
              mediaList.length > 1 ? "lg:col-span-8" : "lg:col-span-12"
            } relative h-[360px] sm:h-[460px] bg-[#12191B] rounded-2xl overflow-hidden border border-[#E4E0D2]`}
          >
            <Image
              src={mediaList[0].public_url}
              alt={title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 66vw"
              className="object-cover"
            />
          </div>

          {mediaList.length > 1 && (
            <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-4">
              {mediaList.slice(1, 3).map((img) => (
                <div
                  key={img.id}
                  className="relative h-[170px] sm:h-[222px] bg-[#12191B] rounded-2xl overflow-hidden border border-[#E4E0D2]"
                >
                  <Image
                    src={img.public_url}
                    alt={title}
                    fill
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main 2-Column Content + Sticky Broker Advisory Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns */}
          <div className="lg:col-span-8 space-y-8">
            {/* Title, Price & Key Specs Card */}
            <div className="bg-white rounded-2xl border border-[#E4E0D2] p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B4A3A]">
                    <MapPin className="w-4 h-4 text-[#C59F53]" />
                    <span>
                      {address ? `${address} — ` : ""}
                      {city}, {governorate}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-[#12191B]">
                    {title}
                  </h1>
                </div>

                <div className="sm:text-end shrink-0">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#4A5558]">
                    {isAr ? "سعر العرض المعلن (Asking Price)" : "Supplied Asking Price"}
                  </div>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#0B4A3A] tabular-nums">
                    {formatEGP(property.price_egp, locale)}
                  </div>
                  <div className="text-xs text-[#4A5558] font-semibold mt-1 tabular-nums">
                    {formatEGP(
                      Math.round(property.price_egp / property.area_sqm),
                      locale
                    )}{" "}
                    / {dict.cards.sqm}
                  </div>
                </div>
              </div>

              {/* 4 Architectural Pillar Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#E4E0D2]">
                <div className="p-3.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]">
                  <div className="text-xs text-[#4A5558] flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-[#C59F53]" />
                    <span>{isAr ? "المساحة البنائية" : "Built-up Area"}</span>
                  </div>
                  <div className="text-lg font-extrabold text-[#12191B] mt-1 tabular-nums">
                    {property.area_sqm} {dict.cards.sqm}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]">
                  <div className="text-xs text-[#4A5558] flex items-center gap-1.5">
                    <BedDouble className="w-3.5 h-3.5 text-[#0B4A3A]" />
                    <span>{dict.search.bedrooms}</span>
                  </div>
                  <div className="text-lg font-extrabold text-[#12191B] mt-1">
                    {property.bedrooms} {dict.cards.beds}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]">
                  <div className="text-xs text-[#4A5558] flex items-center gap-1.5">
                    <Bath className="w-3.5 h-3.5 text-[#0B4A3A]" />
                    <span>{dict.cards.baths}</span>
                  </div>
                  <div className="text-lg font-extrabold text-[#12191B] mt-1">
                    {property.bathrooms} {dict.cards.baths}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]">
                  <div className="text-xs text-[#4A5558] flex items-center gap-1.5">
                    <CalendarCheck2 className="w-3.5 h-3.5 text-[#C59F53]" />
                    <span>{dict.cards.delivery}</span>
                  </div>
                  <div className="text-lg font-extrabold text-[#12191B] mt-1">
                    {property.delivery_year || 2027} • {finishing}
                  </div>
                </div>
              </div>

              {/* Narrative Description */}
              <div className="space-y-3 pt-4 border-t border-[#E4E0D2]">
                <h2 className="text-base font-extrabold text-[#12191B]">
                  {dict.detail.architecturalOverview}
                </h2>
                <p className="text-sm sm:text-base text-[#4A5558] leading-relaxed">
                  {description}
                </p>
              </div>

              {/* Amenities Chips */}
              {property.amenities && property.amenities.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-[#E4E0D2]">
                  <h3 className="text-sm font-extrabold text-[#12191B]">
                    {dict.detail.amenitiesTitle}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {property.amenities.map((amenity) => (
                      <span
                        key={amenity}
                        className="px-3.5 py-1.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] text-xs font-bold text-[#12191B] inline-flex items-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#0B4A3A]" />
                        <span>{amenity}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Developer Installment & Mortgage Calculator */}
            {property.listing_type === "sale" && (
              <MortgageCalculator
                priceEgp={property.price_egp}
                defaultDownPct={10}
                defaultYears={property.installment_years || 8}
                locale={locale}
              />
            )}

            {/* Provenance, Valuation Band, Price History, Investment Yield & Report Modal */}
            <PropertyDetailClientActions
              property={property}
              allProperties={allProperties}
              locale={locale}
            />

            {/* Geospatial Map with Privacy Precision Policy */}
            <div className="bg-white rounded-2xl border border-[#E4E0D2] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-extrabold text-[#12191B]">
                    {dict.detail.locationTitle}
                  </h3>
                  <p className="text-xs text-[#4A5558]">
                    {isAr
                      ? "سياسة الخصوصية المكانية: يتم عرض إحداثيات البوابة الرئيسية للكمبوند لحماية خصوصية الملاك."
                      : "Location Precision Policy: Coordinates reflect verified compound precinct without exposing private residence door numbers."}
                  </p>
                </div>
                <span className="text-xs font-mono text-[#4A5558]">
                  {property.lat.toFixed(4)}° N, {property.lng.toFixed(4)}° E
                </span>
              </div>
              <DynamicPropertyMap
                properties={[property]}
                locale={locale}
                selectedId={property.id}
                heightClass="h-[360px]"
              />
            </div>
          </div>

          {/* Right 4 Columns: Sticky Broker Advisory & Lead Form */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <LeadSubmissionCard
              propertyId={property.id}
              propertyTitle={title}
              broker={property.broker ?? null}
              locale={locale}
            />
          </div>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
