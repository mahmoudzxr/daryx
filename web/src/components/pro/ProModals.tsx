"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  ImagePlus,
  Loader2,
  ShieldCheck,
  Smartphone,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";
import type {
  LeadWithRelations,
  PropertyMedia,
  PropertyType,
  PropertyWithRelations,
} from "@/lib/types/database";

/* ============================================================================
   1. LISTING CREATE & FULL EDIT MODAL (WITH MULTI-PHOTO UPLOAD & MANAGER)
   ============================================================================ */
interface ListingEditorModalProps {
  listing: PropertyWithRelations | null; // null = Create new
  brokerId: string;
  supplierRole: string;
  onClose: () => void;
  onSaved: (saved: PropertyWithRelations, isNew: boolean) => void;
  onDeleted?: (id: string) => void;
}

export function ListingEditorModal({
  listing,
  brokerId,
  supplierRole,
  onClose,
  onSaved,
  onDeleted,
}: ListingEditorModalProps) {
  const isEdit = Boolean(listing);

  const [titleEn, setTitleEn] = useState(listing?.title_en || "");
  const [titleAr, setTitleAr] = useState(listing?.title_ar || "");
  const [descEn, setDescEn] = useState(listing?.description_en || "");
  const [descAr, setDescAr] = useState(listing?.description_ar || "");
  const [city, setCity] = useState(listing?.city || "New Cairo");
  const [listingType, setListingType] = useState<"sale" | "rent">(
    listing?.listing_type || "sale"
  );
  const [propertyType, setPropertyType] = useState<PropertyType>(
    listing?.property_type || "villa"
  );
  const [status, setStatus] = useState<PropertyWithRelations["status"]>(
    listing?.status || "published"
  );
  const [deliveryStatus, setDeliveryStatus] = useState<
    "ready" | "under_construction" | "off_plan"
  >(listing?.delivery_status || "ready");
  const [priceEgp, setPriceEgp] = useState(String(listing?.price_egp || 16500000));
  const [areaSqm, setAreaSqm] = useState(String(listing?.area_sqm || 260));
  const [bedrooms, setBedrooms] = useState(String(listing?.bedrooms || 4));
  const [bathrooms, setBathrooms] = useState(String(listing?.bathrooms || 3));
  const [downPayment, setDownPayment] = useState(
    String(listing?.down_payment_egp || "")
  );
  const [installmentYears, setInstallmentYears] = useState(
    String(listing?.installment_years || 8)
  );

  // Multi-photo state
  const [photos, setPhotos] = useState<
    Array<{ id?: string; public_url: string; storage_path?: string; is_cover: boolean }>
  >(
    listing?.media && listing.media.length > 0
      ? listing.media.map((m) => ({
          id: m.id,
          public_url: m.public_url,
          storage_path: m.storage_path,
          is_cover: Boolean(m.is_cover),
        }))
      : []
  );
  const [photoUrlInput, setPhotoUrlInput] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploadingPhoto(true);
    setErrorMsg(null);

    try {
      const uploaded: Array<{ public_url: string; storage_path: string; is_cover: boolean }> = [];
      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop() || "jpg";
        const filePath = `listings/${brokerId}/${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from("property-media")
          .upload(filePath, file, { upsert: true });

        if (uploadErr) {
          throw new Error(uploadErr.message);
        }

        const { data: pub } = supabase.storage
          .from("property-media")
          .getPublicUrl(filePath);

        uploaded.push({
          public_url: pub.publicUrl,
          storage_path: filePath,
          is_cover: photos.length === 0 && uploaded.length === 0,
        });
      }

      setPhotos((prev) => [...prev, ...uploaded]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to upload photo"
      );
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const handleAddPhotoUrl = () => {
    const trimmed = photoUrlInput.trim();
    if (!trimmed) return;
    setPhotos((prev) => [
      ...prev,
      { public_url: trimmed, storage_path: trimmed, is_cover: prev.length === 0 },
    ]);
    setPhotoUrlInput("");
  };

  const handleSetPrimaryPhoto = (idx: number) => {
    setPhotos((prev) =>
      prev.map((p, i) => ({ ...p, is_cover: i === idx }))
    );
  };

  const handleRemovePhoto = async (idx: number) => {
    const target = photos[idx];
    if (target.id && listing) {
      await supabase.from("property_media").delete().eq("id", target.id);
    }
    setPhotos((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length > 0 && !next.some((p) => p.is_cover)) {
        next[0] = { ...next[0], is_cover: true };
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titleEn.trim()) return;
    setSaving(true);
    setErrorMsg(null);

    const cityArMap: Record<string, string> = {
      "New Cairo": "القاهرة الجديدة",
      "Sheikh Zayed": "الشيخ زايد",
      "North Coast": "الساحل الشمالي",
      "New Administrative Capital": "العاصمة الإدارية الجديدة",
      Zamalek: "الزمالك",
      Maadi: "المعادي",
    };

    const sourceMap: Record<string, string> = {
      owner_landlord: "owner_listed",
      authorized_representative: "owner_listed",
      broker_agent: "broker_listed",
      agency_admin: "agency_listed",
      developer: "developer_listed",
      property_manager: "agency_listed",
    };

    try {
      let propertyId = listing?.id || "";
      let savedRow: Record<string, unknown> | null = null;

      if (isEdit && listing) {
        const { data, error } = await supabase
          .from("properties")
          .update({
            title_en: titleEn.trim(),
            title_ar: titleAr.trim() || titleEn.trim(),
            description_en: descEn.trim(),
            description_ar: descAr.trim() || descEn.trim(),
            city,
            city_ar: cityArMap[city] || city,
            listing_type: listingType,
            property_type: propertyType,
            status,
            delivery_status: deliveryStatus,
            price_egp: Number(priceEgp) || 0,
            area_sqm: Number(areaSqm) || 100,
            bedrooms: Number(bedrooms) || 1,
            bathrooms: Number(bathrooms) || 1,
            down_payment_egp: downPayment ? Number(downPayment) : null,
            installment_years: installmentYears ? Number(installmentYears) : null,
          })
          .eq("id", listing.id)
          .select("*")
          .single();

        if (error) throw new Error(error.message);
        savedRow = data;
      } else {
        const slug = `${titleEn
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

        const { data, error } = await supabase
          .from("properties")
          .insert({
            slug,
            title_en: titleEn.trim(),
            title_ar: titleAr.trim() || titleEn.trim(),
            description_en:
              descEn.trim() ||
              `Architectural ${propertyType} in ${city} listed via DARYX Pro.`,
            description_ar:
              descAr.trim() ||
              `وحدة معمارية في ${cityArMap[city] || city} مدرجة عبر داريكس برو.`,
            city,
            city_ar: cityArMap[city] || city,
            governorate: city === "North Coast" ? "Matrouh" : "Cairo",
            governorate_ar: city === "North Coast" ? "مطروح" : "القاهرة",
            listing_type: listingType,
            property_type: propertyType,
            status,
            delivery_status: deliveryStatus,
            price_egp: Number(priceEgp) || 12000000,
            area_sqm: Number(areaSqm) || 200,
            bedrooms: Number(bedrooms) || 3,
            bathrooms: Number(bathrooms) || 2,
            down_payment_egp: downPayment ? Number(downPayment) : null,
            installment_years: installmentYears ? Number(installmentYears) : 8,
            listing_source: sourceMap[supplierRole] || "broker_listed",
            verification_level: "availability_recently_confirmed",
            lat: 30.015,
            lng: 31.49,
            broker_id: brokerId,
          })
          .select("*")
          .single();

        if (error) throw new Error(error.message);
        propertyId = data.id;
        savedRow = data;
      }

      // Sync photos to public.property_media
      const finalPhotos =
        photos.length > 0
          ? photos
          : [
              {
                public_url:
                  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
                storage_path: "external/default-cover.jpg",
                is_cover: true,
              },
            ];

      await supabase.from("property_media").delete().eq("property_id", propertyId);
      const { data: insertedMedia } = await supabase
        .from("property_media")
        .insert(
          finalPhotos.map((p, idx) => ({
            property_id: propertyId,
            storage_path: p.storage_path || p.public_url,
            public_url: p.public_url,
            is_cover: p.is_cover || idx === 0,
            sort_order: idx,
          }))
        )
        .select("*");

      const merged: PropertyWithRelations = {
        ...(listing || ({} as PropertyWithRelations)),
        ...(savedRow as unknown as PropertyWithRelations),
        media: (insertedMedia ||
          finalPhotos.map((p, i) => ({
            id: `temp-${i}`,
            property_id: propertyId,
            storage_path: p.storage_path || p.public_url,
            public_url: p.public_url,
            alt_en: null,
            alt_ar: null,
            is_cover: p.is_cover,
            sort_order: i,
          }))) as PropertyMedia[],
      };

      onSaved(merged, !isEdit);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save listing");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!listing || !onDeleted) return;
    setSaving(true);
    await supabase.from("property_media").delete().eq("property_id", listing.id);
    const { error } = await supabase
      .from("properties")
      .delete()
      .eq("id", listing.id);
    setSaving(false);
    if (!error) {
      onDeleted(listing.id);
      onClose();
    } else {
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0C1014]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-[#DDD9CF] max-w-3xl w-full my-8 overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-daryx-dark-gradient text-white flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              {isEdit ? "EDIT LISTING & MEDIA" : "PUBLISH NEW LISTING"}
            </p>
            <h3 className="text-lg font-extrabold">
              {isEdit ? listing?.title_en : "Add New Property / Unit"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs max-h-[78vh] overflow-y-auto">
          {/* PHOTO GALLERY MANAGER */}
          <div className="p-4 rounded-2xl bg-[#F7F4EC] border border-[#DDD9CF] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-extrabold text-sm text-[#0C1014] flex items-center gap-1.5">
                <ImagePlus className="w-4 h-4 text-[#054C4B]" />
                <span>Property Photos ({photos.length})</span>
              </div>
              <label className="px-3.5 py-2 rounded-xl bg-daryx-teal-gradient text-white font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-xs">
                {uploadingPhoto ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>{uploadingPhoto ? "Uploading..." : "Upload Photos"}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={photoUrlInput}
                onChange={(e) => setPhotoUrlInput(e.target.value)}
                placeholder="Or paste an image URL (https://...)"
                className="flex-1 px-3 py-2 rounded-xl bg-white border border-[#DDD9CF]"
              />
              <button
                type="button"
                onClick={handleAddPhotoUrl}
                className="px-3.5 py-2 rounded-xl bg-[#0C1014] text-white font-bold cursor-pointer"
              >
                Add URL
              </button>
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {photos.map((p, idx) => (
                  <div
                    key={`${p.public_url}-${idx}`}
                    className={`relative group rounded-xl overflow-hidden border-2 aspect-[4/3] bg-[#F1EEE6] ${
                      p.is_cover ? "border-[#054C4B]" : "border-[#DDD9CF]"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.public_url}
                      alt={`Listing photo ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-gradient-to-t from-black/80 to-transparent flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => handleSetPrimaryPhoto(idx)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                          p.is_cover
                            ? "bg-[#054C4B] text-white"
                            : "bg-white/90 text-[#0C1014]"
                        }`}
                      >
                        <Star className="w-2.5 h-2.5" />
                        <span>{p.is_cover ? "Cover" : "Set Cover"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        className="p-1 rounded bg-[#B43A36] text-white cursor-pointer"
                        title="Delete photo"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[11px] text-[#626A68]">
                Upload images from your device or paste URLs. The cover image appears next to your listing and on the Storefront.
              </p>
            )}
          </div>

          {/* CORE DETAILS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">English Title *</label>
              <input
                type="text"
                required
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="Travertine Courtyard Villa — New Cairo"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Arabic Title</label>
              <input
                type="text"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                placeholder="فيلا فناء الترافرتين — القاهرة الجديدة"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="New Cairo">New Cairo</option>
                <option value="Sheikh Zayed">Sheikh Zayed</option>
                <option value="North Coast">North Coast</option>
                <option value="New Administrative Capital">New Administrative Capital</option>
                <option value="Zamalek">Zamalek</option>
                <option value="Maadi">Maadi</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Purpose</label>
              <select
                value={listingType}
                onChange={(e) => setListingType(e.target.value as "sale" | "rent")}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as PropertyType)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="villa">Villa</option>
                <option value="apartment">Apartment</option>
                <option value="penthouse">Penthouse</option>
                <option value="chalet">Chalet</option>
                <option value="twin_house">Twin House</option>
                <option value="commercial">Commercial</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Status</label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as PropertyWithRelations["status"])
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="published">Published (Live)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="sold">Sold</option>
                <option value="rented">Rented</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold mb-1">Price (EGP) *</label>
              <input
                type="number"
                required
                value={priceEgp}
                onChange={(e) => setPriceEgp(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Area (m²) *</label>
              <input
                type="number"
                required
                value={areaSqm}
                onChange={(e) => setAreaSqm(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Bedrooms</label>
              <input
                type="number"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Bathrooms</label>
              <input
                type="number"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold mb-1">Delivery Status</label>
              <select
                value={deliveryStatus}
                onChange={(e) =>
                  setDeliveryStatus(
                    e.target.value as "ready" | "under_construction" | "off_plan"
                  )
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="ready">Ready to Move</option>
                <option value="under_construction">Under Construction</option>
                <option value="off_plan">Off-Plan</option>
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Down Payment (EGP)</label>
              <input
                type="number"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
                placeholder="Optional"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Installment Years</label>
              <input
                type="number"
                value={installmentYears}
                onChange={(e) => setInstallmentYears(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">English Description</label>
              <textarea
                rows={3}
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Arabic Description</label>
              <textarea
                rows={3}
                value={descAr}
                onChange={(e) => setDescAr(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-[#B43A36]/10 text-[#B43A36] font-bold">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#DDD9CF]">
            {isEdit && onDeleted ? (
              <button
                type="button"
                disabled={saving}
                onClick={handleDelete}
                className="px-4 py-2.5 rounded-xl bg-[#B43A36]/10 hover:bg-[#B43A36] text-[#B43A36] hover:text-white font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Listing</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-[#F1EEE6] font-bold text-[#0C1014] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-daryx-teal-gradient text-white font-bold shadow-md cursor-pointer disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : isEdit
                  ? "Save Listing Changes"
                  : "Publish Live to DARYX"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
   2. LEAD / CONTACT CREATE & FULL EDIT MODAL
   ============================================================================ */
interface LeadEditorModalProps {
  lead: LeadWithRelations | null;
  brokerId: string;
  properties: PropertyWithRelations[];
  onClose: () => void;
  onSaved: (saved: LeadWithRelations, isNew: boolean) => void;
  onDeleted?: (id: string) => void;
}

export function LeadEditorModal({
  lead,
  brokerId,
  properties,
  onClose,
  onSaved,
  onDeleted,
}: LeadEditorModalProps) {
  const isEdit = Boolean(lead);
  const [name, setName] = useState(lead?.name || "");
  const [phone, setPhone] = useState(lead?.phone || "");
  const [email, setEmail] = useState(lead?.email || "");
  const [propertyId, setPropertyId] = useState(
    lead?.property_id || properties[0]?.id || ""
  );
  const [inquiryType, setInquiryType] = useState<
    "viewing" | "callback" | "whatsapp" | "mortgage"
  >(lead?.inquiry_type || "viewing");
  const [stage, setStage] = useState<LeadWithRelations["stage"]>(
    lead?.stage || "new"
  );
  const [message, setMessage] = useState(lead?.message || "");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      if (isEdit && lead) {
        const { data, error } = await supabase
          .from("leads")
          .update({
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim() || null,
            property_id: propertyId || null,
            inquiry_type: inquiryType,
            stage,
            message: message.trim() || null,
          })
          .eq("id", lead.id)
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        onSaved({ ...lead, ...(data as LeadWithRelations) }, false);
      } else {
        const { data, error } = await supabase
          .from("leads")
          .insert({
            broker_id: brokerId,
            property_id: propertyId || null,
            name: name.trim(),
            phone: phone.trim(),
            email: email.trim() || null,
            inquiry_type: inquiryType,
            stage,
            source: "crm",
            message: message.trim() || "Added via DARYX Pro CRM",
          })
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        onSaved(data as LeadWithRelations, true);
      }
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save lead");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!lead || !onDeleted) return;
    setSaving(true);
    const { error } = await supabase.from("leads").delete().eq("id", lead.id);
    setSaving(false);
    if (!error) {
      onDeleted(lead.id);
      onClose();
    } else {
      setErrorMsg(error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0C1014]/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#DDD9CF] max-w-lg w-full overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-daryx-dark-gradient text-white flex items-center justify-between">
          <h3 className="text-base font-extrabold">
            {isEdit ? `Edit Lead — ${lead?.name}` : "Add New Lead / Contact"}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Client Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Omar El-Shazly"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Phone *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+20 100 ..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@email.com"
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Pipeline Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as LeadWithRelations["stage"])}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="viewing_scheduled">Viewing Scheduled</option>
                <option value="closed">Won / Closed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Interested Property</label>
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="">General Inquiry</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title_en}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold mb-1">Inquiry Type</label>
              <select
                value={inquiryType}
                onChange={(e) =>
                  setInquiryType(
                    e.target.value as "viewing" | "callback" | "whatsapp" | "mortgage"
                  )
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="viewing">Viewing Request</option>
                <option value="callback">Callback</option>
                <option value="whatsapp">WhatsApp</option>
                <option value="mortgage">Mortgage</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1">Notes / Requirements</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
            />
          </div>

          {errorMsg && <div className="text-[#B43A36] font-bold">{errorMsg}</div>}

          <div className="flex items-center justify-between pt-2 border-t border-[#DDD9CF]">
            {isEdit && onDeleted ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3.5 py-2 rounded-xl bg-[#B43A36]/10 text-[#B43A36] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-[#F1EEE6] font-bold cursor-pointer">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-daryx-teal-gradient text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? "Saving..." : isEdit ? "Save Lead" : "Create Lead"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
   3. VIEWING / APPOINTMENT CREATE & FULL EDIT MODAL
   ============================================================================ */
export interface AppointmentRecord {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone?: string | null;
  scheduled_at: string;
  status: string;
  location_note: string | null;
  notes?: string | null;
}

interface ViewingEditorModalProps {
  appointment: AppointmentRecord | null;
  supplierId: string;
  properties: PropertyWithRelations[];
  onClose: () => void;
  onSaved: (saved: AppointmentRecord, isNew: boolean) => void;
  onDeleted?: (id: string) => void;
}

export function ViewingEditorModal({
  appointment,
  supplierId,
  properties,
  onClose,
  onSaved,
  onDeleted,
}: ViewingEditorModalProps) {
  const isEdit = Boolean(appointment);
  const toLocalInput = (iso?: string) => {
    const d = iso ? new Date(iso) : new Date(Date.now() + 24 * 3600 * 1000);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  };

  const [customerName, setCustomerName] = useState(appointment?.customer_name || "");
  const [customerEmail, setCustomerEmail] = useState(appointment?.customer_email || "");
  const [customerPhone, setCustomerPhone] = useState(appointment?.customer_phone || "");
  const [locationNote, setLocationNote] = useState(
    appointment?.location_note || properties[0]?.title_en || ""
  );
  const [scheduledAt, setScheduledAt] = useState(
    toLocalInput(appointment?.scheduled_at)
  );
  const [status, setStatus] = useState(appointment?.status || "confirmed");
  const [notes, setNotes] = useState(appointment?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const isoDate = new Date(scheduledAt).toISOString();

    if (isEdit && appointment) {
      const { data } = await supabase
        .from("appointments")
        .update({
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim(),
          location_note: locationNote.trim(),
          scheduled_at: isoDate,
          status,
          notes: customerPhone.trim()
            ? `${notes.trim()} (Phone: ${customerPhone.trim()})`.trim()
            : notes.trim() || null,
        })
        .eq("id", appointment.id)
        .select("*")
        .single();
      if (data) onSaved(data as AppointmentRecord, false);
    } else {
      const { data } = await supabase
        .from("appointments")
        .insert({
          supplier_profile_id: supplierId,
          property_id: properties[0]?.id || null,
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim() || "client@daryx.eg",
          location_note: locationNote.trim(),
          scheduled_at: isoDate,
          status,
          notes: customerPhone.trim()
            ? `${notes.trim()} (Phone: ${customerPhone.trim()})`.trim()
            : notes.trim() || null,
        })
        .select("*")
        .single();
      if (data) onSaved(data as AppointmentRecord, true);
    }
    setSaving(false);
    onClose();
  };

  const handleDelete = async () => {
    if (!appointment || !onDeleted) return;
    setSaving(true);
    await supabase.from("appointments").delete().eq("id", appointment.id);
    setSaving(false);
    onDeleted(appointment.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0C1014]/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#DDD9CF] max-w-lg w-full overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-daryx-dark-gradient text-white flex items-center justify-between">
          <h3 className="text-base font-extrabold">
            {isEdit ? "Edit Viewing Appointment" : "Schedule New Viewing"}
          </h3>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-3.5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Client Name *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Client Phone</label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+20 100 ..."
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1">Client Email</label>
            <input
              type="email"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="buyer@daryx.eg"
              className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
            />
          </div>

          <div>
            <label className="block font-bold mb-1">Property / Meeting Location *</label>
            <input
              type="text"
              required
              value={locationNote}
              onChange={(e) => setLocationNote(e.target.value)}
              placeholder="Mivida Gate 2 — Travertine Villa"
              className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold mb-1">Date & Time *</label>
              <input
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
            <div>
              <label className="block font-bold mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              >
                <option value="requested">Requested</option>
                <option value="confirmed">Confirmed</option>
                <option value="rescheduled">Rescheduled</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold mb-1">Internal Notes</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#DDD9CF]">
            {isEdit && onDeleted ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3.5 py-2 rounded-xl bg-[#B43A36]/10 text-[#B43A36] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl bg-[#F1EEE6] font-bold cursor-pointer">
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-daryx-teal-gradient text-white font-bold cursor-pointer disabled:opacity-60"
              >
                {saving ? "Saving..." : isEdit ? "Save Viewing" : "Schedule Viewing"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ============================================================================
   4. SIMULATED DARYX PAYMENT GATEWAY MODAL (VISA / MEEZA / INSTAPAY / WALLET)
   ============================================================================ */
interface CheckoutGatewayModalProps {
  plan: { id: "starter" | "pro_growth" | "enterprise"; name: string; monthlyEgp: number };
  onClose: () => void;
  onPaid: (receipt: {
    txId: string;
    planId: "starter" | "pro_growth" | "enterprise";
    planName: string;
    amountEgp: number;
    method: string;
    cycle: "monthly" | "annual";
    date: string;
  }) => void;
}

export function CheckoutGatewayModal({
  plan,
  onClose,
  onPaid,
}: CheckoutGatewayModalProps) {
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");
  const [method, setMethod] = useState<"card" | "instapay" | "wallet">("card");
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");
  const [expiry, setExpiry] = useState("08/29");
  const [cvv, setCvv] = useState("842");
  const [walletOrHandle, setWalletOrHandle] = useState("");
  const [processing, setProcessing] = useState(false);

  const amountEgp =
    cycle === "annual"
      ? Math.round(plan.monthlyEgp * 12 * 0.8)
      : plan.monthlyEgp;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      const txId = `DRX-PAY-${Date.now().toString().slice(-6)}`;
      onPaid({
        txId,
        planId: plan.id,
        planName: plan.name,
        amountEgp,
        method:
          method === "card"
            ? "Visa / Mastercard / Meeza"
            : method === "instapay"
            ? "InstaPay Egypt"
            : "Vodafone Cash Wallet",
        cycle,
        date: new Date().toLocaleDateString(),
      });
      setProcessing(false);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0C1014]/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#DDD9CF] max-w-md w-full overflow-hidden shadow-2xl">
        <div className="px-6 py-4 bg-daryx-hero text-white flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              DARYX PAY • SECURE CHECKOUT (SANDBOX)
            </p>
            <h3 className="text-base font-extrabold">{plan.name}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handlePay} className="p-6 space-y-4 text-xs">
          {/* Billing Cycle */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F1EEE6] border border-[#DDD9CF]">
            <button
              type="button"
              onClick={() => setCycle("monthly")}
              className={`py-2 rounded-lg font-bold cursor-pointer ${
                cycle === "monthly" ? "bg-daryx-teal-gradient text-white" : "text-[#626A68]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setCycle("annual")}
              className={`py-2 rounded-lg font-bold cursor-pointer ${
                cycle === "annual" ? "bg-daryx-teal-gradient text-white" : "text-[#626A68]"
              }`}
            >
              Annual (-20%)
            </button>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F7F4EC] border border-[#DDD9CF] flex items-center justify-between">
            <span className="font-semibold text-[#626A68]">Total Due Now</span>
            <span className="text-lg font-extrabold text-[#054C4B] tabular-nums">
              {amountEgp.toLocaleString()} EGP
            </span>
          </div>

          {/* Payment Methods */}
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: "card", label: "Card / Meeza", icon: CreditCard },
                { id: "instapay", label: "InstaPay", icon: ShieldCheck },
                { id: "wallet", label: "Mobile Wallet", icon: Smartphone },
              ] as const
            ).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={`p-2.5 rounded-xl border font-bold flex flex-col items-center gap-1 cursor-pointer ${
                    method === m.id
                      ? "border-[#054C4B] bg-[#054C4B]/10 text-[#054C4B]"
                      : "border-[#DDD9CF] text-[#626A68]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[11px]">{m.label}</span>
                </button>
              );
            })}
          </div>

          {method === "card" ? (
            <div className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Cardholder Name *</label>
                <input
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="Mahmoud Tamer"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Card Number</label>
                <input
                  type="text"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF] font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Expiry</label>
                  <input
                    type="text"
                    required
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">CVV</label>
                  <input
                    type="password"
                    required
                    maxLength={4}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label className="block font-bold mb-1">
                {method === "instapay"
                  ? "InstaPay Address (IPA) *"
                  : "Vodafone / Etisalat Cash Number *"}
              </label>
              <input
                type="text"
                required
                value={walletOrHandle}
                onChange={(e) => setWalletOrHandle(e.target.value)}
                placeholder={
                  method === "instapay" ? "username@instapay" : "010 0000 0000"
                }
                className="w-full px-3 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#DDD9CF]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={processing}
            className="w-full py-3 rounded-xl bg-daryx-teal-gradient text-white font-extrabold inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer disabled:opacity-60"
          >
            {processing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authorizing Payment...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Pay {amountEgp.toLocaleString()} EGP Now</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
