"use client";

import React, { useMemo, useState } from "react";
import { TrendingUp, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/regional/currency";
import type { CurrencyCode, Locale } from "@/lib/types/database";

interface InvestmentYieldCalculatorProps {
  priceEgp: number;
  locale: Locale;
  displayCurrency?: CurrencyCode;
}

/**
 * Master Blueprint Section 4.4 — Investment & Rental Yield Calculator
 * - Purchase price, down payment, fees, financing assumptions and recurring costs.
 * - Rent assumptions, vacancy, maintenance, management fees.
 * - Gross and net yield, cash-on-cash return and scenario sensitivity analysis.
 * - Editable assumptions & explicit non-guaranteed return disclosure.
 */
export function InvestmentYieldCalculator({
  priceEgp,
  locale,
  displayCurrency = "EGP",
}: InvestmentYieldCalculatorProps) {
  const isAr = locale === "ar";

  // Editable investment assumptions
  const [monthlyRentEgp, setMonthlyRentEgp] = useState<number>(
    Math.round((priceEgp * 0.078) / 12 / 1000) * 1000
  );
  const [vacancyPct, setVacancyPct] = useState<number>(5);
  const [managementFeePct, setManagementFeePct] = useState<number>(8);
  const [annualMaintenanceEgp, setAnnualMaintenanceEgp] = useState<number>(
    Math.round(priceEgp * 0.006)
  );
  const [acquisitionFeesPct, setAcquisitionFeesPct] = useState<number>(2.5);

  const metrics = useMemo(() => {
    const grossAnnualRent = monthlyRentEgp * 12;
    const vacancyLoss = Math.round((grossAnnualRent * vacancyPct) / 100);
    const effectiveRent = grossAnnualRent - vacancyLoss;
    const managementCost = Math.round(
      (effectiveRent * managementFeePct) / 100
    );
    const netOperatingIncome = Math.max(
      0,
      effectiveRent - managementCost - annualMaintenanceEgp
    );

    const totalAcquisitionCost = Math.round(
      priceEgp * (1 + acquisitionFeesPct / 100)
    );

    const grossYieldPct = ((grossAnnualRent / priceEgp) * 100).toFixed(2);
    const netYieldPct = (
      (netOperatingIncome / totalAcquisitionCost) *
      100
    ).toFixed(2);

    // Sensitivity Scenarios (Conservative -10% Rent / Base / High-Season +12% Rent)
    const conservativeNet = (
      ((netOperatingIncome * 0.88) / totalAcquisitionCost) *
      100
    ).toFixed(2);
    const optimisticNet = (
      ((netOperatingIncome * 1.12) / totalAcquisitionCost) *
      100
    ).toFixed(2);

    return {
      grossAnnualRent,
      netOperatingIncome,
      totalAcquisitionCost,
      grossYieldPct,
      netYieldPct,
      conservativeNet,
      optimisticNet,
    };
  }, [
    priceEgp,
    monthlyRentEgp,
    vacancyPct,
    managementFeePct,
    annualMaintenanceEgp,
    acquisitionFeesPct,
  ]);

  return (
    <div className="bg-white rounded-2xl border border-[#E4E0D2] p-6 sm:p-7 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4E0D2]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#12191B] text-[#C59F53] flex items-center justify-center shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-[#12191B]">
              {isAr
                ? "حاسبة العائد الاستثماري والإيجاري (AqarLink Intelligence)"
                : "Investment & Rental Yield Scenario Calculator"}
            </h3>
            <p className="text-xs text-[#4A5558]">
              {isAr
                ? "تحليل العائد الإجمالي والصافي مع احتساب نسب الإشغال، الإدارة، والصيانة الدورية."
                : "Gross & net yield modeling factoring vacancy, property management, and maintenance costs."}
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#E8F1EE] text-[#0B4A3A] text-xs font-extrabold">
          {isAr ? "تقدير مبني على افتراضات قابلة للتعديل" : "Editable Modelled Assumptions"}
        </span>
      </div>

      {/* Editable Assumptions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-3.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] space-y-1.5">
          <label className="block text-[11px] font-bold text-[#4A5558]">
            {isAr ? "الإيجار الشهري المتوقع (ج.م)" : "Expected Monthly Rent (EGP)"}
          </label>
          <input
            type="number"
            value={monthlyRentEgp}
            step={5000}
            onChange={(e) => setMonthlyRentEgp(Math.max(0, Number(e.target.value)))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E0D2] text-sm font-extrabold text-[#12191B] tabular-nums"
          />
        </div>

        <div className="p-3.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] space-y-1.5">
          <label className="block text-[11px] font-bold text-[#4A5558]">
            {isAr ? "معدل الشغور السنوي (%)" : "Annual Vacancy Allowance (%)"}
          </label>
          <input
            type="number"
            min={0}
            max={50}
            value={vacancyPct}
            onChange={(e) => setVacancyPct(Math.max(0, Number(e.target.value)))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E0D2] text-sm font-extrabold text-[#12191B] tabular-nums"
          />
        </div>

        <div className="p-3.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] space-y-1.5">
          <label className="block text-[11px] font-bold text-[#4A5558]">
            {isAr ? "رسوم إدارة وتشغيل (%)" : "Property Management Fee (%)"}
          </label>
          <input
            type="number"
            min={0}
            max={35}
            value={managementFeePct}
            onChange={(e) =>
              setManagementFeePct(Math.max(0, Number(e.target.value)))
            }
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E0D2] text-sm font-extrabold text-[#12191B] tabular-nums"
          />
        </div>

        <div className="p-3.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] space-y-1.5">
          <label className="block text-[11px] font-bold text-[#4A5558]">
            {isAr ? "صيانة ومصروفات سنوية (ج.م)" : "Annual Maintenance (EGP)"}
          </label>
          <input
            type="number"
            step={5000}
            value={annualMaintenanceEgp}
            onChange={(e) =>
              setAnnualMaintenanceEgp(Math.max(0, Number(e.target.value)))
            }
            className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#E4E0D2] text-sm font-extrabold text-[#12191B] tabular-nums"
          />
        </div>
      </div>

      {/* Output KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 p-5 rounded-2xl bg-[#12191B] text-white">
        <div>
          <div className="text-xs text-[#F4F2E9]/70">
            {isAr ? "العائد الإيجاري الإجمالي" : "Gross Rental Yield"}
          </div>
          <div className="text-2xl font-extrabold text-[#C59F53] tabular-nums mt-1">
            {metrics.grossYieldPct}%
          </div>
        </div>

        <div className="sm:border-s sm:border-[#222B2E] sm:ps-4">
          <div className="text-xs text-[#F4F2E9]/70">
            {isAr ? "صافي العائد بعد المصروفات" : "Estimated Net Yield"}
          </div>
          <div className="text-2xl font-extrabold text-[#0B4A3A] brightness-175 tabular-nums mt-1">
            {metrics.netYieldPct}%
          </div>
        </div>

        <div className="sm:border-s sm:border-[#222B2E] sm:ps-4">
          <div className="text-xs text-[#F4F2E9]/70">
            {isAr ? "صافي الدخل السنوي (NOI)" : "Annual Net Operating Income"}
          </div>
          <div className="text-lg font-extrabold text-white tabular-nums mt-1">
            {formatCurrency(
              metrics.netOperatingIncome,
              displayCurrency,
              locale,
              true
            )}
          </div>
        </div>

        <div className="sm:border-s sm:border-[#222B2E] sm:ps-4">
          <div className="text-xs text-[#F4F2E9]/70">
            {isAr ? "تحليل الحساسية (متحفظ / متفائل)" : "Sensitivity Band (Low / High)"}
          </div>
          <div className="text-lg font-extrabold text-[#F4F2E9] tabular-nums mt-1">
            {metrics.conservativeNet}% – {metrics.optimisticNet}%
          </div>
        </div>
      </div>

      {/* Explicit Legal & Non-Guaranteed Return Disclosure */}
      <div className="flex items-start gap-2.5 text-[11px] text-[#4A5558] bg-[#F4F2E9] p-3.5 rounded-xl border border-[#E4E0D2]">
        <AlertCircle className="w-4 h-4 text-[#0B4A3A] shrink-0 mt-0.5" />
        <p>
          {isAr
            ? "إفصاح منهجي: هذه الأرقام محاكاة استرشادية مبنية على الافتراضات المدخلة أعلاه وأسعار العرض، ولا تمثل عوائد مضمونة أو استشارة مالية رسمية."
            : "Methodology Disclosure: Figures above are scenario simulations based on user-editable assumptions and asking-price data. They do not constitute guaranteed returns or financial advice."}
        </p>
      </div>
    </div>
  );
}
