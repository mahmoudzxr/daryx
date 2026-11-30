"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Calendar,
  CheckCircle2,
  MessageCircle,
  PhoneCall,
  Radio,
  ShieldCheck,
} from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { supabase } from "@/lib/supabase/client";
import type { BrokerProfile, Locale } from "@/lib/types/database";

interface LeadSubmissionCardProps {
  propertyId: string;
  propertyTitle: string;
  broker: BrokerProfile | null;
  locale: Locale;
}

export function LeadSubmissionCard({
  propertyId,
  propertyTitle,
  broker,
  locale,
}: LeadSubmissionCardProps) {
  const dict = getDictionary(locale);
  const isAr = locale === "ar";

  const brokerId = broker?.id ?? "11111111-1111-4111-8111-111111111101";
  const brokerName = broker
    ? isAr
      ? broker.full_name_ar || broker.full_name
      : broker.full_name
    : isAr
    ? "كريم المنصوري"
    : "Karim El-Mansoury";
  const agencyName = broker
    ? isAr
      ? broker.agency_name_ar || broker.agency_name
      : broker.agency_name
    : "Daryx Private Advisory";
  const brokerWhatsapp = broker?.whatsapp || "201009876543";
  const brokerPhone = broker?.phone || "+201009876543";
  const avatarUrl =
    broker?.avatar_url ||
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState<
    "viewing" | "callback" | "whatsapp"
  >("viewing");
  const [viewingDate, setViewingDate] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);

    try {
      if (honeypot && honeypot.length > 0) {
        setSubmitted(true);
        return;
      }

      const { error } = await supabase.from("leads").insert({
        property_id: propertyId,
        broker_id: brokerId,
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        inquiry_type: inquiryType,
        viewing_date: viewingDate ? new Date(viewingDate).toISOString() : null,
        message:
          message.trim() ||
          `Inquiry for ${propertyTitle} (${inquiryType.toUpperCase()})`,
        stage: "new",
        source: "web",
      });

      if (error) {
        throw new Error(error.message);
      }

      // If this is a viewing request, also persist to public.appointments using exact schema columns
      if (inquiryType === "viewing") {
        const { data: authData } = await supabase.auth.getUser();
        const scheduledAt = viewingDate
          ? new Date(viewingDate).toISOString()
          : new Date(Date.now() + 48 * 3600 * 1000).toISOString();
        await supabase.from("appointments").insert({
          property_id: propertyId,
          customer_email:
            email.trim() || authData.user?.email || "guest@daryx.eg",
          customer_name: name.trim(),
          supplier_profile_id: brokerId,
          scheduled_at: scheduledAt,
          status: "requested",
          location_note: propertyTitle,
          notes: `${message.trim() || "Viewing request"} (Phone: ${phone.trim()})`,
        });
      }

      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to submit inquiry"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = `https://wa.me/${brokerWhatsapp}?text=${encodeURIComponent(
    `Hello ${brokerName}, I am inquiring via Daryx (داريكس) about: ${propertyTitle}`
  )}`;

  return (
    <aside className="bg-[#0C1014] text-white rounded-2xl border border-[#222B2E] p-6 shadow-2xl space-y-6">
      {/* Broker Profile Header */}
      <div className="flex items-center gap-4 pb-5 border-b border-[#222B2E]">
        <div className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#0C6F6D] shrink-0">
          <Image
            src={avatarUrl}
            alt={brokerName}
            fill
            sizes="56px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="font-extrabold text-base text-white truncate">
              {brokerName}
            </h3>
            <CheckCircle2 className="w-4 h-4 text-[#0C6F6D] shrink-0" />
          </div>
          <p className="text-xs text-[#0C6F6D] font-semibold truncate">
            {agencyName}
          </p>
          <div className="inline-flex items-center gap-1.5 mt-1 text-[11px] text-[#F7F4EC]/75">
            <Radio className="w-3 h-3 text-[#054C4B] brightness-175" />
            <span>
              {broker?.years_experience ?? 11}{" "}
              {isAr ? "سنة خبرة • متصل الآن" : "Yrs Experience • Online"}
            </span>
          </div>
        </div>
      </div>

      {/* Direct Call & WhatsApp Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="py-2.5 px-3 rounded-xl bg-[#054C4B] hover:bg-[#08382B] text-white text-xs font-bold flex items-center justify-center gap-2 border border-[#0C6F6D]/30 transition-colors"
        >
          <MessageCircle className="w-4 h-4 text-[#0C6F6D]" />
          <span>{dict.detail.directWhatsapp}</span>
        </a>
        <a
          href={`tel:${brokerPhone}`}
          className="py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-2 border border-[#222B2E] transition-colors"
        >
          <PhoneCall className="w-4 h-4 text-[#0C6F6D]" />
          <span>{dict.detail.callBroker}</span>
        </a>
      </div>

      {/* Lead Form */}
      <div>
        <h4 className="text-sm font-extrabold text-white">
          {dict.detail.scheduleTitle}
        </h4>
        <p className="text-xs text-[#F7F4EC]/70 mt-0.5">
          {dict.detail.scheduleSubtitle}
        </p>
      </div>

      {submitted ? (
        <div className="p-4 rounded-xl bg-[#054C4B]/30 border border-[#0C6F6D] space-y-2">
          <div className="flex items-center gap-2 text-[#0C6F6D] font-extrabold text-sm">
            <ShieldCheck className="w-5 h-5" />
            <span>
              {isAr ? "تم إرسال طلبك بنجاح!" : "Advisory Request Confirmed"}
            </span>
          </div>
          <p className="text-xs text-[#F7F4EC]/85 leading-relaxed">
            {dict.detail.leadSuccess}
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="text-xs font-bold text-[#0C6F6D] underline pt-1 cursor-pointer"
          >
            {isAr ? "إرسال طلب آخر" : "Submit another inquiry"}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Anti-Spam Honeypot field (hidden from real users) */}
          <input
            type="text"
            name="website_honeypot"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
          />

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F7F4EC]/70 mb-1">
              {dict.detail.inquiryType}
            </label>
            <select
              value={inquiryType}
              onChange={(e) =>
                setInquiryType(
                  e.target.value as "viewing" | "callback" | "whatsapp"
                )
              }
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-xs font-semibold text-white focus:outline-none focus:border-[#0C6F6D]"
            >
              <option value="viewing">{dict.detail.inquiryViewing}</option>
              <option value="callback">{dict.detail.inquiryCallback}</option>
              <option value="whatsapp">{dict.detail.inquiryWhatsapp}</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F7F4EC]/70 mb-1">
              {dict.detail.yourName} *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isAr ? "أحمد المنشاوي" : "Ahmed El-Menshawy"}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#0C6F6D]"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F7F4EC]/70 mb-1">
              {dict.detail.yourPhone} *
            </label>
            <input
              type="tel"
              required
              minLength={7}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+20 100 123 4567"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#0C6F6D]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F7F4EC]/70 mb-1">
                {dict.detail.yourEmail}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@daryx.eg"
                className="w-full px-3 py-2 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#0C6F6D]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#F7F4EC]/70 mb-1">
                <Calendar className="w-3 h-3 inline me-1 text-[#0C6F6D]" />
                {dict.detail.viewingDate}
              </label>
              <input
                type="date"
                value={viewingDate}
                onChange={(e) => setViewingDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-xs text-white focus:outline-none focus:border-[#0C6F6D]"
              />
            </div>
          </div>

          <div>
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={dict.detail.messagePlaceholder}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C0E10] border border-[#222B2E] text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#0C6F6D]"
            />
          </div>

          {errorMsg && (
            <p className="text-xs text-red-400 font-semibold">{errorMsg}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-xl bg-daryx-teal-gradient text-white font-extrabold text-sm shadow-lg transition-all cursor-pointer disabled:opacity-60"
          >
            {submitting ? dict.detail.submitting : dict.detail.submitLead}
          </button>
        </form>
      )}
    </aside>
  );
}
