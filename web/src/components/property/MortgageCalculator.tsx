"use client";

import React, { useMemo, useState } from "react";
import { Calculator, Percent } from "lucide-react";
import { formatEGP, getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/types/database";

interface MortgageCalculatorProps {
  priceEgp: number;
  defaultDownPct?: number;
  defaultYears?: number;
  locale: Locale;
}

export function MortgageCalculator({
  priceEgp,
  defaultDownPct = 10,
  defaultYears = 8,
  locale,
}: MortgageCalculatorProps) {
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const [downPct, setDownPct] = useState<number>(defaultDownPct);
  const [years, setYears] = useState<number>(defaultYears > 0 ? defaultYears : 8);
  const [annualInterest, setAnnualInterest] = useState<number>(0);

  const calculation = useMemo(() => {
    const downPayment = Math.round((priceEgp * downPct) / 100);
    const principal = Math.max(0, priceEgp - downPayment);
    const months = Math.max(1, years * 12);

    let monthly = 0;
    if (annualInterest <= 0) {
      monthly = Math.round(principal / months);
    } else {
      const r = annualInterest / 100 / 12;
      monthly = Math.round(
        (principal * (r * Math.pow(1 + r, months))) /
          (Math.pow(1 + r, months) - 1)
      );
    }

    return {
      downPayment,
      principal,
      monthly,
      quarterly: monthly * 3,
    };
  }, [priceEgp, downPct, years, annualInterest]);

  return (
    <div className="bg-white rounded-2xl border border-[#DDD9CF] p-6 sm:p-7 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DDD9CF]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#054C4B] text-[#0C6F6D] flex items-center justify-center shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-[#0C1014]">
              {dict.detail.mortgageTitle}
            </h3>
            <p className="text-xs text-[#626A68]">
              {dict.detail.mortgageSubtitle}
            </p>
          </div>
        </div>
        <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-[#F7F1E2] border border-[#0C6F6D]/40 text-[#0C1014] text-xs font-extrabold">
          {annualInterest === 0
            ? isAr
              ? "٠٪ فوائد تقسيط المطور"
              : "0% Direct Developer Plan"
            : `${annualInterest}% Bank Financing`}
        </span>
      </div>

      {/* Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Down Payment Percentage */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#626A68]">{dict.detail.downPaymentPct}</span>
            <span className="text-[#054C4B] tabular-nums">
              {downPct}% ({formatEGP(calculation.downPayment, locale)})
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={50}
            step={5}
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
            className="w-full accent-[#054C4B] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#626A68]">
            <span>5%</span>
            <span>10%</span>
            <span>25%</span>
            <span>50%</span>
          </div>
        </div>

        {/* Installment Tenure (Years) */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#626A68]">{dict.detail.tenureYears}</span>
            <span className="text-[#054C4B] tabular-nums">
              {years} {dict.cards.years} ({years * 4}{" "}
              {isAr ? "قسط ربع سنوي" : "Quarters"})
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            step={1}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="w-full accent-[#054C4B] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#626A68]">
            <span>1 Yr</span>
            <span>5 Yrs</span>
            <span>8 Yrs</span>
            <span>12 Yrs</span>
          </div>
        </div>

        {/* Annual Financing Rate */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-[#626A68] inline-flex items-center gap-1">
              <Percent className="w-3.5 h-3.5 text-[#0C6F6D]" />
              <span>{dict.detail.interestRate}</span>
            </span>
            <span className="text-[#0C1014] tabular-nums">{annualInterest}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={18}
            step={1}
            value={annualInterest}
            onChange={(e) => setAnnualInterest(Number(e.target.value))}
            className="w-full accent-[#0C6F6D] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-[#626A68]">
            <span>0% (Developer)</span>
            <span>8% (CBE Initiative)</span>
            <span>18%</span>
          </div>
        </div>
      </div>

      {/* Results Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 rounded-2xl bg-[#0C1014] text-white border border-[#222B2E]">
        <div>
          <div className="text-xs text-[#F7F4EC]/70">
            {dict.detail.monthlyInstallment}
          </div>
          <div className="text-2xl font-extrabold text-[#0C6F6D] tabular-nums mt-1">
            {formatEGP(calculation.monthly, locale)}
          </div>
        </div>
        <div className="sm:border-s sm:border-[#222B2E] sm:ps-4">
          <div className="text-xs text-[#F7F4EC]/70">
            {dict.detail.quarterlyInstallment}
          </div>
          <div className="text-xl font-extrabold text-white tabular-nums mt-1">
            {formatEGP(calculation.quarterly, locale)}
          </div>
        </div>
        <div className="sm:border-s sm:border-[#222B2E] sm:ps-4">
          <div className="text-xs text-[#F7F4EC]/70">
            {dict.detail.loanPrincipal}
          </div>
          <div className="text-xl font-extrabold text-[#F7F4EC] tabular-nums mt-1">
            {formatEGP(calculation.principal, locale)}
          </div>
        </div>
      </div>
    </div>
  );
}
