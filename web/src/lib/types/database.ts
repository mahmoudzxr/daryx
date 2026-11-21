export type Locale = "en" | "ar";
export type CountryCode = "EG" | "SA" | "AE";
export type CurrencyCode = "EGP" | "SAR" | "AED" | "USD";
export type ListingType = "sale" | "rent";
export type PropertyType =
  | "apartment"
  | "villa"
  | "twin_house"
  | "townhouse"
  | "penthouse"
  | "duplex"
  | "commercial"
  | "chalet";
export type PropertyStatus =
  | "draft"
  | "published"
  | "sold"
  | "rented";
export type LeadStage = "new" | "contacted" | "viewing_scheduled" | "closed";

export type ListingSource =
  | "owner_listed"
  | "broker_listed"
  | "agency_listed"
  | "developer_listed";

export type VerificationLevel =
  | "unverified"
  | "contact_checked"
  | "broker_agency_checked"
  | "owner_authorization_checked"
  | "developer_project_checked"
  | "availability_recently_confirmed";

export type MarketSegment = "primary" | "resale" | "rental";
export type DeliveryStatus = "ready" | "under_construction" | "off_plan";
export type DataClass =
  | "asking_price_data"
  | "platform_activity_data"
  | "verified_transaction_data"
  | "modelled_estimate";

export interface CountryConfig {
  code: CountryCode;
  name_en: string;
  name_ar: string;
  currency_code: CurrencyCode;
  phone_prefix: string;
  default_lat: number;
  default_lng: number;
  is_active: boolean;
  legal_disclosure_en: string;
  legal_disclosure_ar: string;
}

export interface Agency {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  country_code: CountryCode;
  license_number: string | null;
  verification_level: string;
  tier: "standard" | "pro" | "super_agency";
  median_response_minutes: number;
  active_seats: number;
}

export interface BrokerProfile {
  id: string;
  full_name: string;
  full_name_ar: string | null;
  role: "buyer" | "broker" | "admin";
  phone: string | null;
  whatsapp: string | null;
  avatar_url: string | null;
  agency_name: string | null;
  agency_name_ar: string | null;
  bio_en: string | null;
  bio_ar: string | null;
  years_experience: number;
  verified: boolean;
}

export interface Compound {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  developer_en: string;
  developer_ar: string;
  governorate: string;
  city: string;
  city_ar: string;
  description_en: string;
  description_ar: string;
  cover_image: string;
  min_price_egp: number;
  min_down_payment_pct: number;
  max_installment_years: number;
  delivery_year: number;
  lat: number;
  lng: number;
  is_featured: boolean;
}

export interface PropertyMedia {
  id: string;
  property_id: string;
  storage_path: string;
  public_url: string;
  alt_en: string | null;
  alt_ar: string | null;
  sort_order: number;
  is_cover: boolean;
}

export interface PropertyPriceHistory {
  id: string;
  property_id: string;
  price_amount: number;
  currency_code: CurrencyCode;
  change_reason: string;
  recorded_at: string;
}

export interface PropertyReport {
  id: string;
  property_id: string;
  report_type:
    | "inaccurate_price"
    | "unavailable_sold"
    | "duplicate_listing"
    | "misleading_photos"
    | "wrong_location";
  reporter_contact: string | null;
  notes: string;
  moderation_status: "open" | "under_review" | "resolved_updated" | "dismissed";
  reviewer_notes: string | null;
  created_at: string;
  property_title?: string;
}

export interface AreaPriceIndex {
  id: string;
  country_code: CountryCode;
  city_en: string;
  city_ar: string;
  district_en: string;
  district_ar: string;
  property_type: PropertyType;
  median_asking_price_sqm: number;
  q25_asking_price_sqm: number;
  q75_asking_price_sqm: number;
  yoy_change_pct: number;
  estimated_gross_yield_pct: number;
  sample_size: number;
  data_class: DataClass;
  period_label: string;
  demand_score: number;
  updated_at: string;
}

export interface CompoundReview {
  id: string;
  compound_id: string;
  author_name: string;
  author_role: "verified_resident" | "property_owner" | "visited_buyer";
  rating: number;
  title_en: string;
  title_ar: string;
  pros_en: string;
  pros_ar: string;
  cons_en: string;
  cons_ar: string;
  moderation_state: "pending" | "approved" | "flagged";
  created_at: string;
  compound_name_en?: string;
  compound_name_ar?: string;
}

export interface PropertyWithRelations {
  id: string;
  broker_id: string;
  compound_id: string | null;
  slug: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  listing_type: ListingType;
  property_type: PropertyType;
  price_egp: number;
  price_amount?: number;
  currency_code?: CurrencyCode;
  country_code?: CountryCode;
  listing_source?: ListingSource;
  verification_level?: VerificationLevel;
  market_segment?: MarketSegment;
  delivery_status?: DeliveryStatus;
  quality_score?: number;
  last_confirmed_at?: string;
  confirmation_method?: string;
  location_precision?: "exact" | "approximate_compound" | "district_only";
  down_payment_egp: number | null;
  installment_years: number | null;
  area_sqm: number;
  bedrooms: number;
  bathrooms: number;
  delivery_year: number | null;
  finishing: string | null;
  finishing_ar: string | null;
  furnishing?: string | null;
  furnishing_ar?: string | null;
  governorate: string;
  governorate_ar: string;
  city: string;
  city_ar: string;
  address_en: string | null;
  address_ar: string | null;
  lat: number;
  lng: number;
  amenities: string[];
  floorplan_url: string | null;
  status: PropertyStatus;
  is_featured: boolean;
  views_count: number;
  created_at: string;
  broker?: BrokerProfile | null;
  compound?: Compound | null;
  media?: PropertyMedia[];
  price_history?: PropertyPriceHistory[];
}

export interface LeadWithRelations {
  id: string;
  property_id: string | null;
  buyer_id: string | null;
  broker_id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string | null;
  inquiry_type: "viewing" | "callback" | "whatsapp" | "mortgage";
  viewing_date: string | null;
  stage: LeadStage;
  source: "web" | "mobile" | "crm";
  lead_score?: number;
  score_reasons?: string[];
  budget_egp?: number | null;
  preferred_area?: string | null;
  sla_due_at?: string | null;
  created_at: string;
  property?: Pick<
    PropertyWithRelations,
    "id" | "slug" | "title_en" | "title_ar" | "price_egp" | "city" | "city_ar"
  > | null;
}

export interface LeadMessage {
  id: string;
  lead_id: string;
  sender_id: string | null;
  sender_role: "buyer" | "broker" | "admin";
  sender_name: string;
  body: string;
  read_at: string | null;
  created_at: string;
}
