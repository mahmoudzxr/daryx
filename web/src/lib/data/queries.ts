import { supabase } from "@/lib/supabase/client";
import type {
  Agency,
  AreaPriceIndex,
  BrokerProfile,
  Compound,
  CompoundReview,
  LeadMessage,
  LeadWithRelations,
  PropertyPriceHistory,
  PropertyReport,
  PropertyWithRelations,
} from "@/lib/types/database";

export async function fetchPublishedProperties(): Promise<PropertyWithRelations[]> {
  const { data: properties, error } = await supabase
    .from("properties")
    .select("*")
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(40);

  if (error || !properties) {
    return [];
  }

  const [{ data: brokers }, { data: compounds }, { data: media }] =
    await Promise.all([
      supabase.from("profiles").select("*"),
      supabase.from("compounds").select("*"),
      supabase.from("property_media").select("*").order("sort_order", { ascending: true }),
    ]);

  const brokerMap = new Map((brokers || []).map((b: BrokerProfile) => [b.id, b]));
  const compoundMap = new Map((compounds || []).map((c: Compound) => [c.id, c]));

  return properties.map((p) => ({
    ...p,
    price_egp: Number(p.price_egp),
    price_amount: p.price_amount ? Number(p.price_amount) : Number(p.price_egp),
    down_payment_egp: p.down_payment_egp ? Number(p.down_payment_egp) : null,
    broker: brokerMap.get(p.broker_id) ?? null,
    compound: p.compound_id ? compoundMap.get(p.compound_id) ?? null : null,
    media: (media || []).filter((m) => m.property_id === p.id),
  }));
}

export async function fetchAllPropertiesForCrm(): Promise<PropertyWithRelations[]> {
  const { data: properties, error } = await supabase
    .from("properties")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error || !properties) {
    return [];
  }

  const [{ data: brokers }, { data: compounds }, { data: media }] =
    await Promise.all([
      supabase.from("profiles").select("*"),
      supabase.from("compounds").select("*"),
      supabase.from("property_media").select("*").order("sort_order", { ascending: true }),
    ]);

  const brokerMap = new Map((brokers || []).map((b: BrokerProfile) => [b.id, b]));
  const compoundMap = new Map((compounds || []).map((c: Compound) => [c.id, c]));

  return properties.map((p) => ({
    ...p,
    price_egp: Number(p.price_egp),
    price_amount: p.price_amount ? Number(p.price_amount) : Number(p.price_egp),
    down_payment_egp: p.down_payment_egp ? Number(p.down_payment_egp) : null,
    broker: brokerMap.get(p.broker_id) ?? null,
    compound: p.compound_id ? compoundMap.get(p.compound_id) ?? null : null,
    media: (media || []).filter((m) => m.property_id === p.id),
  }));
}

export async function fetchPropertyBySlug(
  slug: string
): Promise<PropertyWithRelations | null> {
  const { data: property, error } = await supabase
    .from("properties")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error || !property) {
    return null;
  }

  const [
    { data: broker },
    { data: compound },
    { data: media },
    { data: priceHistory },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", property.broker_id).single(),
    property.compound_id
      ? supabase.from("compounds").select("*").eq("id", property.compound_id).single()
      : Promise.resolve({ data: null }),
    supabase
      .from("property_media")
      .select("*")
      .eq("property_id", property.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("property_price_history")
      .select("*")
      .eq("property_id", property.id)
      .order("recorded_at", { ascending: true }),
  ]);

  return {
    ...property,
    price_egp: Number(property.price_egp),
    price_amount: property.price_amount
      ? Number(property.price_amount)
      : Number(property.price_egp),
    down_payment_egp: property.down_payment_egp
      ? Number(property.down_payment_egp)
      : null,
    broker: broker ?? null,
    compound: compound ?? null,
    media: media ?? [],
    price_history: ((priceHistory || []) as PropertyPriceHistory[]).map((h) => ({
      ...h,
      price_amount: Number(h.price_amount),
    })),
  };
}

export async function fetchCompounds(): Promise<Compound[]> {
  const { data } = await supabase
    .from("compounds")
    .select("*")
    .order("is_featured", { ascending: false });
  return (data || []).map((c) => ({
    ...c,
    min_price_egp: Number(c.min_price_egp),
  }));
}

export async function fetchBrokers(): Promise<BrokerProfile[]> {
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "broker")
    .order("years_experience", { ascending: false });
  return data || [];
}

export async function fetchAgencies(): Promise<Agency[]> {
  const { data } = await supabase
    .from("agencies")
    .select("*")
    .order("median_response_minutes", { ascending: true });
  return (data || []) as Agency[];
}

export async function fetchAreaPriceIndices(): Promise<AreaPriceIndex[]> {
  const { data } = await supabase
    .from("area_price_indices")
    .select("*")
    .order("demand_score", { ascending: false });
  return ((data || []) as AreaPriceIndex[]).map((item) => ({
    ...item,
    median_asking_price_sqm: Number(item.median_asking_price_sqm),
    q25_asking_price_sqm: Number(item.q25_asking_price_sqm),
    q75_asking_price_sqm: Number(item.q75_asking_price_sqm),
    yoy_change_pct: Number(item.yoy_change_pct),
    estimated_gross_yield_pct: Number(item.estimated_gross_yield_pct),
  }));
}

export async function fetchCompoundReviews(): Promise<CompoundReview[]> {
  const [{ data: reviews }, { data: compounds }] = await Promise.all([
    supabase
      .from("compound_reviews")
      .select("*")
      .eq("moderation_state", "approved")
      .order("created_at", { ascending: false }),
    supabase.from("compounds").select("id, name_en, name_ar"),
  ]);

  const compMap = new Map(
    (compounds || []).map((c) => [c.id, { en: c.name_en, ar: c.name_ar }])
  );

  return ((reviews || []) as CompoundReview[]).map((r) => ({
    ...r,
    compound_name_en: compMap.get(r.compound_id)?.en ?? "Signature Compound",
    compound_name_ar: compMap.get(r.compound_id)?.ar ?? "كمبوند سكني",
  }));
}

export async function fetchPropertyReports(): Promise<PropertyReport[]> {
  const [{ data: reports }, { data: properties }] = await Promise.all([
    supabase
      .from("property_reports")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("properties").select("id, title_en"),
  ]);

  const propMap = new Map((properties || []).map((p) => [p.id, p.title_en]));
  return ((reports || []) as PropertyReport[]).map((r) => ({
    ...r,
    property_title: propMap.get(r.property_id) ?? "Residence Listing",
  }));
}

export async function fetchCrmLeads(): Promise<LeadWithRelations[]> {
  const [{ data: leads }, { data: properties }] = await Promise.all([
    supabase.from("leads").select("*").order("created_at", { ascending: false }),
    supabase
      .from("properties")
      .select("id, slug, title_en, title_ar, price_egp, city, city_ar"),
  ]);

  const propMap = new Map(
    (properties || []).map((p) => [
      p.id,
      { ...p, price_egp: Number(p.price_egp) },
    ])
  );

  return (leads || []).map((l) => ({
    ...l,
    property: l.property_id ? propMap.get(l.property_id) ?? null : null,
  }));
}

export async function fetchLeadMessages(leadId: string): Promise<LeadMessage[]> {
  const { data } = await supabase
    .from("messages")
    .select("*")
    .eq("lead_id", leadId)
    .order("created_at", { ascending: true });
  return data || [];
}
