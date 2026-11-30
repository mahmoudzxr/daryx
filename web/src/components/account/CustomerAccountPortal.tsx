"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  CheckCircle2,
  Heart,
  KeyRound,
  LogOut,
  MessageSquare,
  Plus,
  Send,
  Shield,
  Trash2,
  User,
} from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/lib/supabase/client";
import type { Locale } from "@/lib/types/database";

interface CustomerProfile {
  id: string;
  user_id?: string;
  full_name: string;
  email: string;
  phone: string | null;
  account_type: string;
}

interface AppointmentRow {
  id: string;
  scheduled_at: string;
  status: string;
  location_note: string | null;
  notes: string | null;
}

interface SavedSearchRow {
  id: string;
  name: string;
  mode: string;
  city: string | null;
  alert_frequency: string;
}

interface MessageRow {
  id: string;
  sender_name: string | null;
  sender_role: string | null;
  body: string;
  created_at: string;
}

interface FavoriteProp {
  id: string;
  property_id: string;
  property?: {
    slug: string;
    title_en: string;
    title_ar: string;
    city: string;
    price_egp: number;
  } | null;
}

/**
 * Section 15.1 (A) & 15.7 — Customer Account Portal (100% Live Supabase CRUD)
 * - Strictly ZERO dashboard or Pro workspace link inside the customer account menu!
 */
export function CustomerAccountPortal({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("buyer@daryx.eg");
  const [password, setPassword] = useState("Daryx@2026");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<CustomerProfile | null>(null);
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "profile" | "saved" | "viewings" | "messages" | "security"
  >("profile");

  const [appointments, setAppointments] = useState<AppointmentRow[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearchRow[]>([]);
  const [favorites, setFavorites] = useState<FavoriteProp[]>([]);
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Editable Profile fields
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Create Saved Search fields
  const [searchName, setSearchName] = useState("");
  const [searchCity, setSearchCity] = useState("New Cairo");
  const [searchMode, setSearchMode] = useState<"buy" | "rent">("buy");
  const [searchFreq, setSearchFreq] = useState<"instant" | "daily" | "weekly">("daily");

  // Message composer
  const [newMessage, setNewMessage] = useState("");

  // Password update
  const [newPassword, setNewPassword] = useState("");

  const showToast = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3000);
  };

  const loadCustomerSession = async () => {
    setLoading(true);
    const { data: userRes } = await supabase.auth.getUser();
    const user = userRes.user;
    if (!user) {
      setProfile(null);
      setAuthUserId(null);
      setLoading(false);
      return;
    }

    setAuthUserId(user.id);

    const { data: prof } = await supabase
      .from("profiles")
      .select("id, user_id, full_name, email, phone, account_type")
      .eq("user_id", user.id)
      .single();

    const resolvedProf: CustomerProfile = prof
      ? (prof as CustomerProfile)
      : {
          id: user.id,
          user_id: user.id,
          full_name:
            (user.user_metadata?.full_name as string) ||
            user.email?.split("@")[0] ||
            "Customer",
          email: user.email || "",
          phone: null,
          account_type: "customer",
        };

    setProfile(resolvedProf);
    setEditName(resolvedProf.full_name || "");
    setEditPhone(resolvedProf.phone || "");

    const [{ data: appts }, { data: searches }, { data: favs }, { data: msgs }] =
      await Promise.all([
        supabase
          .from("appointments")
          .select("*")
          .or(`customer_email.eq.${user.email},customer_id.eq.${user.id}`)
          .order("scheduled_at", { ascending: true }),
        supabase
          .from("saved_searches")
          .select("*")
          .eq("user_email", user.email || "")
          .order("created_at", { ascending: false }),
        supabase
          .from("favorites")
          .select("id, property_id, property:properties(slug, title_en, title_ar, city, price_egp)")
          .eq("user_id", user.id),
        supabase
          .from("messages")
          .select("id, sender_name, sender_role, body, created_at")
          .order("created_at", { ascending: false })
          .limit(20),
      ]);

    setAppointments((appts || []) as AppointmentRow[]);
    setSavedSearches((searches || []) as SavedSearchRow[]);
    setFavorites((favs || []) as unknown as FavoriteProp[]);
    setMessages((msgs || []) as MessageRow[]);
    setLoading(false);
  };

  useEffect(() => {
    loadCustomerSession();
  }, []);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setLoading(true);

    if (authMode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setAuthError(error.message);
        setLoading(false);
        return;
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName || email.split("@")[0],
            role: "buyer",
            phone,
          },
        },
      });
      if (error) {
        setAuthError(error.message);
        setLoading(false);
        return;
      }
    }

    await loadCustomerSession();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authUserId) return;
    setSavingProfile(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: editName.trim(), phone: editPhone.trim() || null })
      .eq("user_id", authUserId);
    setSavingProfile(false);
    if (!error) {
      setProfile((prev) =>
        prev ? { ...prev, full_name: editName.trim(), phone: editPhone.trim() } : prev
      );
      showToast(isAr ? "تم تحديث ملفك الشخصي بنجاح" : "Profile updated in Supabase");
    }
  };

  const handleAddSavedSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !searchName.trim()) return;
    const { data, error } = await supabase
      .from("saved_searches")
      .insert({
        user_id: authUserId,
        user_email: profile.email,
        name: searchName.trim(),
        mode: searchMode,
        city: searchCity,
        alert_frequency: searchFreq,
      })
      .select("*")
      .single();
    if (!error && data) {
      setSavedSearches((prev) => [data as SavedSearchRow, ...prev]);
      setSearchName("");
      showToast(isAr ? "تم حفظ البحث وتفعيل التنبيه" : "Saved search alert created");
    }
  };

  const handleDeleteSavedSearch = async (id: string) => {
    await supabase.from("saved_searches").delete().eq("id", id);
    setSavedSearches((prev) => prev.filter((s) => s.id !== id));
    showToast(isAr ? "تم حذف البحث المحفوظ" : "Saved search removed");
  };

  const handleRemoveFavorite = async (id: string) => {
    await supabase.from("favorites").delete().eq("id", id);
    setFavorites((prev) => prev.filter((f) => f.id !== id));
    showToast(isAr ? "تمت الإزالة من المحفوظات" : "Removed from saved homes");
  };

  const handleUpdateAppointment = async (
    id: string,
    status: "cancelled" | "rescheduled"
  ) => {
    const patch: Record<string, string> = { status };
    if (status === "rescheduled") {
      patch.scheduled_at = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
    }
    await supabase.from("appointments").update(patch).eq("id", id);
    setAppointments((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status, scheduled_at: patch.scheduled_at ?? a.scheduled_at }
          : a
      )
    );
    showToast(
      status === "cancelled"
        ? isAr
          ? "تم إلغاء موعد المعاينة"
          : "Viewing cancelled"
        : isAr
        ? "تم تأجيل الموعد ليومين"
        : "Viewing rescheduled (+48h)"
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !profile) return;
    const { data, error } = await supabase
      .from("messages")
      .insert({
        sender_name: profile.full_name,
        sender_role: "buyer",
        body: newMessage.trim(),
      })
      .select("id, sender_name, sender_role, body, created_at")
      .single();
    if (!error && data) {
      setMessages((prev) => [data as MessageRow, ...prev]);
      setNewMessage("");
      showToast(isAr ? "تم إرسال رسالتك إلى المستشار" : "Message sent to advisor");
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) return;
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      showToast(error.message);
    } else {
      setNewPassword("");
      showToast(isAr ? "تم تحديث كلمة المرور بنجاح" : "Password updated securely");
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setProfile(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EC] text-[#0C1014]">
      <Navbar locale={locale} />

      {notice && (
        <div className="fixed bottom-6 end-6 z-50 px-4 py-3 rounded-xl bg-daryx-hero text-white text-xs font-bold shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300" />
          <span>{notice}</span>
        </div>
      )}

      <main className="max-w-[1160px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1">
        {loading ? (
          <div className="py-20 text-center text-sm font-semibold text-[#626A68]">
            {isAr ? "جاري تحميل حسابك..." : "Loading your DARYX account..."}
          </div>
        ) : !profile ? (
          <div className="max-w-md mx-auto bg-white rounded-3xl border border-[#DDD9CF] p-8 space-y-6 shadow-xl">
            <div className="space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#054C4B]">
                {isAr ? "حساب العملاء (المشترين والمستأجرين)" : "DARYX CUSTOMER ACCOUNT"}
              </p>
              <h1 className="text-2xl font-extrabold text-[#0C1014]">
                {authMode === "signin"
                  ? isAr
                    ? "تسجيل الدخول إلى حسابك"
                    : "Sign in to DARYX"
                  : isAr
                  ? "إنشاء حساب عميل جديد"
                  : "Create a Customer Account"}
              </h1>
              <p className="text-xs text-[#626A68]">
                {isAr
                  ? "نفس الحساب يعمل على الموقع وتطبيق الموبايل لحفظ الوحدات وطلبات المعاينة."
                  : "One customer account across DARYX Web & Mobile for favorites, saved searches, viewings, and inbox."}
              </p>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F1EEE6] border border-[#DDD9CF]">
              <button
                type="button"
                onClick={() => setAuthMode("signin")}
                className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  authMode === "signin"
                    ? "bg-daryx-teal-gradient text-white shadow-sm"
                    : "text-[#626A68]"
                }`}
              >
                {isAr ? "تسجيل الدخول" : "Sign In"}
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("signup")}
                className={`py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  authMode === "signup"
                    ? "bg-daryx-teal-gradient text-white shadow-sm"
                    : "text-[#626A68]"
                }`}
              >
                {isAr ? "حساب جديد" : "Create Account"}
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4 text-sm">
              {authMode === "signup" && (
                <>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {isAr ? "الاسم الكامل" : "Full Name"}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      {isAr ? "رقم الهاتف" : "Phone Number"}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+20 100 ..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold mb-1">
                  {isAr ? "البريد الإلكتروني" : "Email Address"}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">
                  {isAr ? "كلمة المرور" : "Password"}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-[#B43A36]/10 border border-[#B43A36]/30 text-xs font-semibold text-[#B43A36]">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-daryx-teal-gradient text-white font-bold shadow-md cursor-pointer"
              >
                {authMode === "signin"
                  ? isAr
                    ? "دخول"
                    : "Sign In"
                  : isAr
                  ? "إنشاء الحساب"
                  : "Create Customer Account"}
              </button>
            </form>

            <div className="pt-4 border-t border-[#DDD9CF] text-xs text-[#626A68] space-y-1.5">
              <div className="font-bold text-[#0C1014]">
                {isAr ? "حساب عميل تجريبي جاهز:" : "Demo Customer Credentials:"}
              </div>
              <div>
                Email: <code>buyer@daryx.eg</code> · Password:{" "}
                <code>Daryx@2026</code>
              </div>
              <p className="pt-1">
                {isAr
                  ? "هل تريد عرض عقارك كمالك أو وسيط أو مطور؟ "
                  : "Want to list properties as an owner, broker, or developer? "}
                <Link
                  href={`/${locale}/apply-to-supply`}
                  className="text-[#054C4B] font-bold underline"
                >
                  {isAr ? "قدّم طلب اعتماد مورد" : "Submit a supplier application"}
                </Link>
                .
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            <aside className="md:col-span-4 bg-white rounded-3xl border border-[#DDD9CF] p-6 space-y-5 self-start shadow-sm">
              <div className="pb-4 border-b border-[#DDD9CF]">
                <div className="text-lg font-extrabold text-[#0C1014]">
                  {profile.full_name}
                </div>
                <div className="text-xs text-[#626A68]">{profile.email}</div>
                <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-daryx-teal-gradient text-white text-[11px] font-bold">
                  {isAr ? "حساب عميل DARYX" : "DARYX Customer Account"}
                </span>
              </div>

              <nav className="space-y-1.5 text-sm font-semibold">
                {(
                  [
                    { id: "profile", icon: User, en: "My Profile", ar: "ملفي الشخصي" },
                    { id: "saved", icon: Heart, en: `Saved (${favorites.length + savedSearches.length})`, ar: `المحفوظات (${favorites.length + savedSearches.length})` },
                    { id: "viewings", icon: Calendar, en: `My Viewings (${appointments.length})`, ar: `معايناتي (${appointments.length})` },
                    { id: "messages", icon: MessageSquare, en: `My Messages (${messages.length})`, ar: `رسائلي (${messages.length})` },
                    { id: "security", icon: Shield, en: "Privacy & Security", ar: "الخصوصية والأمان" },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full px-3.5 py-2.5 rounded-xl flex items-center gap-2.5 cursor-pointer transition-all ${
                        activeTab === item.id
                          ? "bg-daryx-teal-gradient text-white font-bold shadow-sm"
                          : "text-[#0C1014] hover:bg-[#F7F4EC]"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{isAr ? item.ar : item.en}</span>
                    </button>
                  );
                })}
              </nav>

              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2.5 rounded-xl border border-[#DDD9CF] text-xs font-bold text-[#B43A36] hover:bg-[#B43A36]/5 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isAr ? "تسجيل الخروج" : "Sign Out"}</span>
              </button>
            </aside>

            <section className="md:col-span-8 bg-white rounded-3xl border border-[#DDD9CF] p-6 sm:p-8 space-y-6 shadow-sm">
              {activeTab === "profile" && (
                <form onSubmit={handleSaveProfile} className="space-y-5">
                  <h2 className="text-xl font-extrabold text-[#0C1014]">
                    {isAr ? "بيانات الحساب الشخصي" : "Customer Profile"}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <label className="block text-xs font-bold text-[#626A68] mb-1">
                        {isAr ? "الاسم الكامل" : "Full Name"}
                      </label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#626A68] mb-1">
                        {isAr ? "رقم الهاتف" : "Phone"}
                      </label>
                      <input
                        type="tel"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        placeholder="+20 100 ..."
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] font-semibold"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2.5 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                  >
                    {savingProfile
                      ? isAr
                        ? "جاري الحفظ..."
                        : "Saving..."
                      : isAr
                      ? "حفظ التعديلات"
                      : "Save Profile Changes"}
                  </button>

                  <div className="p-4 rounded-2xl bg-[#F1EEE6] border border-[#DDD9CF] text-xs text-[#626A68] flex flex-wrap items-center justify-between gap-4">
                    <span>
                      {isAr
                        ? "حساب العميل مخصص للبحث والمعاينات فقط. لإدراج عقاراتك، قدّم طلب اعتماد مورد."
                        : "Customer accounts are for property discovery and enquiries only. To list inventory, submit a supplier application."}
                    </span>
                    <Link
                      href={`/${locale}/apply-to-supply`}
                      className="px-4 py-2 rounded-xl bg-daryx-teal-gradient text-white font-bold shrink-0"
                    >
                      {isAr ? "تقدم كمورد" : "Apply to Supply"}
                    </Link>
                  </div>
                </form>
              )}

              {activeTab === "saved" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#0C1014] flex items-center gap-2 mb-3">
                      <Heart className="w-5 h-5 text-[#054C4B]" />
                      <span>{isAr ? "العقارات المحفوظة" : "Saved Homes"}</span>
                    </h2>
                    {favorites.length === 0 ? (
                      <p className="text-xs text-[#626A68]">
                        {isAr
                          ? "لم تحفظ أي عقارات بعد. اضغط على القلب في أي وحدة لحفظها هنا."
                          : "No saved homes yet. Tap the heart icon on any listing to sync it here."}
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {favorites.map((fav) => (
                          <div
                            key={fav.id}
                            className="p-4 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] flex items-center justify-between gap-3 text-xs"
                          >
                            <div>
                              <Link
                                href={`/${locale}/properties/${fav.property?.slug || ""}`}
                                className="font-bold text-sm text-[#0C1014] hover:text-[#054C4B]"
                              >
                                {isAr
                                  ? fav.property?.title_ar || fav.property_id
                                  : fav.property?.title_en || fav.property_id}
                              </Link>
                              <div className="text-[#626A68]">
                                {fav.property?.city} ·{" "}
                                {fav.property?.price_egp?.toLocaleString()} EGP
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFavorite(fav.id)}
                              className="p-2 rounded-lg text-[#B43A36] hover:bg-[#B43A36]/10 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-5 border-t border-[#DDD9CF] space-y-4">
                    <h3 className="text-lg font-extrabold text-[#0C1014] flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#054C4B]" />
                      <span>
                        {isAr ? "عمليات البحث المحفوظة والتنبيهات" : "Saved Search Alerts"}
                      </span>
                    </h3>

                    <form
                      onSubmit={handleAddSavedSearch}
                      className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-4 rounded-2xl bg-[#F1EEE6] border border-[#DDD9CF]"
                    >
                      <input
                        type="text"
                        required
                        value={searchName}
                        onChange={(e) => setSearchName(e.target.value)}
                        placeholder={isAr ? "اسم التنبيه (مثال: فيلات زايد)" : "Alert name (e.g. Zayed Villas)"}
                        className="px-3 py-2 rounded-xl bg-white border border-[#DDD9CF] text-xs"
                      />
                      <select
                        value={searchCity}
                        onChange={(e) => setSearchCity(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-white border border-[#DDD9CF] text-xs font-semibold"
                      >
                        <option value="New Cairo">New Cairo</option>
                        <option value="Sheikh Zayed">Sheikh Zayed</option>
                        <option value="North Coast">North Coast</option>
                        <option value="New Administrative Capital">New Capital</option>
                      </select>
                      <select
                        value={searchFreq}
                        onChange={(e) =>
                          setSearchFreq(e.target.value as "instant" | "daily" | "weekly")
                        }
                        className="px-3 py-2 rounded-xl bg-white border border-[#DDD9CF] text-xs font-semibold"
                      >
                        <option value="instant">Instant</option>
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                      </select>
                      <button
                        type="submit"
                        className="px-3 py-2 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>{isAr ? "إضافة تنبيه" : "Create Alert"}</span>
                      </button>
                    </form>

                    <div className="space-y-2.5">
                      {savedSearches.map((s) => (
                        <div
                          key={s.id}
                          className="p-4 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] flex items-center justify-between gap-2 text-xs"
                        >
                          <div>
                            <div className="font-bold text-sm text-[#0C1014]">
                              {s.name}
                            </div>
                            <div className="text-[#626A68]">
                              {s.mode.toUpperCase()} · {s.city || "All Egypt"} · Alert:{" "}
                              {s.alert_frequency}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/${locale}/buy?q=${encodeURIComponent(s.city || "")}`}
                              className="px-3 py-1.5 rounded-lg bg-daryx-teal-gradient text-white font-bold"
                            >
                              {isAr ? "عرض النتائج" : "Matches"}
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDeleteSavedSearch(s.id)}
                              className="p-1.5 rounded-lg text-[#B43A36] hover:bg-[#B43A36]/10 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "viewings" && (
                <div className="space-y-4">
                  <h2 className="text-xl font-extrabold text-[#0C1014]">
                    {isAr ? "مواعيد المعاينة والنشاط" : "My Viewings & Activity"}
                  </h2>
                  {appointments.length === 0 ? (
                    <p className="text-sm text-[#626A68]">
                      {isAr
                        ? "لا توجد مواعيد معاينة مجدولة حالياً."
                        : "No viewing appointments scheduled yet."}
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {appointments.map((a) => (
                        <div
                          key={a.id}
                          className="p-4 rounded-2xl bg-[#F7F4EC] border border-[#DDD9CF] flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <div className="font-bold text-sm text-[#0C1014]">
                              {a.location_note || a.notes || "Property Viewing"}
                            </div>
                            <div className="text-[#626A68] tabular-nums">
                              {new Date(a.scheduled_at).toLocaleString()}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-full bg-[#0C1014] text-white font-bold uppercase text-[10px]">
                              {a.status}
                            </span>
                            {a.status !== "cancelled" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateAppointment(a.id, "rescheduled")
                                  }
                                  className="px-2.5 py-1 rounded-lg bg-white border border-[#DDD9CF] hover:border-[#054C4B] font-bold cursor-pointer"
                                >
                                  {isAr ? "تأجيل" : "Reschedule"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateAppointment(a.id, "cancelled")
                                  }
                                  className="px-2.5 py-1 rounded-lg text-[#B43A36] bg-[#B43A36]/10 font-bold cursor-pointer"
                                >
                                  {isAr ? "إلغاء" : "Cancel"}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "messages" && (
                <div className="space-y-4">
                  <h2 className="text-xl font-extrabold text-[#0C1014]">
                    {isAr ? "المحادثات مع المستشارين" : "Direct Messages"}
                  </h2>
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder={
                        isAr
                          ? "اكتب رسالتك للمستشار العقاري..."
                          : "Write a message to your DARYX advisor..."
                      }
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isAr ? "إرسال" : "Send"}</span>
                    </button>
                  </form>
                  <div className="space-y-2.5 max-h-80 overflow-y-auto">
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className="p-3.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#054C4B]">
                            {m.sender_name || "DARYX Advisor"} ({m.sender_role || "advisor"})
                          </span>
                          <span className="text-[10px] text-[#626A68]">
                            {new Date(m.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-[#0C1014]">{m.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "security" && (
                <form onSubmit={handleUpdatePassword} className="space-y-4">
                  <h2 className="text-xl font-extrabold text-[#0C1014] flex items-center gap-2">
                    <KeyRound className="w-5 h-5 text-[#054C4B]" />
                    <span>{isAr ? "الخصوصية والأمان" : "Privacy & Security"}</span>
                  </h2>
                  <p className="text-xs text-[#626A68]">
                    {isAr
                      ? "تغيير كلمة المرور ينطبق فوراً على حسابك في الموقع وتطبيق أندرويد."
                      : "Updating your password applies immediately across DARYX Web and Mobile."}
                  </p>
                  <div className="max-w-sm space-y-3">
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={isAr ? "كلمة المرور الجديدة (6 أحرف على الأقل)" : "New password (min 6 chars)"}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] text-xs"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-daryx-teal-gradient text-white text-xs font-bold cursor-pointer"
                    >
                      {isAr ? "تحديث كلمة المرور" : "Update Password"}
                    </button>
                  </div>
                </form>
              )}
            </section>
          </div>
        )}
      </main>

      <Footer locale={locale} />
    </div>
  );
}
