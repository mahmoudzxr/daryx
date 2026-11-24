"use client";

import React, { useState } from "react";
import { ShieldAlert, CheckCircle2, X } from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import type { Locale } from "@/lib/types/database";

interface ReportListingModalProps {
  propertyId: string;
  propertyTitle: string;
  locale: Locale;
  isOpen: boolean;
  onClose: () => void;
}

export function ReportListingModal({
  propertyId,
  propertyTitle,
  locale,
  isOpen,
  onClose,
}: ReportListingModalProps) {
  const isAr = locale === "ar";
  const [reportType, setReportType] = useState<
    | "inaccurate_price"
    | "unavailable_sold"
    | "duplicate_listing"
    | "misleading_photos"
    | "wrong_location"
  >("inaccurate_price");
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    await supabase.from("property_reports").insert({
      property_id: propertyId,
      report_type: reportType,
      reporter_contact: contact || null,
      notes,
      moderation_status: "open",
    });

    setSubmitting(false);
    setDone(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white text-[#0C0E10] rounded-2xl border border-[#E4E0D2] max-w-md w-full p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-[#E4E0D2]">
          <div className="flex items-center gap-2 text-[#12191B] font-extrabold">
            <ShieldAlert className="w-5 h-5 text-[#C59F53]" />
            <h3>
              {isAr
                ? "الإبلاغ عن ملاحظة أو تكرار الإعلان"
                : "Report Listing / Request Verification"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-[#F4F2E9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {done ? (
          <div className="p-4 rounded-xl bg-[#E8F1EE] border border-[#0B4A3A] space-y-2 text-xs">
            <div className="flex items-center gap-2 font-extrabold text-[#0B4A3A] text-sm">
              <CheckCircle2 className="w-5 h-5" />
              <span>
                {isAr
                  ? "تم استلام البلاغ في قائمة مراجعة الجودة"
                  : "Report Logged in Moderation Queue"}
              </span>
            </div>
            <p className="text-[#12191B]">
              {isAr
                ? "سيقوم فريق مراجعة الإعلانات بالتحقق من إتاحة الوحدة والسعر خلال ساعات العمل."
                : "Our listing moderation team will verify unit availability and pricing evidence against our SLA."}
            </p>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                onClose();
              }}
              className="mt-2 px-4 py-2 rounded-lg bg-[#12191B] text-white font-bold cursor-pointer"
            >
              {isAr ? "إغلاق" : "Close"}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div className="text-[#4A5558] font-semibold truncate">
              {propertyTitle}
            </div>

            <div>
              <label className="block font-bold text-[#12191B] mb-1">
                {isAr ? "سبب البلاغ" : "Issue Category"}
              </label>
              <select
                value={reportType}
                onChange={(e) =>
                  setReportType(e.target.value as typeof reportType)
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2] font-semibold"
              >
                <option value="inaccurate_price">
                  {isAr
                    ? "السعر أو خطة السداد غير دقيقة"
                    : "Inaccurate Price or Payment Plan"}
                </option>
                <option value="unavailable_sold">
                  {isAr
                    ? "الوحدة مباعة أو غير متاحة"
                    : "Unit Already Sold / Unavailable"}
                </option>
                <option value="duplicate_listing">
                  {isAr ? "إعلان مكرر لنفس الوحدة" : "Duplicate Listing"}
                </option>
                <option value="misleading_photos">
                  {isAr
                    ? "الصور لا تطابق الواقع"
                    : "Photos / Floorplan Mismatch"}
                </option>
                <option value="wrong_location">
                  {isAr
                    ? "موقع الخريطة غير دقيق"
                    : "Imprecise Map Pin Location"}
                </option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#12191B] mb-1">
                {isAr ? "تفاصيل الملاحظة *" : "Verification Notes *"}
              </label>
              <textarea
                required
                minLength={5}
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  isAr
                    ? "يرجى توضيح الملاحظة لفريق مراجعة الجودة..."
                    : "Describe what needs correction or re-verification..."
                }
                className="w-full px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#12191B] mb-1">
                {isAr
                  ? "بريدك الإلكتروني للمتابعة (اختياري)"
                  : "Your Email for Moderation Update (Optional)"}
              </label>
              <input
                type="email"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="reviewer@daryx.eg"
                className="w-full px-3 py-2 rounded-xl bg-[#F4F2E9] border border-[#E4E0D2]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-[#0B4A3A] text-white font-extrabold text-sm cursor-pointer"
            >
              {submitting
                ? isAr
                  ? "جاري الإرسال..."
                  : "Submitting..."
                : isAr
                ? "إرسال لفريق التوثيق"
                : "Submit to Moderation Queue"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
