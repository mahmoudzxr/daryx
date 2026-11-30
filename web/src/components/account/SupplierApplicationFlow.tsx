"use client";

import React, { useState } from "react";
import { CheckCircle2, FileCheck2, Search, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase/client";
import type { Locale } from "@/lib/types/database";

type SupplierCategory =
  | "owner_landlord"
  | "authorized_representative"
  | "broker_agent"
  | "agency_admin"
  | "developer"
  | "property_manager"
  | "other_supplier";

const CATEGORY_META: Record<
  SupplierCategory,
  {
    en: string;
    ar: string;
    evidenceEn: string;
    evidenceAr: string;
  }
> = {
  owner_landlord: {
    en: "Property Owner / Landlord",
    ar: "مالك العقار مباشرة",
    evidenceEn: "Title deed reference / utility bill matching owner identity",
    evidenceAr: "رقم سند الملكية أو فاتورة مرافق مطابقة لاسم المالك",
  },
  authorized_representative: {
    en: "Authorized Representative",
    ar: "وكيل أو مفوض قانوني عن المالك",
    evidenceEn: "Power of Attorney / signed owner authorization mandate reference",
    evidenceAr: "رقم التوكيل الرسمي أو تفويض العرض الموقع من المالك",
  },
  broker_agent: {
    en: "Independent Broker / Agent",
    ar: "وسيط عقاري مستقل",
    evidenceEn: "Broker tax card / commercial registration & verified ID",
    evidenceAr: "البطاقة الضريبية أو السجل التجاري للوسيط والهوية",
  },
  agency_admin: {
    en: "Real Estate Agency",
    ar: "شركة / وكالة عقارية",
    evidenceEn: "Company Commercial Registry, Tax Card & agency authorization letter",
    evidenceAr: "السجل التجاري للشركة، البطاقة الضريبية، وتفويض مدير الوكالة",
  },
  developer: {
    en: "Property Developer / Project Sales",
    ar: "مطور عقاري / مبيعات مشاريع",
    evidenceEn: "Developer corporate license & ministerial project allocation decree",
    evidenceAr: "سجل شركة التطوير والقرار الوزاري لتخصيص المشروع",
  },
  property_manager: {
    en: "Property Manager",
    ar: "مدير عقارات ومرافق",
    evidenceEn: "Property management agreement covering managed units",
    evidenceAr: "عقد إدارة الأملاك الموقع مع ملاك الوحدات",
  },
  other_supplier: {
    en: "Other Approved Inventory Supplier",
    ar: "مورد عقاري آخر (مراجعة يدوية)",
    evidenceEn: "Description of legal authority to market or manage properties",
    evidenceAr: "توضيح الصفة القانونية لتسويق أو إدارة الوحدات",
  },
};

/**
 * Section 15.2 & 15.3 — Supplier Application Workflow
 * - No public self-service dashboard registration.
 * - Dynamic evidence requirements per applicant category.
 * - Submitting an application creates a review record in `supplier_applications`
 *   and returns a reference code WITHOUT granting dashboard access!
 */
export function SupplierApplicationFlow({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";
  const [category, setCategory] = useState<SupplierCategory>("broker_agent");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [orgName, setOrgName] = useState("");
  const [city, setCity] = useState("New Cairo");
  const [docRef, setDocRef] = useState("");
  const [evidenceSummary, setEvidenceSummary] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Status Checker
  const [lookupRef, setLookupRef] = useState("DRX-APP-2026-0108");
  const [lookupResult, setLookupResult] = useState<{
    reference_code: string;
    status: string;
    applicant_category: string;
    reviewer_notes: string | null;
  } | null>(null);

  const meta = CATEGORY_META[category];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) return;
    setSubmitting(true);

    const refCode = `DRX-APP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await supabase.from("supplier_applications").insert({
      reference_code: refCode,
      applicant_category: category,
      full_name: fullName,
      email,
      phone,
      organization_name: orgName || null,
      city,
      license_or_deed_ref: docRef,
      evidence_summary: evidenceSummary,
      status: "submitted",
    });

    setSubmitting(false);
    if (!error) {
      setSubmittedRef(refCode);
    }
  };

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await supabase
      .from("supplier_applications")
      .select("reference_code, status, applicant_category, reviewer_notes")
      .eq("reference_code", lookupRef.trim())
      .single();
    setLookupResult(data || null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#0C1014]">
      <Navbar locale={locale} />

      <main className="max-w-[1100px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 flex-1">
        <div className="border-b border-[#DDD9CF] pb-6 space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#054C4B]">
            {isAr
              ? "طلب اعتماد مورد عقاري • يخضع لمراجعة فريق داريكس"
              : "SUPPLIER APPLICATION · VERIFICATION & APPROVAL REQUIRED"}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0C1014]">
            {isAr
              ? "تقديم طلب لعرض وإدارة العقارات على داريكس"
              : "Apply to Supply Properties on DARYX"}
          </h1>
          <p className="text-sm text-[#626A68] max-w-2xl">
            {isAr
              ? "تقديم الطلب لا يمنح دخولاً فورياً للوحة التحكم. يقوم فريق العمليات بمراجعة المستندات والصفة القانونية وتفعيل الحساب بعد الاعتماد فقط."
              : "Submitting an application does not grant immediate dashboard access. DARYX reviews identity, ownership, or brokerage credentials before activating professional workspace access."}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Application Form */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-[#DDD9CF] p-6 sm:p-8 space-y-6">
            {submittedRef ? (
              <div className="p-6 rounded-xl bg-[#247A55]/10 border border-[#247A55]/40 space-y-3">
                <div className="flex items-center gap-2 text-[#247A55] font-extrabold text-lg">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>
                    {isAr
                      ? "تم استلام طلب الاعتماد بنجاح"
                      : "Supplier Application Submitted"}
                  </span>
                </div>
                <p className="text-sm text-[#0C1014]">
                  {isAr ? "رقم المرجع الخاص بطلبك:" : "Your Application Reference:"}{" "}
                  <code className="px-2 py-0.5 rounded bg-white border border-[#DDD9CF] font-extrabold">
                    {submittedRef}
                  </code>
                </p>
                <p className="text-xs text-[#626A68]">
                  {isAr
                    ? "حالة الطلب الحالية: Submitted (بانتظار مراجعة فريق عمليات داريكس)."
                    : "Current Status: Submitted. You will receive activation credentials only after DARYX Operations approves your documentation."}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 text-sm">
                <div>
                  <label className="block text-xs font-bold mb-1.5">
                    {isAr
                      ? "1. اختر صفتك / فئة المورد *"
                      : "1. Select Applicant Category / Authority *"}
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as SupplierCategory)
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] font-semibold"
                  >
                    {(Object.keys(CATEGORY_META) as SupplierCategory[]).map(
                      (k) => (
                        <option key={k} value={k}>
                          {isAr ? CATEGORY_META[k].ar : CATEGORY_META[k].en}
                        </option>
                      )
                    )}
                  </select>
                </div>

                {/* Category-Specific Evidence Notice */}
                <div className="p-4 rounded-xl bg-[#F1EEE6] border border-[#DDD9CF] text-xs space-y-1">
                  <div className="font-bold text-[#054C4B] flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4" />
                    <span>
                      {isAr
                        ? "المستندات المطلوبة لهذه الفئة:"
                        : "Required Evidence for Selected Category:"}
                    </span>
                  </div>
                  <p className="text-[#0C1014]">
                    {isAr ? meta.evidenceAr : meta.evidenceEn}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {isAr ? "الاسم الكامل *" : "Full Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {isAr ? "البريد الإلكتروني *" : "Work Email *"}
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {isAr ? "رقم الهاتف *" : "Phone / WhatsApp *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+20 100 ..."
                      className="w-full px-3 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {isAr
                        ? "اسم الشركة / الوكالة / المطور (إن وجد)"
                        : "Organization / Agency / Developer (if applicable)"}
                    </label>
                    <input
                      type="text"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {isAr
                        ? "رقم السجل التجاري / سند الملكية / التفويض *"
                        : "License / Title Deed / Mandate Reference *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={docRef}
                      onChange={(e) => setDocRef(e.target.value)}
                      placeholder="CR-EG-2026-..."
                      className="w-full px-3 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {isAr ? "منطقة النشاط الرئيسية" : "Primary Operating City"}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    {isAr ? "ملخص المستندات والعقارات" : "Evidence & Portfolio Summary"}
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={evidenceSummary}
                    onChange={(e) => setEvidenceSummary(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF]"
                  />
                </div>

                <label className="flex items-start gap-2.5 text-xs text-[#626A68] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 accent-[#054C4B]"
                  />
                  <span>
                    {isAr
                      ? "أقر بصحة البيانات والمستندات المقدمة، وأفهم أن تفعيل الحساب الاحترافي مشروط بموافقة فريق التوثيق بداريكس."
                      : "I declare that all supplied identity and authorization details are accurate and understand that dashboard access is granted only after DARYX review and approval."}
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-lg bg-[#054C4B] hover:bg-[#043B3A] text-white font-bold cursor-pointer"
                >
                  {submitting
                    ? isAr
                      ? "جاري إرسال الطلب..."
                      : "Submitting Application..."
                    : isAr
                    ? "إرسال طلب الاعتماد للمراجعة"
                    : "Submit Application for Review"}
                </button>
              </form>
            )}
          </div>

          {/* Application Status Tracker */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4">
            <div className="flex items-center gap-2 font-extrabold text-base text-[#0C1014]">
              <ShieldCheck className="w-5 h-5 text-[#054C4B]" />
              <h2>
                {isAr ? "متابعة حالة طلب الاعتماد" : "Check Application Status"}
              </h2>
            </div>
            <p className="text-xs text-[#626A68]">
              {isAr
                ? "أدخل رقم المرجع (مثل DRX-APP-2026-0108) لمتابعة حالة المراجعة."
                : "Enter your application reference number (e.g. DRX-APP-2026-0108) to check review status."}
            </p>
            <form onSubmit={handleLookup} className="flex gap-2">
              <input
                type="text"
                value={lookupRef}
                onChange={(e) => setLookupRef(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-mono"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-lg bg-[#0C1014] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{isAr ? "بحث" : "Check"}</span>
              </button>
            </form>

            {lookupResult && (
              <div className="p-4 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] space-y-1.5 text-xs">
                <div className="font-mono font-bold text-[#0C1014]">
                  {lookupResult.reference_code}
                </div>
                <div>
                  Status:{" "}
                  <span className="px-2 py-0.5 rounded bg-[#A96C18]/15 text-[#A96C18] font-bold uppercase">
                    {lookupResult.status.replace(/_/g, " ")}
                  </span>
                </div>
                {lookupResult.reviewer_notes && (
                  <p className="text-[#626A68] pt-1">
                    {lookupResult.reviewer_notes}
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
