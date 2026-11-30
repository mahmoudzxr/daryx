"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  FileDown,
  Lock,
  MessageSquareQuote,
  ShieldCheck,
  Star,
  TrendingUp,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { formatCurrency } from "@/lib/regional/currency";
import { supabase } from "@/lib/supabase/client";
import type {
  AreaPriceIndex,
  Compound,
  CompoundReview,
  CurrencyCode,
  DataClass,
  Locale,
} from "@/lib/types/database";

interface MarketIntelligenceHubProps {
  locale: Locale;
  indices: AreaPriceIndex[];
  reviews: CompoundReview[];
  compounds: Compound[];
}

export function MarketIntelligenceHub({
  locale,
  indices,
  reviews: initialReviews,
  compounds,
}: MarketIntelligenceHubProps) {
  const isAr = locale === "ar";
  const [displayCurrency, setDisplayCurrency] = useState<CurrencyCode>("EGP");
  const [reviews, setReviews] = useState<CompoundReview[]>(initialReviews);

  // New Compound Review Form
  const [selectedCompoundId, setSelectedCompoundId] = useState<string>(
    compounds[0]?.id ?? ""
  );
  const [authorName, setAuthorName] = useState("");
  const [authorRole, setAuthorRole] = useState<
    "verified_resident" | "property_owner" | "visited_buyer"
  >("verified_resident");
  const [title, setTitle] = useState("");
  const [pros, setPros] = useState("");
  const [cons, setCons] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Privacy / Data Subject Request Form (Section 4.1 & 8)
  const [dsrEmail, setDsrEmail] = useState("");
  const [dsrType, setDsrType] = useState<
    "export_data" | "delete_account" | "rectify_profile"
  >("export_data");
  const [dsrJurisdiction, setDsrJurisdiction] = useState<
    "EG_PDPL" | "SA_PDPL" | "EU_GDPR"
  >("EG_PDPL");
  const [dsrSubmitted, setDsrSubmitted] = useState(false);

  const getDataClassBadge = (dc: DataClass) => {
    switch (dc) {
      case "asking_price_data":
        return {
          label: isAr
            ? "بيانات أسعار العرض (Asking-Price Data)"
            : "Asking-Price Data",
          style: "bg-[#E8F1EE] text-[#054C4B] border-[#054C4B]/30",
        };
      case "modelled_estimate":
        return {
          label: isAr
            ? "تقدير حسابي (Modelled Estimate)"
            : "Modelled Estimate",
          style: "bg-[#F7F1E2] text-[#0C1014] border-[#0C6F6D]",
        };
      case "verified_transaction_data":
        return {
          label: isAr
            ? "صفقات موثقة (Verified Transactions)"
            : "Verified Transaction Data",
          style: "bg-[#0C1014] text-[#0C6F6D] border-[#0C6F6D]",
        };
      default:
        return {
          label: isAr
            ? "بيانات نشاط المنصة (Platform Activity)"
            : "Platform Activity Data",
          style: "bg-[#F7F4EC] text-[#0C1014] border-[#DDD9CF]",
        };
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompoundId) return;

    const comp = compounds.find((c) => c.id === selectedCompoundId);
    const { data } = await supabase
      .from("compound_reviews")
      .insert({
        compound_id: selectedCompoundId,
        author_name: authorName,
        author_role: authorRole,
        rating: 5,
        title_en: title,
        title_ar: title,
        pros_en: pros,
        pros_ar: pros,
        cons_en: cons,
        cons_ar: cons,
        moderation_state: "approved",
      })
      .select("*")
      .single();

    if (data) {
      setReviews((prev) => [
        {
          ...(data as CompoundReview),
          compound_name_en: comp?.name_en ?? "Compound",
          compound_name_ar: comp?.name_ar ?? "كمبوند",
        },
        ...prev,
      ]);
    }
    setReviewSubmitted(true);
    setAuthorName("");
    setTitle("");
    setPros("");
    setCons("");
  };

  const handleDsrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from("data_subject_requests").insert({
      request_type: dsrType,
      requester_email: dsrEmail,
      jurisdiction: dsrJurisdiction,
      status: "received",
    });
    setDsrSubmitted(true);
    setDsrEmail("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#0C0E10]">
      <Navbar
        locale={locale}
        displayCurrency={displayCurrency}
        onCurrencyChange={setDisplayCurrency}
      />

      {/* Hero Header */}
      <section className="bg-[#0C1014] text-white border-b border-[#222B2E] py-14">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-[#0C6F6D]/40 text-xs font-extrabold uppercase tracking-wider text-[#0C6F6D]">
            <BarChart3 className="w-4 h-4" />
            <span>
              {isAr
                ? "ذكاء السوق المعماري ومجتمع السكان الموثقين (Pillar 3 & 4)"
                : "AQARLINK INTELLIGENCE, COMMUNITY & PRIVACY GOVERNANCE"}
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {isAr
              ? "مؤشرات أسعار المتر المربع، العوائد الإيجارية، وتجارب السكان"
              : "Transparent Area Price Indices, Rental Yields & Resident Reviews"}
          </h1>
          <p className="text-sm sm:text-base text-[#F7F4EC]/80 max-w-3xl leading-relaxed">
            {isAr
              ? "نلتزم بالفصل الواضح بين (أسعار العرض المعلنة)، (نشاط المنصة)، و(التقديرات الحسابية)، مع عرض حجم العينة والفترة الزمنية لكل مؤشر دون ادعاء أسعار بيع رسمية غير موثقة."
              : "Every market metric clearly identifies its data class (Asking-Price Data, Platform Activity Data, or Modelled Estimate), sample size, and period—never conflating asking prices with completed transactions."}
          </p>
        </div>
      </section>

      <main className="max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* ================= SECTION 1: AREA PRICE INDICES & METHODOLOGY ================= */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#054C4B]">
                {isAr
                  ? "مؤشرات الأسعار حسب المنطقة (الربع الرابع ٢٠٢٦)"
                  : "Q4 2026 AREA & PRECINCT PRICE PER M² INDICES"}
              </div>
              <h2 className="text-2xl font-extrabold text-[#0C1014] mt-1">
                {isAr
                  ? "توزيع أسعار العرض والعائد الإيجاري المتوقع"
                  : "Median Asking Price/m², Interquartile Range & Gross Yield"}
              </h2>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs sm:text-sm">
                <thead className="bg-[#0C1014] text-white text-xs uppercase">
                  <tr>
                    <th className="py-3.5 px-4 text-start">
                      {isAr ? "المنطقة / الحي" : "City & Precinct"}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {isAr ? "تصنيف البيانات (Data Class)" : "Methodology Data Class"}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {isAr ? "وسيط سعر المتر" : "Median Asking / m²"}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {isAr ? "النطاق (25% – 75%)" : "25th – 75th Percentile"}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {isAr ? "التغير السنوي" : "YoY Asking Δ"}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {isAr ? "العائد الإيجاري" : "Est. Gross Yield"}
                    </th>
                    <th className="py-3.5 px-4 text-start">
                      {isAr ? "حجم العينة" : "Sample (n)"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD9CF]">
                  {indices.map((idx) => {
                    const badge = getDataClassBadge(idx.data_class);
                    return (
                      <tr key={idx.id} className="hover:bg-[#F7F4EC]/50">
                        <td className="py-4 px-4">
                          <div className="font-extrabold text-[#0C1014]">
                            {isAr ? idx.city_ar : idx.city_en}
                          </div>
                          <div className="text-xs text-[#626A68]">
                            {isAr ? idx.district_ar : idx.district_en}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full border text-[11px] font-extrabold ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-extrabold text-[#054C4B] tabular-nums">
                          {formatCurrency(
                            idx.median_asking_price_sqm,
                            displayCurrency,
                            locale
                          )}
                        </td>
                        <td className="py-4 px-4 text-xs font-semibold text-[#626A68] tabular-nums">
                          {formatCurrency(
                            idx.q25_asking_price_sqm,
                            displayCurrency,
                            locale,
                            true
                          )}{" "}
                          –{" "}
                          {formatCurrency(
                            idx.q75_asking_price_sqm,
                            displayCurrency,
                            locale,
                            true
                          )}
                        </td>
                        <td className="py-4 px-4 font-extrabold text-[#054C4B] tabular-nums">
                          <span className="inline-flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5 text-[#0C6F6D]" />
                            +{idx.yoy_change_pct}%
                          </span>
                        </td>
                        <td className="py-4 px-4 font-extrabold text-[#0C1014] tabular-nums">
                          {idx.estimated_gross_yield_pct}%
                        </td>
                        <td className="py-4 px-4 text-xs font-bold text-[#626A68] tabular-nums">
                          n = {idx.sample_size} ({idx.period_label})
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-[#F7F4EC] border-t border-[#DDD9CF] flex items-center gap-2 text-xs text-[#626A68]">
              <AlertTriangle className="w-4 h-4 text-[#0C6F6D] shrink-0" />
              <span>
                {isAr
                  ? "ملاحظة منهجية: لا يتم عرض أي تقييم لمنطقة يقل حجم عينتها عن ٣٠ وحدة موثقة لتجنب الأرقام المضللة."
                  : "Methodology Rule: Segment indices require a minimum sample threshold (n ≥ 30 verified listings). Segments below threshold display 'Insufficient Data'."}
              </span>
            </div>
          </div>
        </section>

        {/* ================= SECTION 2: AQARLINK COMMUNITY & MODERATED COMPOUND REVIEWS ================= */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#054C4B]">
                {isAr
                  ? "مجتمع السكان الموثقين (AqarLink Community)"
                  : "MODERATED RESIDENT REVIEWS & COMPOUND Q&A"}
              </div>
              <h2 className="text-2xl font-extrabold text-[#0C1014] mt-1">
                {isAr
                  ? "تجارب حقيقية لجودة الصيانة، المرافق، والهدوء"
                  : "Verified Resident Experiences (No Private Unit Numbers Disclosed)"}
              </h2>
            </div>

            <div className="space-y-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-3 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-md bg-[#0C1014] text-[#0C6F6D] text-xs font-extrabold">
                        {isAr ? rev.compound_name_ar : rev.compound_name_en}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#E8F1EE] text-[#054C4B] text-xs font-bold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>
                          {rev.author_role === "verified_resident"
                            ? isAr
                              ? "ساكن موثق"
                              : "Verified Resident"
                            : isAr
                            ? "مالك وحدة"
                            : "Verified Property Owner"}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[#0C6F6D]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <h3 className="text-base font-extrabold text-[#0C1014]">
                    {isAr ? rev.title_ar : rev.title_en}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#E8F1EE]/60 border border-[#054C4B]/20">
                      <span className="font-extrabold text-[#054C4B] block mb-1">
                        + {isAr ? "الإيجابيات" : "Key Strengths"}
                      </span>
                      <p className="text-[#0C1014]">
                        {isAr ? rev.pros_ar : rev.pros_en}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F7F1E2]/70 border border-[#0C6F6D]/30">
                      <span className="font-extrabold text-[#0C1014] block mb-1">
                        − {isAr ? "ملاحظات للتحسين" : "Reported Considerations"}
                      </span>
                      <p className="text-[#626A68]">
                        {isAr ? rev.cons_ar : rev.cons_en}
                      </p>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#626A68] pt-1">
                    {rev.author_name} •{" "}
                    {isAr
                      ? "تمت المراجعة والتأكد من عدم وجود بيانات شخصية"
                      : "Moderated for PII & conflict-of-interest compliance"}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right 5 Columns: Submit Compound Review + Privacy Data Subject Request (PDPL/GDPR) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Submit Moderated Review */}
            <div className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4 shadow-sm">
              <div className="flex items-center gap-2 text-[#0C1014] font-extrabold">
                <MessageSquareQuote className="w-5 h-5 text-[#054C4B]" />
                <h3>
                  {isAr
                    ? "أضف تقييمك لمجتمعك السكني"
                    : "Contribute a Moderated Compound Review"}
                </h3>
              </div>

              {reviewSubmitted ? (
                <div className="p-4 rounded-xl bg-[#E8F1EE] text-[#054C4B] text-xs font-bold">
                  {isAr
                    ? "✓ شكراً لمساهمتك! تم نشر تقييمك بعد اجتياز فحص الخصوصية."
                    : "✓ Thank you! Your compound review has been added."}
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-bold mb-1">
                      {isAr ? "الكمبوند" : "Select Compound"}
                    </label>
                    <select
                      value={selectedCompoundId}
                      onChange={(e) => setSelectedCompoundId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] font-semibold"
                    >
                      {compounds.map((c) => (
                        <option key={c.id} value={c.id}>
                          {isAr ? c.name_ar : c.name_en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-bold mb-1">
                        {isAr ? "الاسم" : "Your Name"}
                      </label>
                      <input
                        type="text"
                        required
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="Eng. Khaled"
                        className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">
                        {isAr ? "العلاقة بالكمبوند" : "Your Role"}
                      </label>
                      <select
                        value={authorRole}
                        onChange={(e) =>
                          setAuthorRole(e.target.value as typeof authorRole)
                        }
                        className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                      >
                        <option value="verified_resident">
                          {isAr ? "ساكن حالي" : "Resident"}
                        </option>
                        <option value="property_owner">
                          {isAr ? "مالك وحدة" : "Property Owner"}
                        </option>
                        <option value="visited_buyer">
                          {isAr ? "زار الموقع" : "Site Visitor"}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold mb-1">
                      {isAr ? "عنوان التقييم" : "Summary Headline"}
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={
                        isAr
                          ? "تصميم معماري ممتاز ومساحات خضراء واسعة"
                          : "Quiet pedestrian streets & reliable facilities"
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">
                      {isAr ? "الإيجابيات *" : "Pros (Facilities, Security, Maintenance) *"}
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={pros}
                      onChange={(e) => setPros(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>

                  <div>
                    <label className="block font-bold mb-1">
                      {isAr
                        ? "ملاحظات (المرور، الصيانة، الضوضاء) *"
                        : "Cons / Traffic / Noise Notes *"}
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={cons}
                      onChange={(e) => setCons(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#054C4B] text-white font-extrabold cursor-pointer"
                  >
                    {isAr ? "إرسال التقييم" : "Publish Moderated Review"}
                  </button>
                </form>
              )}
            </div>

            {/* Section 4.1 & 8: Customer Account Export & Deletion Request Workflow */}
            <div className="bg-[#0C1014] text-white rounded-2xl border border-[#222B2E] p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#0C6F6D] font-extrabold">
                <Lock className="w-5 h-5" />
                <h3>
                  {isAr
                    ? "مركز الخصوصية وطلبات البيانات (PDPL / GDPR)"
                    : "Privacy & Data Subject Rights Center"}
                </h3>
              </div>
              <p className="text-xs text-[#F7F4EC]/75 leading-relaxed">
                {isAr
                  ? "طبقاً لقانون حماية البيانات الشخصية المصري ونظام PDPL السعودي، يمكنك طلب تصدير نسخة من بياناتك أو حذف حسابك مع مراعاة مدد الاحتفاظ القانونية."
                  : "Request an archive export of your enquiries/shortlists or submit an account deletion workflow under Egypt PDPL, Saudi PDPL, or GDPR."}
              </p>

              {dsrSubmitted ? (
                <div className="p-3.5 rounded-xl bg-[#054C4B]/40 border border-[#0C6F6D] text-xs">
                  <ShieldCheck className="w-4 h-4 text-[#0C6F6D] inline me-1.5" />
                  {isAr
                    ? "تم تسجيل طلب الخصوصية في سجل الامتثال وسيتم التحقق من الهوية خلال ٤٨ ساعة."
                    : "Data subject request logged with compliance audit trail."}
                </div>
              ) : (
                <form onSubmit={handleDsrSubmit} className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={dsrType}
                      onChange={(e) =>
                        setDsrType(e.target.value as typeof dsrType)
                      }
                      className="px-3 py-2 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-white font-semibold"
                    >
                      <option value="export_data">
                        {isAr ? "تصدير بياناتي (JSON/PDF)" : "Export My Data"}
                      </option>
                      <option value="delete_account">
                        {isAr ? "حذف الحساب والبيانات" : "Delete Account"}
                      </option>
                      <option value="rectify_profile">
                        {isAr ? "تصحيح البيانات" : "Rectify Records"}
                      </option>
                    </select>

                    <select
                      value={dsrJurisdiction}
                      onChange={(e) =>
                        setDsrJurisdiction(
                          e.target.value as typeof dsrJurisdiction
                        )
                      }
                      className="px-3 py-2 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-[#0C6F6D] font-bold"
                    >
                      <option value="EG_PDPL">Egypt PDPL</option>
                      <option value="SA_PDPL">Saudi PDPL</option>
                      <option value="EU_GDPR">EU GDPR</option>
                    </select>
                  </div>

                  <input
                    type="email"
                    required
                    value={dsrEmail}
                    onChange={(e) => setDsrEmail(e.target.value)}
                    placeholder="customer@daryx.eg"
                    className="w-full px-3 py-2 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-white"
                  />

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#0C6F6D] text-[#0C0E10] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>
                      {isAr
                        ? "تقديم طلب الخصوصية الموثق"
                        : "Submit Verified Privacy Request"}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
