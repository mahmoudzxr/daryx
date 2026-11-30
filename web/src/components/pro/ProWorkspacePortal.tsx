"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  CreditCard,
  Download,
  Edit3,
  FileCheck2,
  Home,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Plus,
  Receipt,
  RefreshCw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  Users,
} from "lucide-react";
import { DaryxLogo } from "@/components/brand/DaryxLogo";
import {
  CheckoutGatewayModal,
  LeadEditorModal,
  ListingEditorModal,
  ViewingEditorModal,
  type AppointmentRecord,
} from "@/components/pro/ProModals";
import { supabase } from "@/lib/supabase/client";
import type {
  Compound,
  LeadWithRelations,
  PropertyWithRelations,
} from "@/lib/types/database";

type SupplierRole =
  | "owner_landlord"
  | "authorized_representative"
  | "broker_agent"
  | "agency_admin"
  | "developer"
  | "property_manager"
  | "other_supplier";

interface ProProfile {
  id: string;
  user_id?: string;
  full_name: string;
  full_name_ar?: string | null;
  email: string;
  account_type: string;
  supplier_role: SupplierRole | null;
  approval_status: string;
  agency_name: string | null;
  agency_name_ar?: string | null;
  phone: string | null;
  whatsapp?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  years_experience?: number | null;
}

interface MessageItem {
  id: string;
  sender_name: string | null;
  sender_role: string | null;
  body: string;
  created_at: string;
}

interface InvoiceItem {
  txId: string;
  planName: string;
  amountEgp: number;
  method: string;
  cycle: string;
  date: string;
}

const ROLE_LABELS: Record<SupplierRole, { title: string; tabs: string[] }> = {
  owner_landlord: {
    title: "Property Owner Workspace",
    tabs: [
      "Overview",
      "My Properties",
      "Enquiries",
      "Calendar",
      "Messages",
      "Verification",
      "My Profile",
      "Settings",
    ],
  },
  authorized_representative: {
    title: "Authorized Representative Workspace",
    tabs: [
      "Overview",
      "Mandated Properties",
      "Enquiries",
      "Calendar",
      "Messages",
      "Authorization Docs",
      "My Profile",
      "Settings",
    ],
  },
  broker_agent: {
    title: "Broker Workspace",
    tabs: [
      "Overview",
      "My Listings",
      "Leads",
      "Calendar",
      "Contacts",
      "Messages",
      "Performance",
      "Marketing",
      "Verification",
      "My Profile",
      "Subscription",
      "Settings",
    ],
  },
  agency_admin: {
    title: "Agency Workspace",
    tabs: [
      "Overview",
      "Listings",
      "Leads",
      "Agents & Teams",
      "Contacts",
      "Calendar",
      "Analytics",
      "Marketing",
      "Verification",
      "Billing & Plans",
      "Agency Profile",
      "Settings",
    ],
  },
  developer: {
    title: "Developer Workspace",
    tabs: [
      "Overview",
      "Projects",
      "Unit Inventory",
      "Leads",
      "Sales Team",
      "Campaigns & Offers",
      "Appointments",
      "Analytics",
      "Media & Documents",
      "Developer Profile",
      "Billing",
      "Settings",
    ],
  },
  property_manager: {
    title: "Property Manager Workspace",
    tabs: [
      "Overview",
      "Managed Units",
      "Rental Enquiries",
      "Calendar",
      "Contacts",
      "Messages",
      "My Profile",
      "Settings",
    ],
  },
  other_supplier: {
    title: "Approved Supplier Workspace",
    tabs: ["Overview", "Listings", "Leads", "Calendar", "Messages", "My Profile", "Settings"],
  },
};

const PLANS = [
  {
    id: "starter" as const,
    name: "Starter Supplier",
    monthlyEgp: 2500,
    desc: "Up to 10 verified listings with standard source provenance badge.",
    features: ["10 Active Listings", "Lead Inbox & Calendar", "Standard Support"],
  },
  {
    id: "pro_growth" as const,
    name: "Pro Growth",
    monthlyEgp: 7900,
    desc: "Unlimited listings, full Lead CRM, multi-photo gallery & AI copy studio.",
    features: ["Unlimited Verified Listings", "Full CRM & Viewing Scheduler", "AI Marketing Studio"],
  },
  {
    id: "enterprise" as const,
    name: "Developer Enterprise",
    monthlyEgp: 24000,
    desc: "Multi-project hub, priority placement, team seats & dedicated account SLA.",
    features: ["Unlimited Projects & Units", "Multi-Agent Seats", "Dedicated Ops SLA"],
  },
];

interface ProWorkspacePortalProps {
  initialProperties: PropertyWithRelations[];
  initialLeads: LeadWithRelations[];
  compounds: Compound[];
}

export function ProWorkspacePortal({
  initialProperties,
  initialLeads,
  compounds,
}: ProWorkspacePortalProps) {
  const [email, setEmail] = useState("broker@daryx.eg");
  const [password, setPassword] = useState("Daryx@2026");
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProProfile | null>(null);
  const [rejectedReason, setRejectedReason] = useState<
    "customer_only" | "pending_approval" | "operations_only" | null
  >(null);
  const [activeTab, setActiveTab] = useState("Overview");

  const [properties, setProperties] =
    useState<PropertyWithRelations[]>(initialProperties);
  const [leads, setLeads] = useState<LeadWithRelations[]>(initialLeads);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Interactive Editor Modals
  const [listingModalOpen, setListingModalOpen] = useState(false);
  const [editingListing, setEditingListing] = useState<PropertyWithRelations | null>(null);

  const [leadModalOpen, setLeadModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadWithRelations | null>(null);

  const [viewingModalOpen, setViewingModalOpen] = useState(false);
  const [editingViewing, setEditingViewing] = useState<AppointmentRecord | null>(null);

  // Checkout Gateway Modal
  const [checkoutPlan, setCheckoutPlan] = useState<(typeof PLANS)[number] | null>(null);
  const [activePlanId, setActivePlanId] = useState<"starter" | "pro_growth" | "enterprise">("pro_growth");
  const [invoices, setInvoices] = useState<InvoiceItem[]>([
    {
      txId: "DRX-PAY-904122",
      planName: "Pro Growth",
      amountEgp: 7900,
      method: "Visa / Mastercard / Meeza",
      cycle: "monthly",
      date: "2026-11-01",
    },
  ]);

  // Messages composer
  const [replyBody, setReplyBody] = useState("");

  // AI Marketing Draft
  const [selectedPropId, setSelectedPropId] = useState(initialProperties[0]?.id || "");
  const [aiDraft, setAiDraft] = useState("");
  const [humanApproved, setHumanApproved] = useState(false);

  // Verification submission
  const [licenseRef, setLicenseRef] = useState("EG-RE-2026-88412");
  const [verificationNote, setVerificationNote] = useState("");

  // Full Editable Profile fields (Distinct from Settings!)
  const [editFullName, setEditFullName] = useState("");
  const [editFullNameAr, setEditFullNameAr] = useState("");
  const [editAgency, setEditAgency] = useState("");
  const [editAgencyAr, setEditAgencyAr] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editWhatsapp, setEditWhatsapp] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editYearsExp, setEditYearsExp] = useState("5");
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  // Workspace Settings fields (Distinct from Profile!)
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true);
  const [notifyPush, setNotifyPush] = useState(true);
  const [defaultCurrency, setDefaultCurrency] = useState("EGP");
  const [autoReplyText, setAutoReplyText] = useState(
    "Thank you for contacting us on DARYX. Our specialist will confirm availability within 15 minutes."
  );
  const [newPassword, setNewPassword] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const checkSession = async () => {
    setLoading(true);
    setRejectedReason(null);
    const { data: userRes } = await supabase.auth.getUser();
    const user = userRes.user;
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    const { data: prof } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (!prof) {
      setRejectedReason("customer_only");
      setProfile(null);
      setLoading(false);
      return;
    }

    const typedProf = prof as ProProfile;
    if (typedProf.account_type === "customer") {
      setRejectedReason("customer_only");
      setProfile(typedProf);
      setLoading(false);
      return;
    }
    if (typedProf.account_type === "operations") {
      setRejectedReason("operations_only");
      setProfile(typedProf);
      setLoading(false);
      return;
    }
    if (typedProf.approval_status !== "approved") {
      setRejectedReason("pending_approval");
      setProfile(typedProf);
      setLoading(false);
      return;
    }

    setProfile(typedProf);
    setEditFullName(typedProf.full_name || "");
    setEditFullNameAr(typedProf.full_name_ar || "");
    setEditAgency(typedProf.agency_name || "");
    setEditAgencyAr(typedProf.agency_name_ar || "");
    setEditPhone(typedProf.phone || "");
    setEditWhatsapp(typedProf.whatsapp || "");
    setEditAvatar(typedProf.avatar_url || "");
    setEditBio(typedProf.bio || "");
    setEditYearsExp(String(typedProf.years_experience || 5));
    setActiveTab("Overview");

    const [{ data: appts }, { data: msgs }, { data: liveProps }, { data: liveLeads }] =
      await Promise.all([
        supabase.from("appointments").select("*").order("scheduled_at", { ascending: true }),
        supabase
          .from("messages")
          .select("id, sender_name, sender_role, body, created_at")
          .order("created_at", { ascending: false })
          .limit(25),
        supabase
          .from("properties")
          .select("*, media:property_media(*)")
          .order("created_at", { ascending: false }),
        supabase
          .from("leads")
          .select("*")
          .order("created_at", { ascending: false }),
      ]);

    setAppointments((appts || []) as AppointmentRecord[]);
    setMessages((msgs || []) as MessageItem[]);
    if (liveProps && liveProps.length > 0) {
      setProperties(liveProps as unknown as PropertyWithRelations[]);
    }
    if (liveLeads && liveLeads.length > 0) {
      setLeads(liveLeads as unknown as LeadWithRelations[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    checkSession();
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      setLoading(false);
      return;
    }
    await checkSession();
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setRejectedReason(null);
  };

  const handleReconfirm = async (e: React.MouseEvent, propId: string) => {
    e.stopPropagation();
    const nowIso = new Date().toISOString();
    await supabase
      .from("properties")
      .update({
        last_confirmed_at: nowIso,
        verification_level: "availability_recently_confirmed",
      })
      .eq("id", propId);
    notify("Availability re-confirmed (<24h stamp updated).");
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;
    setUploadingAvatar(true);
    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `avatars/${profile.id}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from("property-media")
      .upload(filePath, file, { upsert: true });
    if (!error) {
      const { data: pub } = supabase.storage
        .from("property-media")
        .getPublicUrl(filePath);
      setEditAvatar(pub.publicUrl);
      notify("Avatar uploaded — click Save Profile to apply.");
    } else {
      notify(error.message);
    }
    setUploadingAvatar(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: editFullName.trim(),
        full_name_ar: editFullNameAr.trim() || null,
        agency_name: editAgency.trim() || null,
        agency_name_ar: editAgencyAr.trim() || null,
        phone: editPhone.trim() || null,
        whatsapp: editWhatsapp.trim() || null,
        avatar_url: editAvatar.trim() || null,
        bio: editBio.trim() || null,
        years_experience: Number(editYearsExp) || 5,
      })
      .eq("id", profile.id);

    if (!error) {
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              full_name: editFullName.trim(),
              full_name_ar: editFullNameAr.trim(),
              agency_name: editAgency.trim(),
              agency_name_ar: editAgencyAr.trim(),
              phone: editPhone.trim(),
              whatsapp: editWhatsapp.trim(),
              avatar_url: editAvatar.trim(),
              bio: editBio.trim(),
              years_experience: Number(editYearsExp) || 5,
            }
          : prev
      );
      notify("Profile saved to Supabase.");
    } else {
      notify(error.message);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) notify(error.message);
    else {
      setNewPassword("");
      notify("Password updated securely.");
    }
  };

  const handleExportLeadsCsv = () => {
    const header = "Name,Phone,Email,Stage,Source,Inquiry\n";
    const rows = leads
      .map(
        (l) =>
          `"${l.name}","${l.phone}","${l.email || ""}","${l.stage}","${l.source}","${l.inquiry_type}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daryx-leads-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Leads exported to CSV.");
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyBody.trim() || !profile) return;
    const { data, error } = await supabase
      .from("messages")
      .insert({
        sender_name: profile.full_name,
        sender_role: profile.supplier_role || "broker",
        body: replyBody.trim(),
      })
      .select("id, sender_name, sender_role, body, created_at")
      .single();
    if (!error && data) {
      setMessages((prev) => [data as MessageItem, ...prev]);
      setReplyBody("");
      notify("Message sent.");
    }
  };

  const handleSubmitVerificationUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    await supabase.from("supplier_applications").insert({
      reference_code: `DRX-VER-${Date.now().toString().slice(-5)}`,
      user_id: profile.user_id || null,
      applicant_category: profile.supplier_role || "broker_agent",
      full_name: profile.full_name,
      email: profile.email,
      phone: profile.phone || "+201000000000",
      organization_name: profile.agency_name,
      license_or_deed_ref: licenseRef.trim(),
      evidence_summary:
        verificationNote.trim() || "Updated license / verification dossier submitted from /pro.",
      status: "under_review",
    });
    setVerificationNote("");
    notify("Updated verification documents submitted to DARYX Operations.");
  };

  const handleGenerateAiDraft = () => {
    const target = properties.find((p) => p.id === selectedPropId) || properties[0];
    if (!target) return;
    setHumanApproved(false);
    setAiDraft(
      `Architectural ${target.property_type.replace(/_/g, " ")} in ${target.city} spanning ${target.area_sqm} m² with ${target.bedrooms} bedrooms. Offered at ${target.price_egp.toLocaleString()} EGP with verified source provenance via DARYX.`
    );
  };

  const handlePublishAiDraft = async () => {
    if (!humanApproved || !aiDraft.trim() || !selectedPropId) return;
    await supabase
      .from("properties")
      .update({ description_en: aiDraft.trim() })
      .eq("id", selectedPropId);
    notify("Human-approved marketing copy published to listing.");
  };

  const getTabIcon = (tab: string) => {
    if (tab.includes("Overview")) return LayoutDashboard;
    if (tab.includes("Listing") || tab.includes("Propert") || tab.includes("Unit"))
      return Home;
    if (tab.includes("Project")) return Building2;
    if (tab.includes("Lead") || tab.includes("Enquir")) return Inbox;
    if (tab.includes("Calendar") || tab.includes("Appointment")) return Calendar;
    if (tab.includes("Contact") || tab.includes("Team") || tab.includes("Agent"))
      return Users;
    if (tab.includes("Performance") || tab.includes("Analytics")) return BarChart3;
    if (tab.includes("Marketing") || tab.includes("Campaign")) return Megaphone;
    if (tab.includes("Verification") || tab.includes("Doc") || tab.includes("Media"))
      return FileCheck2;
    if (tab.includes("Billing") || tab.includes("Subscription")) return CreditCard;
    if (tab.includes("Profile")) return User;
    return Settings;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F4EC] flex items-center justify-center text-sm font-semibold text-[#626A68]">
        Verifying DARYX Professional Workspace authorization...
      </div>
    );
  }

  if (rejectedReason) {
    return (
      <div className="min-h-screen bg-daryx-hero text-white flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white text-[#0C1014] rounded-3xl border border-[#DDD9CF] p-8 space-y-5 shadow-2xl">
          <DaryxLogo variant="light" size="sm" />
          <div className="p-4 rounded-2xl bg-[#A96C18]/10 border border-[#A96C18]/40 space-y-2">
            <div className="flex items-center gap-2 font-extrabold text-[#A96C18]">
              <AlertTriangle className="w-5 h-5" />
              <span>
                {rejectedReason === "customer_only"
                  ? "Customer Account — Professional Access Denied"
                  : rejectedReason === "pending_approval"
                  ? "Supplier Application Under Review"
                  : "Internal Staff Account Detected"}
              </span>
            </div>
            <p className="text-xs text-[#0C1014] leading-relaxed">
              {rejectedReason === "customer_only"
                ? `Signed in as ${profile?.email}. Customer-only accounts cannot enter the DARYX Professional Workspace.`
                : rejectedReason === "pending_approval"
                ? `Signed in as ${profile?.email}. Status: "${profile?.approval_status}". Access unlocks after Ops approval.`
                : "Operations staff accounts use the dedicated /ops Internal Operations Console."}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs font-bold">
            <button
              type="button"
              onClick={handleSignOut}
              className="px-4 py-2.5 rounded-xl bg-[#0C1014] text-white cursor-pointer"
            >
              Sign Out & Switch Account
            </button>
            <Link href="/en/apply-to-supply" className="px-4 py-2.5 rounded-xl bg-daryx-teal-gradient text-white">
              Apply to Supply
            </Link>
            <Link href="/en/account" className="px-4 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]">
              Customer Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-daryx-hero text-white flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white text-[#0C1014] rounded-3xl border border-white/20 p-8 space-y-6 shadow-2xl">
          <DaryxLogo variant="light" size="sm" />
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#054C4B]">
              RESTRICTED SUPPLIER ENTRY · PRO.DARYX
            </p>
            <h1 className="text-2xl font-extrabold text-[#0C1014] mt-1">
              Professional Workspace Sign In
            </h1>
          </div>

          <form onSubmit={handleSignIn} className="space-y-4 text-sm">
            <div>
              <label className="block text-xs font-bold mb-1">Approved Professional Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            {authError && (
              <div className="p-3 rounded-xl bg-[#B43A36]/10 text-[#B43A36] text-xs font-semibold">
                {authError}
              </div>
            )}
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-daryx-teal-gradient text-white font-bold inline-flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Sign In to Professional Workspace</span>
            </button>
          </form>

          <div className="pt-4 border-t border-[#DDD9CF] space-y-2 text-xs">
            <div className="font-bold">Seeded Test Accounts (Password: <code>Daryx@2026</code>):</div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: "Broker", email: "broker@daryx.eg" },
                { label: "Agency Admin", email: "agency@daryx.eg" },
                { label: "Developer", email: "developer@daryx.eg" },
                { label: "Owner", email: "owner@daryx.eg" },
                { label: "Representative", email: "rep@daryx.eg" },
                { label: "Property Manager", email: "manager@daryx.eg" },
                { label: "Pending (Blocked)", email: "pending@daryx.eg" },
                { label: "Buyer (Rejected)", email: "buyer@daryx.eg" },
              ].map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  onClick={() => {
                    setEmail(acct.email);
                    setPassword("Daryx@2026");
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#F1EEE6] hover:bg-[#DDD9CF] font-semibold cursor-pointer"
                >
                  {acct.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const roleKey: SupplierRole = profile.supplier_role ?? "broker_agent";
  const roleConfig = ROLE_LABELS[roleKey];
  const closedLeads = leads.filter((l) => l.stage === "closed").length;
  const totalPortfolioValue = properties.reduce((s, p) => s + Number(p.price_egp || 0), 0);

  // Resolve target tabs for clickable Overview KPI cards
  const listingsTabName =
    roleConfig.tabs.find((t) => t.includes("Listing") || t.includes("Propert") || t.includes("Unit")) ||
    roleConfig.tabs[1];
  const leadsTabName =
    roleConfig.tabs.find((t) => t.includes("Lead") || t.includes("Enquir")) || roleConfig.tabs[2];
  const calendarTabName =
    roleConfig.tabs.find((t) => t.includes("Calendar") || t.includes("Appointment")) || "Calendar";
  const verificationTabName =
    roleConfig.tabs.find((t) => t.includes("Verification") || t.includes("Doc") || t.includes("Media")) ||
    "Verification";

  // Context-aware single primary CTA in header (no duplicate buttons!)
  const isLeadsTab = activeTab.includes("Lead") || activeTab.includes("Enquir");
  const isCalendarTab = activeTab === "Calendar" || activeTab === "Appointments";
  const isContactsTab =
    activeTab.includes("Contact") || activeTab.includes("Team") || activeTab.includes("Agent");

  const primaryCtaLabel = isLeadsTab
    ? "Add Lead"
    : isCalendarTab
    ? "Schedule Viewing"
    : isContactsTab
    ? "Add Contact"
    : "Add Listing / Unit";

  const handlePrimaryCta = () => {
    if (isLeadsTab || isContactsTab) {
      setEditingLead(null);
      setLeadModalOpen(true);
    } else if (isCalendarTab) {
      setEditingViewing(null);
      setViewingModalOpen(true);
    } else {
      setEditingListing(null);
      setListingModalOpen(true);
    }
  };

  const getCoverThumb = (p: PropertyWithRelations) =>
    p.media?.find((m) => m.is_cover)?.public_url ||
    p.media?.[0]?.public_url ||
    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=400&q=80";

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#0C1014] flex flex-col lg:flex-row">
      {/* MODALS */}
      {listingModalOpen && (
        <ListingEditorModal
          listing={editingListing}
          brokerId={profile.id}
          supplierRole={roleKey}
          onClose={() => setListingModalOpen(false)}
          onSaved={(saved, isNew) => {
            setProperties((prev) =>
              isNew ? [saved, ...prev] : prev.map((p) => (p.id === saved.id ? saved : p))
            );
            notify(isNew ? "New listing published live!" : "Listing & photos updated!");
          }}
          onDeleted={(id) => {
            setProperties((prev) => prev.filter((p) => p.id !== id));
            notify("Listing deleted from Supabase.");
          }}
        />
      )}

      {leadModalOpen && (
        <LeadEditorModal
          lead={editingLead}
          brokerId={profile.id}
          properties={properties}
          onClose={() => setLeadModalOpen(false)}
          onSaved={(saved, isNew) => {
            setLeads((prev) =>
              isNew ? [saved, ...prev] : prev.map((l) => (l.id === saved.id ? saved : l))
            );
            notify(isNew ? "New lead added to CRM." : "Lead details updated.");
          }}
          onDeleted={(id) => {
            setLeads((prev) => prev.filter((l) => l.id !== id));
            notify("Lead removed.");
          }}
        />
      )}

      {viewingModalOpen && (
        <ViewingEditorModal
          appointment={editingViewing}
          supplierId={profile.id}
          properties={properties}
          onClose={() => setViewingModalOpen(false)}
          onSaved={(saved, isNew) => {
            setAppointments((prev) =>
              isNew ? [saved, ...prev] : prev.map((a) => (a.id === saved.id ? saved : a))
            );
            notify(isNew ? "Viewing scheduled." : "Viewing updated.");
          }}
          onDeleted={(id) => {
            setAppointments((prev) => prev.filter((a) => a.id !== id));
            notify("Viewing deleted.");
          }}
        />
      )}

      {checkoutPlan && (
        <CheckoutGatewayModal
          plan={checkoutPlan}
          onClose={() => setCheckoutPlan(null)}
          onPaid={(receipt) => {
            setActivePlanId(receipt.planId);
            setInvoices((prev) => [receipt, ...prev]);
            notify(`Payment approved (${receipt.txId}) — ${receipt.planName} is now active!`);
          }}
        />
      )}

      {/* SIDEBAR */}
      <aside className="w-full lg:w-64 bg-daryx-dark-gradient text-[#F7F4EC] p-5 flex flex-col justify-between shrink-0">
        <div className="space-y-6">
          <DaryxLogo variant="dark" size="sm" />

          <button
            type="button"
            onClick={() => {
              const profTab = roleConfig.tabs.find((t) => t.includes("Profile"));
              if (profTab) setActiveTab(profTab);
            }}
            className="w-full text-start p-3.5 rounded-2xl glass-dark hover:bg-white/10 transition-colors flex items-center gap-3 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-[#054C4B] overflow-hidden flex items-center justify-center shrink-0 border border-white/20">
              {profile.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4 text-emerald-300" />
              )}
            </div>
            <div className="min-w-0">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 truncate">
                {roleConfig.title}
              </div>
              <div className="text-xs font-bold text-white truncate">{profile.full_name}</div>
            </div>
          </button>

          <nav className="space-y-1 text-xs font-semibold">
            {roleConfig.tabs.map((tab) => {
              const Icon = getTabIcon(tab);
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`w-full px-3 py-2.5 rounded-xl flex items-center gap-2.5 transition-all cursor-pointer ${
                    active
                      ? "bg-daryx-teal-gradient text-white font-bold shadow-md"
                      : "text-[#F7F4EC]/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-6 w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* MAIN WORKSPACE */}
      <main className="flex-1 p-6 lg:p-8 space-y-6 overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#DDD9CF]">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#054C4B]">
              {roleConfig.title} · APPROVED SUPPLIER
            </p>
            <h1 className="text-2xl font-extrabold text-[#0C1014] mt-0.5">{activeTab}</h1>
          </div>
          <div className="flex items-center gap-2.5">
            {toast && (
              <span className="px-3.5 py-2 rounded-xl bg-[#247A55] text-white text-xs font-bold shadow-sm">
                {toast}
              </span>
            )}
            <button
              type="button"
              onClick={handlePrimaryCta}
              className="px-4 py-2.5 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{primaryCtaLabel}</span>
            </button>
          </div>
        </div>

        {/* ==================== OVERVIEW TAB (CLICKABLE KPI CARDS + LIVE SUMMARY) ==================== */}
        {activeTab === "Overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <button
                type="button"
                onClick={() => setActiveTab(listingsTabName)}
                className="group text-start p-5 rounded-2xl bg-white border border-[#DDD9CF] hover:border-[#054C4B] hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#626A68]">
                  <span>Active Inventory</span>
                  <ArrowUpRight className="w-4 h-4 text-[#054C4B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <div className="text-2xl font-extrabold text-[#0C1014] mt-1 tabular-nums">
                  {properties.length} Units
                </div>
                <div className="text-[11px] text-[#054C4B] font-semibold mt-1">
                  Manage & edit listings →
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(leadsTabName)}
                className="group text-start p-5 rounded-2xl bg-white border border-[#DDD9CF] hover:border-[#054C4B] hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#626A68]">
                  <span>Active Leads & Enquiries</span>
                  <ArrowUpRight className="w-4 h-4 text-[#054C4B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <div className="text-2xl font-extrabold text-[#054C4B] mt-1 tabular-nums">
                  {leads.length}
                </div>
                <div className="text-[11px] text-[#054C4B] font-semibold mt-1">
                  Open lead pipeline →
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(calendarTabName)}
                className="group text-start p-5 rounded-2xl bg-white border border-[#DDD9CF] hover:border-[#054C4B] hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#626A68]">
                  <span>Scheduled Viewings</span>
                  <ArrowUpRight className="w-4 h-4 text-[#054C4B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <div className="text-2xl font-extrabold text-[#0C1014] mt-1 tabular-nums">
                  {appointments.length}
                </div>
                <div className="text-[11px] text-[#054C4B] font-semibold mt-1">
                  Open calendar & viewings →
                </div>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab(verificationTabName)}
                className="group text-start p-5 rounded-2xl bg-white border border-[#DDD9CF] hover:border-[#054C4B] hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-[#626A68]">
                  <span>Verification Standing</span>
                  <ArrowUpRight className="w-4 h-4 text-[#247A55]" />
                </div>
                <div className="text-sm font-extrabold text-[#247A55] mt-2 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Approved · {roleKey.replace(/_/g, " ")}</span>
                </div>
                <div className="text-[11px] text-[#626A68] font-semibold mt-1">
                  View compliance & docs →
                </div>
              </button>
            </div>

            {/* Quick Clickable Recent Listings Preview with Thumbnails */}
            <div className="bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#DDD9CF] flex items-center justify-between">
                <span className="font-extrabold text-sm">Recent Listings (Click any unit to edit & manage photos)</span>
                <button
                  type="button"
                  onClick={() => setActiveTab(listingsTabName)}
                  className="text-xs font-bold text-[#054C4B] hover:underline cursor-pointer"
                >
                  View all ({properties.length}) →
                </button>
              </div>
              <div className="divide-y divide-[#DDD9CF]">
                {properties.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setEditingListing(p);
                      setListingModalOpen(true);
                    }}
                    className="p-4 hover:bg-[#F7F4EC] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-12 rounded-xl overflow-hidden bg-[#F1EEE6] border border-[#DDD9CF] shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getCoverThumb(p)}
                          alt={p.title_en}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#0C1014] truncate">{p.title_en}</div>
                        <div className="text-xs text-[#626A68] tabular-nums">
                          {p.city} · {p.price_egp.toLocaleString()} EGP · {p.media?.length || 1} photos
                        </div>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#F1EEE6] text-[#054C4B] text-[11px] font-bold inline-flex items-center gap-1 shrink-0">
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Clickable Recent Leads */}
            <div className="bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#DDD9CF] flex items-center justify-between">
                <span className="font-extrabold text-sm">Recent Leads (Click any row to edit)</span>
                <button
                  type="button"
                  onClick={() => setActiveTab(leadsTabName)}
                  className="text-xs font-bold text-[#054C4B] hover:underline cursor-pointer"
                >
                  Open full CRM →
                </button>
              </div>
              <div className="divide-y divide-[#DDD9CF]">
                {leads.slice(0, 4).map((l) => (
                  <div
                    key={l.id}
                    onClick={() => {
                      setEditingLead(l);
                      setLeadModalOpen(true);
                    }}
                    className="p-4 hover:bg-[#F7F4EC] transition-colors flex items-center justify-between gap-3 text-xs cursor-pointer"
                  >
                    <div>
                      <div className="font-bold text-sm text-[#0C1014]">{l.name}</div>
                      <div className="text-[#626A68]">{l.phone} · {l.inquiry_type}</div>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#054C4B] text-white font-bold uppercase text-[10px]">
                      {l.stage.replace(/_/g, " ")}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== INVENTORY / LISTINGS TAB (THUMBNAILS + CLICK TO EDIT) ==================== */}
        {(activeTab.includes("Listing") ||
          activeTab.includes("Propert") ||
          activeTab.includes("Unit")) && (
          <div className="bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-[#DDD9CF] font-extrabold text-sm text-[#0C1014]">
              Your Inventory — Click any property to edit details, pricing, and photos
            </div>
            <div className="divide-y divide-[#DDD9CF]">
              {properties.map((p) => (
                <div
                  key={p.id}
                  onClick={() => {
                    setEditingListing(p);
                    setListingModalOpen(true);
                  }}
                  className="p-4 hover:bg-[#F7F4EC]/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative w-24 h-18 rounded-xl overflow-hidden bg-[#F1EEE6] border border-[#DDD9CF] shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={getCoverThumb(p)}
                        alt={p.title_en}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 end-1 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10px] font-bold inline-flex items-center gap-0.5">
                        <Camera className="w-2.5 h-2.5" />
                        {p.media?.length || 1}
                      </span>
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="font-extrabold text-sm text-[#0C1014] truncate">
                        {p.title_en}
                      </div>
                      <div className="text-xs text-[#626A68] tabular-nums">
                        {p.city} · <strong className="text-[#054C4B]">{p.price_egp.toLocaleString()} EGP</strong> · {p.area_sqm} m² · {p.bedrooms} Beds
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-bold uppercase">
                        <span className="px-2 py-0.5 rounded bg-[#0C1014] text-white">{p.status}</span>
                        <span className="px-2 py-0.5 rounded bg-[#F1EEE6] text-[#054C4B]">{p.listing_type}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => handleReconfirm(e, p.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#F7F4EC] hover:bg-[#054C4B] hover:text-white border border-[#DDD9CF] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Reconfirm</span>
                    </button>
                    <span className="px-3 py-1.5 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold inline-flex items-center gap-1">
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit & Photos</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== LEADS / ENQUIRIES TAB (FULL CLICK-TO-EDIT CRM) ==================== */}
        {isLeadsTab && (
          <div className="bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-[#DDD9CF] font-extrabold text-sm text-[#0C1014]">
              Active Lead Pipeline — Click any lead row to edit details or delete
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-sm">
                <thead className="bg-[#F1EEE6] text-xs uppercase text-[#626A68]">
                  <tr>
                    <th className="py-3 px-4 text-start">Customer</th>
                    <th className="py-3 px-4 text-start">Phone & Email</th>
                    <th className="py-3 px-4 text-start">Inquiry</th>
                    <th className="py-3 px-4 text-start">Stage</th>
                    <th className="py-3 px-4 text-start">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDD9CF]">
                  {leads.map((l) => (
                    <tr
                      key={l.id}
                      onClick={() => {
                        setEditingLead(l);
                        setLeadModalOpen(true);
                      }}
                      className="hover:bg-[#F7F4EC] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-4 font-bold text-[#0C1014]">{l.name}</td>
                      <td className="py-3.5 px-4 text-xs">
                        <div className="text-[#054C4B] font-bold">{l.phone}</div>
                        <div className="text-[#626A68]">{l.email || "—"}</div>
                      </td>
                      <td className="py-3.5 px-4 text-xs uppercase font-bold text-[#626A68]">
                        {l.inquiry_type} · {l.source}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full bg-[#0C1014] text-white text-[10px] font-bold uppercase">
                          {l.stage.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#054C4B]">
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== CALENDAR / APPOINTMENTS TAB (CLICK TO EDIT + SCHEDULE NEW) ==================== */}
        {isCalendarTab && (
          <div className="bg-white rounded-2xl border border-[#DDD9CF] p-5 space-y-3 shadow-xs">
            <div className="font-extrabold text-sm text-[#0C1014]">
              Scheduled Viewings — Click any appointment to edit date, client, or status
            </div>
            {appointments.length === 0 ? (
              <p className="text-xs text-[#626A68]">
                No viewings scheduled yet. Click &ldquo;Schedule Viewing&rdquo; above to create one.
              </p>
            ) : (
              appointments.map((a) => (
                <div
                  key={a.id}
                  onClick={() => {
                    setEditingViewing(a);
                    setViewingModalOpen(true);
                  }}
                  className="p-4 rounded-xl bg-[#F7F4EC] hover:border-[#054C4B] border border-[#DDD9CF] flex flex-wrap items-center justify-between gap-3 text-xs cursor-pointer transition-colors"
                >
                  <div>
                    <div className="font-bold text-sm text-[#0C1014]">
                      {a.customer_name} {a.customer_email ? `(${a.customer_email})` : ""}
                    </div>
                    <div className="text-[#626A68] tabular-nums">
                      {a.location_note || "On-site Viewing"} · {new Date(a.scheduled_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#0C1014] text-white font-bold uppercase text-[10px]">
                      {a.status}
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-daryx-teal-gradient text-white font-bold inline-flex items-center gap-1">
                      <Edit3 className="w-3 h-3" />
                      Edit
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ==================== CONTACTS / TEAMS TAB (CLICK TO EDIT + ADD NEW) ==================== */}
        {isContactsTab && (
          <div className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4 shadow-xs">
            <h2 className="font-extrabold text-base text-[#0C1014]">
              {activeTab} — Click any contact to edit
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {leads.map((l) => (
                <div
                  key={l.id}
                  onClick={() => {
                    setEditingLead(l);
                    setLeadModalOpen(true);
                  }}
                  className="p-4 rounded-xl bg-[#F7F4EC] hover:border-[#054C4B] border border-[#DDD9CF] flex items-center justify-between text-xs cursor-pointer transition-colors"
                >
                  <div>
                    <div className="font-bold text-sm text-[#0C1014]">{l.name}</div>
                    <div className="text-[#626A68]">{l.phone} · {l.email || "No email"}</div>
                  </div>
                  <span className="px-3 py-1.5 rounded-lg bg-daryx-teal-gradient text-white font-bold inline-flex items-center gap-1">
                    <Edit3 className="w-3 h-3" />
                    Edit
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== PROJECTS TAB ==================== */}
        {activeTab === "Projects" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {compounds.map((c) => (
              <div key={c.id} className="p-5 rounded-2xl bg-white border border-[#DDD9CF] space-y-2 shadow-xs">
                <div className="font-extrabold text-base text-[#0C1014]">{c.name_en}</div>
                <div className="text-xs text-[#626A68]">
                  {c.developer_en} · {c.city} · Delivery {c.delivery_year}
                </div>
                <div className="text-xs font-bold text-[#054C4B] tabular-nums">
                  From {c.min_price_egp.toLocaleString()} EGP · {c.min_down_payment_pct}% / {c.max_installment_years}Y
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ==================== MESSAGES TAB ==================== */}
        {activeTab === "Messages" && (
          <div className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4 shadow-xs">
            <h2 className="font-extrabold text-base text-[#0C1014]">
              Direct Supplier Inbox (Live Sync with Web & Mobile)
            </h2>
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                type="text"
                required
                value={replyBody}
                onChange={(e) => setReplyBody(e.target.value)}
                placeholder="Write a reply to customer enquiries..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {messages.map((m) => (
                <div key={m.id} className="p-3.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#054C4B]">{m.sender_name || "Client"} · {m.sender_role}</span>
                    <span className="text-[10px] text-[#626A68]">{new Date(m.created_at).toLocaleString()}</span>
                  </div>
                  <p>{m.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ==================== PERFORMANCE / ANALYTICS TAB ==================== */}
        {(activeTab.includes("Performance") || activeTab.includes("Analytics")) && (
          <div className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-5 shadow-xs">
            <h2 className="font-extrabold text-base text-[#0C1014]">
              Portfolio & Conversion Analytics
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]">
                <div className="text-xs text-[#626A68]">Total Portfolio Value</div>
                <div className="text-xl font-extrabold text-[#054C4B] mt-1 tabular-nums">
                  {(totalPortfolioValue / 1_000_000).toFixed(1)}M EGP
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]">
                <div className="text-xs text-[#626A68]">Lead Conversion Rate</div>
                <div className="text-xl font-extrabold text-[#0C1014] mt-1 tabular-nums">
                  {leads.length ? Math.round((closedLeads / leads.length) * 100) : 0}%
                </div>
              </div>
              <div className="p-4 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]">
                <div className="text-xs text-[#626A68]">Average Unit Asking</div>
                <div className="text-xl font-extrabold text-[#0C1014] mt-1 tabular-nums">
                  {properties.length
                    ? Math.round(totalPortfolioValue / properties.length / 1_000_000)
                    : 0}M EGP
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== MARKETING / CAMPAIGNS TAB ==================== */}
        {(activeTab.includes("Marketing") || activeTab.includes("Campaign")) && (
          <div className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 font-extrabold text-base text-[#0C1014]">
              <Sparkles className="w-5 h-5 text-[#054C4B]" />
              <span>AI Assisted Listing Copy Studio (Human Approval Required)</span>
            </div>
            <div className="flex flex-wrap gap-3">
              <select
                value={selectedPropId}
                onChange={(e) => setSelectedPropId(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs font-semibold"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title_en} ({p.city})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleGenerateAiDraft}
                className="px-4 py-2.5 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold cursor-pointer"
              >
                Generate Draft Copy
              </button>
            </div>
            {aiDraft && (
              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={aiDraft}
                  onChange={(e) => setAiDraft(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs"
                />
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={humanApproved}
                    onChange={(e) => setHumanApproved(e.target.checked)}
                  />
                  <span>I verify this copy is accurate and approved for live publication.</span>
                </label>
                <button
                  type="button"
                  disabled={!humanApproved}
                  onClick={handlePublishAiDraft}
                  className="px-5 py-2.5 rounded-xl bg-[#247A55] text-white text-xs font-bold cursor-pointer disabled:opacity-40"
                >
                  Publish Copy to Listing
                </button>
              </div>
            )}
          </div>
        )}

        {/* ==================== VERIFICATION / DOCS TAB (FULL INTERACTIVE PAGE) ==================== */}
        {(activeTab.includes("Verification") ||
          activeTab.includes("Doc") ||
          activeTab.includes("Media")) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-[#247A55]">
                <ShieldCheck className="w-5 h-5" />
                <span>Verified Supplier Standing</span>
              </div>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] flex justify-between">
                  <span className="text-[#626A68]">Account Status</span>
                  <span className="font-extrabold text-[#247A55] uppercase">{profile.approval_status}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] flex justify-between">
                  <span className="text-[#626A68]">Authorized Role</span>
                  <span className="font-extrabold uppercase">{roleKey.replace(/_/g, " ")}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] flex justify-between">
                  <span className="text-[#626A68]">Identity & KYC</span>
                  <span className="font-extrabold text-[#247A55]">Verified ✓</span>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleSubmitVerificationUpdate}
              className="lg:col-span-7 bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-4 text-xs"
            >
              <h2 className="font-extrabold text-base text-[#0C1014]">
                Submit Updated License, Deed, or Authorization Document
              </h2>
              <div>
                <label className="block font-bold mb-1">License / Commercial Registry / Deed Reference</label>
                <input
                  type="text"
                  required
                  value={licenseRef}
                  onChange={(e) => setLicenseRef(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Compliance Notes for Operations</label>
                <textarea
                  rows={3}
                  value={verificationNote}
                  onChange={(e) => setVerificationNote(e.target.value)}
                  placeholder="Describe any newly mandated units, renewed brokerage license, or developer authorization..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-daryx-teal-gradient text-white font-bold shadow-sm cursor-pointer"
              >
                Submit to DARYX Operations Queue
              </button>
            </form>
          </div>
        )}

        {/* ==================== SUBSCRIPTION / BILLING TAB (SIMULATED PAYMENT GATEWAY) ==================== */}
        {(activeTab.includes("Billing") || activeTab.includes("Subscription")) && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {PLANS.map((plan) => {
                const isCurrent = activePlanId === plan.id;
                return (
                  <div
                    key={plan.id}
                    className={`p-6 rounded-2xl border flex flex-col justify-between space-y-4 ${
                      isCurrent
                        ? "border-[#054C4B] bg-white ring-2 ring-[#054C4B]/20 shadow-md"
                        : "border-[#DDD9CF] bg-white"
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-base text-[#0C1014]">{plan.name}</span>
                        {isCurrent && (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#247A55] text-white text-[10px] font-bold">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <div className="text-2xl font-extrabold text-[#054C4B] tabular-nums">
                        {plan.monthlyEgp.toLocaleString()} EGP
                        <span className="text-xs font-semibold text-[#626A68]"> /mo</span>
                      </div>
                      <p className="text-[#626A68]">{plan.desc}</p>
                      <ul className="space-y-1.5 pt-2">
                        {plan.features.map((f) => (
                          <li key={f} className="flex items-center gap-1.5 font-semibold text-[#0C1014]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#054C4B]" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCheckoutPlan(plan)}
                      className={`w-full py-2.5 rounded-xl font-bold cursor-pointer ${
                        isCurrent
                          ? "bg-[#F1EEE6] text-[#0C1014] hover:bg-[#DDD9CF]"
                          : "bg-daryx-teal-gradient text-white shadow-sm"
                      }`}
                    >
                      {isCurrent ? "Renew / Change Billing Cycle" : "Upgrade & Checkout"}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Invoices & Receipts Table */}
            <div className="bg-white rounded-2xl border border-[#DDD9CF] overflow-hidden">
              <div className="px-5 py-4 border-b border-[#DDD9CF] font-extrabold text-sm flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#054C4B]" />
                <span>Billing History & Payment Receipts</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead className="bg-[#F1EEE6] uppercase text-[#626A68]">
                    <tr>
                      <th className="p-3 text-start">Transaction ID</th>
                      <th className="p-3 text-start">Plan</th>
                      <th className="p-3 text-start">Method</th>
                      <th className="p-3 text-start">Amount</th>
                      <th className="p-3 text-start">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDD9CF]">
                    {invoices.map((inv) => (
                      <tr key={inv.txId}>
                        <td className="p-3 font-mono font-bold text-[#054C4B]">{inv.txId}</td>
                        <td className="p-3 font-bold">{inv.planName} ({inv.cycle})</td>
                        <td className="p-3">{inv.method}</td>
                        <td className="p-3 font-bold tabular-nums">{inv.amountEgp.toLocaleString()} EGP</td>
                        <td className="p-3 text-[#626A68]">{inv.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ==================== FULL EDITABLE PROFILE TAB (DISTINCT FROM SETTINGS) ==================== */}
        {activeTab.includes("Profile") && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-2xl border border-[#DDD9CF] p-6 sm:p-8 space-y-6 shadow-xs max-w-3xl text-xs"
          >
            <div className="flex flex-wrap items-center gap-5 pb-5 border-b border-[#DDD9CF]">
              <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F1EEE6] border border-[#DDD9CF] flex items-center justify-center shrink-0">
                {editAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={editAvatar} alt={editFullName} className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-[#054C4B]" />
                )}
              </div>
              <div className="space-y-2">
                <div className="font-extrabold text-base text-[#0C1014]">Public Supplier Profile</div>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-daryx-teal-gradient text-white font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAvatar ? "Uploading..." : "Upload Profile Photo"}</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold mb-1">Full Name (English) *</label>
                <input
                  type="text"
                  required
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Full Name (Arabic)</label>
                <input
                  type="text"
                  value={editFullNameAr}
                  onChange={(e) => setEditFullNameAr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Organization / Agency Name (EN)</label>
                <input
                  type="text"
                  value={editAgency}
                  onChange={(e) => setEditAgency(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Organization / Agency Name (AR)</label>
                <input
                  type="text"
                  value={editAgencyAr}
                  onChange={(e) => setEditAgencyAr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">WhatsApp Number</label>
                <input
                  type="tel"
                  value={editWhatsapp}
                  onChange={(e) => setEditWhatsapp(e.target.value)}
                  placeholder="20100..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Years of Experience</label>
                <input
                  type="number"
                  value={editYearsExp}
                  onChange={(e) => setEditYearsExp(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Avatar Image URL</label>
                <input
                  type="url"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1">Professional Bio & Specialties</label>
              <textarea
                rows={3}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Tell buyers and developers about your market expertise..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-daryx-teal-gradient text-white font-bold shadow-md cursor-pointer"
            >
              Save Public Profile
            </button>
          </form>
        )}

        {/* ==================== DEDICATED WORKSPACE SETTINGS TAB (DISTINCT FROM PROFILE) ==================== */}
        {activeTab === "Settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
            <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-5">
              <div className="font-extrabold text-base text-[#0C1014] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#054C4B]" />
                <span>Workspace Preferences & Notifications</span>
              </div>

              <div className="space-y-3">
                {[
                  { label: "Instant Email alerts for new leads", val: notifyEmail, set: setNotifyEmail },
                  { label: "WhatsApp lead routing notifications", val: notifyWhatsapp, set: setNotifyWhatsapp },
                  { label: "Viewing reminder push notifications", val: notifyPush, set: setNotifyPush },
                ].map((item) => (
                  <label
                    key={item.label}
                    className="p-3.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] flex items-center justify-between cursor-pointer"
                  >
                    <span className="font-semibold text-[#0C1014]">{item.label}</span>
                    <input
                      type="checkbox"
                      checked={item.val}
                      onChange={(e) => item.set(e.target.checked)}
                      className="w-4 h-4 accent-[#054C4B]"
                    />
                  </label>
                ))}
              </div>

              <div>
                <label className="block font-bold mb-1">Default Workspace Currency</label>
                <select
                  value={defaultCurrency}
                  onChange={(e) => setDefaultCurrency(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] font-semibold"
                >
                  <option value="EGP">EGP — Egyptian Pound</option>
                  <option value="USD">USD — US Dollar</option>
                  <option value="AED">AED — UAE Dirham</option>
                  <option value="SAR">SAR — Saudi Riyal</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">Instant Auto-Reply Template for New Inquiries</label>
                <textarea
                  rows={2}
                  value={autoReplyText}
                  onChange={(e) => setAutoReplyText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>

              <button
                type="button"
                onClick={() => notify("Workspace preferences saved.")}
                className="px-5 py-2.5 rounded-xl bg-daryx-teal-gradient text-white font-bold shadow-sm cursor-pointer"
              >
                Save Preferences
              </button>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <form
                onSubmit={handleUpdatePassword}
                className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-3"
              >
                <div className="font-extrabold text-sm text-[#0C1014] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#054C4B]" />
                  <span>Account Security — Update Password</span>
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (min 6 chars)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#0C1014] text-white font-bold cursor-pointer"
                >
                  Update Password
                </button>
              </form>

              <div className="bg-white rounded-2xl border border-[#DDD9CF] p-6 space-y-3">
                <div className="font-extrabold text-sm text-[#0C1014]">Export Workspace Data</div>
                <p className="text-[#626A68]">
                  Download your entire CRM lead pipeline as a clean CSV spreadsheet.
                </p>
                <button
                  type="button"
                  onClick={handleExportLeadsCsv}
                  className="w-full py-2.5 rounded-xl bg-[#F1EEE6] hover:bg-[#DDD9CF] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#054C4B]" />
                  <span>Export Leads CSV ({leads.length})</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
