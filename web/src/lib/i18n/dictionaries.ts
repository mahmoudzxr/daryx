import type { Locale } from "@/lib/types/database";

export const dictionaries = {
  en: {
    brandName: "Daryx",
    tagline: "Where Architecture Meets Clarity.",
    subTagline:
      "Curated Egyptian luxury residences, transparent 8–10 year developer payment structures, and real-time advisory synchronization.",
    nav: {
      properties: "Residences",
      compounds: "Compounds",
      mapSearch: "Interactive Map",
      compare: "Compare",
      crm: "Broker CRM",
      switchLang: "العربية",
      switchHref: "/ar",
    },
    search: {
      allTypes: "All Listings",
      buy: "For Sale",
      rent: "Executive Rent",
      governorate: "Region / City",
      allLocations: "All Egypt Locations",
      propertyType: "Architectural Type",
      allPropertyTypes: "All Property Types",
      maxPrice: "Price Ceiling",
      anyPrice: "Any Budget",
      bedrooms: "Bedrooms",
      anyBeds: "Any Beds",
      searchBtn: "Explore Catalog",
      resetBtn: "Reset Filters",
      keywordPlaceholder: "Search Mivida, ZED West, Marassi, Zamalek...",
    },
    propertyTypes: {
      apartment: "Signature Apartment",
      villa: "Standalone Villa",
      twin_house: "Twin House",
      townhouse: "Townhouse",
      penthouse: "Sky Penthouse",
      duplex: "Duplex",
      commercial: "Grade-A Commercial",
      chalet: "Waterfront Chalet",
    },
    stats: {
      verifiedPortfolio: "Verified Portfolio Value",
      partnerCompounds: "Premier Masterplans",
      realtimeLatency: "Web ↔ Mobile Sync",
      installmentTenure: "Developer Payment Plans",
    },
    cards: {
      featured: "Featured",
      verified: "Verified Advisor",
      downPayment: "Down",
      years: "Yrs",
      monthly: "/ mo",
      perMonthRent: "/ month",
      sqm: "m²",
      beds: "Beds",
      baths: "Baths",
      delivery: "Delivery",
      viewDetails: "Inspect Residence",
      compareAdd: "Compare",
      compareAdded: "In Compare",
    },
    detail: {
      backToCatalog: "Back to Interactive Catalog",
      architecturalOverview: "Architectural Specification",
      amenitiesTitle: "Private Amenities & Infrastructure",
      mortgageTitle: "Developer Installment & Mortgage Structuring",
      mortgageSubtitle:
        "Simulate Egypt developer installment schedules (5%–50% down payment up to 10 years) or bank financing.",
      totalPrice: "Total Property Value",
      downPaymentPct: "Down Payment",
      tenureYears: "Installment Tenure",
      interestRate: "Annual Financing Rate (0% for Direct Developer)",
      monthlyInstallment: "Estimated Monthly Installment",
      quarterlyInstallment: "Quarterly Payment",
      loanPrincipal: "Financed Balance",
      locationTitle: "Geospatial Coordinates & Neighborhood",
      scheduleTitle: "Private Advisory & Viewing Request",
      scheduleSubtitle:
        "Synchronizes instantaneously with your advisor's Daryx CRM and Flutter mobile terminal.",
      yourName: "Full Name",
      yourPhone: "Mobile / WhatsApp (+20...)",
      yourEmail: "Email Address (Optional)",
      viewingDate: "Preferred Viewing Date",
      inquiryType: "Inquiry Mode",
      inquiryViewing: "Schedule On-Site Viewing",
      inquiryCallback: "Immediate Advisor Callback",
      inquiryWhatsapp: "WhatsApp Payment Sheet",
      messagePlaceholder: "Notes on installment preference or unit orientation...",
      submitLead: "Confirm Advisory Request",
      submitting: "Synchronizing with CRM...",
      leadSuccess:
        "Your request is live in the Broker CRM pipeline (<300ms Realtime sync).",
      directWhatsapp: "Direct WhatsApp",
      callBroker: "Call Advisor",
    },
    crm: {
      badge: "DARYX EXECUTIVE BROKER CRM • SUPABASE REALTIME",
      title: "Portfolio & Leads Command Center",
      subtitle:
        "Bi-directional Web ↔ Flutter synchronization with strict PostgreSQL Row Level Security.",
      liveConnected: "Realtime WebSocket Active (<300ms)",
      kpiPortfolio: "Active Listings Value",
      kpiViews: "Catalog Impressions",
      kpiLeads: "Pipeline Inquiries",
      kpiConversion: "Viewing-to-Offer Rate",
      tabs: {
        pipeline: "Leads Kanban Pipeline",
        listings: "Listings Manager (CRUD)",
        chat: "Live Buyer-Broker Chat",
        seo: "SEO & GSC Health",
      },
      stages: {
        new: "New Inquiries",
        contacted: "Advisor Contacted",
        viewing_scheduled: "Viewing Scheduled",
        closed: "Closed / Reserved",
      },
      addProperty: "Publish New Residence",
      statusUpdated: "Synchronized across Web & Flutter",
    },
    footer: {
      rights: "Daryx (داريكس) PropTech Platform. Built on Next.js, Flutter & Supabase.",
    },
  },
  ar: {
    brandName: "داريكس",
    tagline: "العقار برؤية معمارية واضحة.",
    subTagline:
      "منصة العقارات الفاخرة في مصر والشرق الأوسط مع خطط سداد المطورين حتى ١٠ سنوات وتزامن فوري مع تطبيق الموبايل.",
    nav: {
      properties: "الوحدات العقارية",
      compounds: "المجتمعات العمرانية",
      mapSearch: "الخريطة التفاعلية",
      compare: "مقارنة الوحدات",
      crm: "لوحة تحكم الوسطاء CRM",
      switchLang: "English",
      switchHref: "/en",
    },
    search: {
      allTypes: "جميع العروض",
      buy: "للبيع والتمليك",
      rent: "للايجار التنفيذي",
      governorate: "المنطقة / المدينة",
      allLocations: "جميع مناطق مصر",
      propertyType: "النمط المعماري",
      allPropertyTypes: "جميع أنواع العقارات",
      maxPrice: "السقف السعري",
      anyPrice: "أي ميزانية",
      bedrooms: "غرف النوم",
      anyBeds: "أي عدد غرف",
      searchBtn: "استكشف العقارات",
      resetBtn: "إعادة الضبط",
      keywordPlaceholder: "ابحث في ميفيدا، زد ويست، مراسي، الزمالك...",
    },
    propertyTypes: {
      apartment: "شقة سكنية فاخرة",
      villa: "فيلا مستقلة",
      twin_house: "توين هاوس",
      townhouse: "تاون هاوس",
      penthouse: "بنتهاوس بانورامي",
      duplex: "دوبلكس",
      commercial: "مقر إداري / تجاري",
      chalet: "شاليه ساحلي",
    },
    stats: {
      verifiedPortfolio: "قيمة المحفظة العقارية الموثقة",
      partnerCompounds: "أرقى الكمبوندات والمطورين",
      realtimeLatency: "تزامن لحظي ويب ↔ موبايل",
      installmentTenure: "خطط تقسيط المطورين",
    },
    cards: {
      featured: "مميز",
      verified: "مستشار موثق",
      downPayment: "مقدم",
      years: "سنوات",
      monthly: "/ شهرياً",
      perMonthRent: "/ شهرياً",
      sqm: "م²",
      beds: "غرف",
      baths: "حمام",
      delivery: "استلام",
      viewDetails: "استعراض الوحدة",
      compareAdd: "قارن",
      compareAdded: "في المقارنة",
    },
    detail: {
      backToCatalog: "العودة إلى الدليل والخريطة التفاعلية",
      architecturalOverview: "المواصفات المعمارية والتفاصيل",
      amenitiesTitle: "المرافق الخاصة والبنية التحتية",
      mortgageTitle: "حاسبة الأقساط والتمويل العقاري",
      mortgageSubtitle:
        "احسب خطة سداد المطور العقاري (مقدم من ٥٪ حتى ٥٠٪ وتقسيط حتى ١٠ سنوات) أو التمويل البنكي.",
      totalPrice: "إجمالي قيمة الوحدة",
      downPaymentPct: "نسبة الدفعة المقدمة",
      tenureYears: "مدة التقسيط بالسنوات",
      interestRate: "معدل الفائدة السنوي (٠٪ لتقسيط المطور المباشر)",
      monthlyInstallment: "القسط الشهري التقديري",
      quarterlyInstallment: "القسط الربع سنوي",
      loanPrincipal: "المبلغ المتبقي للتقسيط",
      locationTitle: "الموقع الجغرافي والإحداثيات",
      scheduleTitle: "حجز معاينة خاصة أو استشارة عقارية",
      scheduleSubtitle:
        "يتم إرسال طلبك لحظياً إلى لوحة تحكم المستشار العقاري وتطبيق داريكس للموبايل.",
      yourName: "الاسم الكامل",
      yourPhone: "رقم الموبايل / واتساب (+20...)",
      yourEmail: "البريد الإلكتروني (اختياري)",
      viewingDate: "الموعد المفضل للمعاينة",
      inquiryType: "نوع الطلب",
      inquiryViewing: "حجز معاينة ميدانية للوحدة",
      inquiryCallback: "طلب اتصال فوري من المستشار",
      inquiryWhatsapp: "إرسال جدول الأقساط عبر واتساب",
      messagePlaceholder: "ملاحظات حول نظام السداد المفضل أو موعد المعاينة...",
      submitLead: "تأكيد طلب الاستشارة والمعاينة",
      submitting: "جاري المزامنة الفورية...",
      leadSuccess:
        "تم تسجيل طلبك لحظياً في نظام CRM الخاص بالمستشار العقاري (<300ms).",
      directWhatsapp: "تواصل عبر واتساب",
      callBroker: "اتصال مباشر",
    },
    crm: {
      badge: "نظام داريكس CRM للوسطاء • تزامن لحظي SUPABASE",
      title: "مركز إدارة المحفظة العقارية والعملاء",
      subtitle:
        "مزامنة ثنائية الاتجاه بين بوابة الويب وتطبيق Flutter مع حماية كاملة عبر سياسات RLS.",
      liveConnected: "اتصال WebSocket اللحظي نشط (<300ms)",
      kpiPortfolio: "قيمة الوحدات النشطة",
      kpiViews: "مشاهدات الوحدات",
      kpiLeads: "طلبات المعاينة والعملاء",
      kpiConversion: "معدل التحويل للمعاينات",
      tabs: {
        pipeline: "مسار العملاء (Kanban)",
        listings: "إدارة الوحدات العقارية",
        chat: "المحادثة الفورية مع المشترين",
        seo: "إعدادات SEO وخريطة الموقع",
      },
      stages: {
        new: "طلبات جديدة",
        contacted: "تم التواصل",
        viewing_scheduled: "معاينة مجدولة",
        closed: "تم الحجز / الإغلاق",
      },
      addProperty: "إضافة وحدة عقارية جديدة",
      statusUpdated: "تم التحديث لحظياً عبر الويب والموبايل",
    },
    footer: {
      rights: "منصة داريكس (Daryx) العقارية. مبنية باستخدام Next.js و Flutter و Supabase.",
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)["en"] | (typeof dictionaries)["ar"];

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? dictionaries.en;
}

export function formatEGP(amount: number, locale: Locale = "en"): string {
  if (locale === "ar") {
    return `${new Intl.NumberFormat("ar-EG").format(Math.round(amount))} ج.م`;
  }
  return `${new Intl.NumberFormat("en-US").format(Math.round(amount))} EGP`;
}

export function formatCompactEGP(amount: number, locale: Locale = "en"): string {
  if (amount >= 1_000_000) {
    const millions = (amount / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return locale === "ar" ? `${millions} مليون ج.م` : `${millions}M EGP`;
  }
  if (amount >= 1_000) {
    const thousands = Math.round(amount / 1_000);
    return locale === "ar" ? `${thousands} ألف ج.م` : `${thousands}K EGP`;
  }
  return formatEGP(amount, locale);
}
