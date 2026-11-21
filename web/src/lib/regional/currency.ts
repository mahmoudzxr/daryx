import type { CountryCode, CurrencyCode, Locale } from "@/lib/types/database";

/**
 * Section 5: Regional & Currency Model
 * - Never use floating-point inaccuracies for base storage; store decimal amount + ISO code.
 * - Separate display currency from listing currency.
 * - Currency conversion must explicitly show the reference rate and timestamp.
 */
export const EXCHANGE_RATES_FROM_EGP: Record<
  CurrencyCode,
  { rate: number; symbolEn: string; symbolAr: string }
> = {
  EGP: { rate: 1, symbolEn: "EGP", symbolAr: "ج.م" },
  SAR: { rate: 0.0758, symbolEn: "SAR", symbolAr: "ر.س" },
  AED: { rate: 0.0743, symbolEn: "AED", symbolAr: "د.إ" },
  USD: { rate: 0.0202, symbolEn: "USD", symbolAr: "$" },
};

export const EXCHANGE_RATE_TIMESTAMP = "2026-11-28 14:00 UTC (CBE / GCC Reference)";

export const REGIONAL_MARKETS: Record<
  CountryCode,
  {
    code: CountryCode;
    nameEn: string;
    nameAr: string;
    defaultCurrency: CurrencyCode;
    regulatorEn: string;
    regulatorAr: string;
  }
> = {
  EG: {
    code: "EG",
    nameEn: "Egypt",
    nameAr: "مصر",
    defaultCurrency: "EGP",
    regulatorEn: "Egypt PDPL & FRA/CBE Mortgage Framework",
    regulatorAr: "قانون حماية البيانات الشخصية المصري وضوابط التمويل العقاري",
  },
  SA: {
    code: "SA",
    nameEn: "Saudi Arabia",
    nameAr: "السعودية",
    defaultCurrency: "SAR",
    regulatorEn: "Saudi PDPL & REGA Fal Licensing Ready",
    regulatorAr: "نظام حماية البيانات السعودي وتراخيص فال العقارية",
  },
  AE: {
    code: "AE",
    nameEn: "UAE",
    nameAr: "الإمارات",
    defaultCurrency: "AED",
    regulatorEn: "UAE Federal Data Protection & DLD Trakheesi Ready",
    regulatorAr: "حماية البيانات الإماراتية وتصاريح تراخيصي",
  },
};

export function convertFromEGP(
  amountEgp: number,
  targetCurrency: CurrencyCode
): number {
  if (targetCurrency === "EGP") return Math.round(amountEgp);
  const factor = EXCHANGE_RATES_FROM_EGP[targetCurrency]?.rate ?? 1;
  return Math.round(amountEgp * factor);
}

export function formatCurrency(
  amountEgp: number,
  displayCurrency: CurrencyCode = "EGP",
  locale: Locale = "en",
  compact = false
): string {
  const converted = convertFromEGP(amountEgp, displayCurrency);
  const meta = EXCHANGE_RATES_FROM_EGP[displayCurrency];
  const label = locale === "ar" ? meta.symbolAr : meta.symbolEn;

  if (compact) {
    if (converted >= 1_000_000) {
      const m = (converted / 1_000_000).toFixed(1).replace(/\.0$/, "");
      return locale === "ar" ? `${m} مليون ${label}` : `${m}M ${label}`;
    }
    if (converted >= 1_000) {
      const k = Math.round(converted / 1_000);
      return locale === "ar" ? `${k} ألف ${label}` : `${k}K ${label}`;
    }
  }

  const formatted = new Intl.NumberFormat(
    locale === "ar" ? "ar-EG" : "en-US"
  ).format(converted);
  return `${formatted} ${label}`;
}

export function getRateDisclosure(
  displayCurrency: CurrencyCode,
  locale: Locale
): string | null {
  if (displayCurrency === "EGP") return null;
  const rate = (1 / EXCHANGE_RATES_FROM_EGP[displayCurrency].rate).toFixed(2);
  return locale === "ar"
    ? `عملة الإدراج الأصلية: ج.م (EGP) • سعر الصرف الاسترشادي: 1 ${displayCurrency} ≈ ${rate} ج.م • التوقيت: ${EXCHANGE_RATE_TIMESTAMP}`
    : `Original listing currency: EGP • Indicative rate: 1 ${displayCurrency} ≈ ${rate} EGP • Updated: ${EXCHANGE_RATE_TIMESTAMP}`;
}
