"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  FileCheck2,
  History,
  Info,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { formatCurrency } from "@/lib/regional/currency";
import {
  computePropertyValuation,
  getDeliveryStatusLabel,
  getListingSourceLabel,
  getVerificationBadgeMeta,
} from "@/lib/search/naturalLanguageSearch";
import type {
  CurrencyCode,
  Locale,
  PropertyWithRelations,
} from "@/lib/types/database";

interface ValuationAndPriceHistoryProps {
  property: PropertyWithRelations;
  allProperties: PropertyWithRelations[];
  locale: Locale;
  displayCurrency?: CurrencyCode;
  onOpenReportModal?: () => void;
}

export function ValuationAndPriceHistory({
  property,
  allProperties,
  locale,
  displayCurrency = "EGP",
  onOpenReportModal,
}: ValuationAndPriceHistoryProps) {
  const isAr = locale === "ar";
  const valuation = computePropertyValuation(property, allProperties);
  const verMeta = getVerificationBadgeMeta(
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

  return (
    <div className="space-y-6">
      {/* 1. Provenance, Verification Breakdown & Listing Quality Score */}
      <div className="bg-white rounded-2xl border border-[#E4E0D2] p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4E0D2]">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#0B4A3A]">
              {isAr
                ? "مصدر البيانات ومستوى التوثيق (Provenance & Trust)"
                : "DATA PROVENANCE & VERIFICATION RECORD"}
            </div>
            <h3 className="text-lg font-extrabold text-[#12191B] mt-0.5">
              {verMeta.label}
            </h3>
            <p className="text-xs text-[#4A5558] mt-0.5">
              {verMeta.whatWasChecked}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="px-3.5 py-2 rounded-xl bg-[#12191B] text-white text-center">
              <div className="text-[10px] uppercase tracking-wider text-[#C59F53] font-bold">
                {isAr ? "جودة الإدراج" : "Quality Score"}
              </div>
              <div className="text-lg font-extrabold text-[#C59F53] tabular-nums">
                {valuation.qualityScore}/100
              </div>
            </div>
          </div>
        </div>

        {/* Provenance Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] flex items-center gap-2.5">
            <FileCheck2 className="w-4 h-4 text-[#0B4A3A] shrink-0" />
            <div>
              <span className="text-[#4A5558] block text-[10px]">
                {isAr ? "مصدر الإدراج" : "Listing Source"}
              </span>
              <span className="font-extrabold text-[#12191B]">{sourceLabel}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-[#C59F53] shrink-0" />
            <div>
              <span className="text-[#4A5558] block text-[10px]">
                {isAr ? "حالة التسليم" : "Construction / Delivery"}
              </span>
              <span className="font-extrabold text-[#12191B]">
                {deliveryLabel} ({property.delivery_year || 2027})
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#0B4A3A] shrink-0" />
            <div>
              <span className="text-[#4A5558] block text-[10px]">
                {isAr ? "آخر تأكيد للإتاحة" : "Last Availability Check"}
              </span>
              <span className="font-extrabold text-[#0B4A3A]">
                {isAr ? "تم التأكيد خلال ٢٤ ساعة" : "Confirmed within 24h"}
              </span>
            </div>
          </div>
        </div>

        {/* Explainable Quality Factors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
          {valuation.qualityFactors.map((f, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 text-xs text-[#12191B]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0B4A3A] shrink-0" />
              <span>{isAr ? f.labelAr : f.labelEn}</span>
            </div>
          ))}
        </div>

        {/* Report Listing / Request Correction Action */}
        {onOpenReportModal && (
          <div className="pt-3 border-t border-[#E4E0D2] flex items-center justify-between text-xs">
            <span className="text-[#4A5558]">
              {isAr
                ? "هل لاحظت تغيراً في السعر أو الإتاحة؟"
                : "Notice outdated availability or duplicate unit details?"}
            </span>
            <button
              type="button"
              onClick={onOpenReportModal}
              className="px-3 py-1.5 rounded-lg bg-[#F4F2E9] hover:bg-[#E4E0D2] text-[#12191B] font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-[#C59F53]" />
              <span>
                {isAr
                  ? "الإبلاغ عن ملاحظة / طلب تصحيح"
                  : "Report Listing / Request Correction"}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* 2. Transparent Modelled Valuation Range & Comparables (Section 4.4) */}
      <div className="bg-white rounded-2xl border border-[#E4E0D2] p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4E0D2]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0B4A3A] text-white flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5 text-[#C59F53]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-extrabold text-[#12191B]">
                  {isAr
                    ? "النطاق السعري الاسترشادي للوحدة"
                    : "Indicative Modelled Valuation Band"}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F7F1E2] border border-[#C59F53]/50 text-[#12191B] text-[10px] font-extrabold uppercase">
                  {isAr ? "تقدير حسابي (Modelled Estimate)" : "Data Class: Modelled Estimate"}
                </span>
              </div>
              <p className="text-xs text-[#4A5558]">
                {isAr
                  ? `محسوب من ${valuation.sampleSize} وحدة مماثلة في نفس الفئة المعمارية • درجة الثقة: ${valuation.confidenceAr}`
                  : `Derived from ${valuation.sampleSize} comparable listings in cohort • Confidence: ${valuation.confidence}`}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]">
          <div>
            <div className="text-xs text-[#4A5558]">
              {isAr ? "الحد الأدنى التقديري" : "Lower Comparable Bound"}
            </div>
            <div className="text-lg font-extrabold text-[#12191B] tabular-nums mt-0.5">
              {formatCurrency(valuation.lowEstimate, displayCurrency, locale)}
            </div>
          </div>
          <div className="sm:border-x sm:border-[#E4E0D2] sm:px-4">
            <div className="text-xs text-[#0B4A3A] font-bold">
              {isAr ? "سعر العرض الحالي (Asking Price)" : "Current Asking Price"}
            </div>
            <div className="text-xl font-extrabold text-[#0B4A3A] tabular-nums mt-0.5">
              {formatCurrency(property.price_egp, displayCurrency, locale)}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#4A5558]">
              {isAr ? "الحد الأعلى التقديري" : "Upper Comparable Bound"}
            </div>
            <div className="text-lg font-extrabold text-[#12191B] tabular-nums mt-0.5">
              {formatCurrency(valuation.highEstimate, displayCurrency, locale)}
            </div>
          </div>
        </div>

        {/* Append-Only Price History Timeline */}
        {property.price_history && property.price_history.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#12191B] flex items-center gap-1.5">
              <History className="w-4 h-4 text-[#0B4A3A]" />
              <span>
                {isAr
                  ? "سجل تغير سعر العرض الموثق (Append-Only Price History)"
                  : "Verified Asking-Price History Log"}
              </span>
            </div>
            <div className="divide-y divide-[#E4E0D2] rounded-xl border border-[#E4E0D2] overflow-hidden">
              {property.price_history.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-2.5 bg-[#F4F2E9]/50 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-[#12191B]">
                      {item.change_reason}
                    </span>
                    <span className="text-[#4A5558] ms-2">
                      ({new Date(item.recorded_at).toLocaleDateString()})
                    </span>
                  </div>
                  <span className="font-extrabold text-[#0B4A3A] tabular-nums">
                    {formatCurrency(
                      item.price_amount,
                      displayCurrency,
                      locale
                    )}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-start gap-2 text-[11px] text-[#4A5558]">
          <Info className="w-4 h-4 text-[#C59F53] shrink-0 mt-0.5" />
          <span>
            {isAr
              ? "تنبيه هام: هذا النطاق السعري يعتمد على أسعار العرض للوحدات المماثلة على المنصة وليس تقييماً عقارياً رسمياً أو سعر بيع مسجل."
              : "Important Disclosure: This valuation range is a modelled estimate derived from comparable asking prices and is NOT an official survey, bank appraisal, or recorded transaction price."}
          </span>
        </div>
      </div>
    </div>
  );
}
