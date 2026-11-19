-- ============================================================================
-- Daryx (داريكس) | 001 — Initial PostgreSQL Schema, Constraints, & Indexes
-- ============================================================================

-- Enable useful extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom Enums
DO $$ BEGIN
  CREATE TYPE public.user_role AS ENUM ('buyer', 'broker', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.listing_type AS ENUM ('sale', 'rent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.property_type AS ENUM ('apartment', 'villa', 'twin_house', 'townhouse', 'penthouse', 'duplex', 'commercial', 'chalet');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.property_status AS ENUM ('draft', 'published', 'sold', 'rented');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.lead_stage AS ENUM ('new', 'contacted', 'viewing_scheduled', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 1. Profiles (linked to auth.users, or standalone showcase brokers)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  full_name_ar TEXT,
  role public.user_role NOT NULL DEFAULT 'buyer',
  phone TEXT,
  whatsapp TEXT,
  avatar_url TEXT,
  agency_name TEXT,
  agency_name_ar TEXT,
  bio_en TEXT,
  bio_ar TEXT,
  years_experience INT NOT NULL DEFAULT 0 CHECK (years_experience >= 0),
  verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Compounds & Developers Directory
CREATE TABLE IF NOT EXISTS public.compounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  developer_en TEXT NOT NULL,
  developer_ar TEXT NOT NULL,
  governorate TEXT NOT NULL,
  city TEXT NOT NULL,
  city_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  min_price_egp BIGINT NOT NULL CHECK (min_price_egp > 0),
  min_down_payment_pct SMALLINT NOT NULL DEFAULT 10 CHECK (min_down_payment_pct BETWEEN 0 AND 100),
  max_installment_years SMALLINT NOT NULL DEFAULT 8 CHECK (max_installment_years BETWEEN 1 AND 15),
  delivery_year INT NOT NULL CHECK (delivery_year BETWEEN 2020 AND 2040),
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Properties
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  broker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  compound_id UUID REFERENCES public.compounds(id) ON DELETE SET NULL,
  slug TEXT NOT NULL UNIQUE,
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  description_en TEXT NOT NULL,
  description_ar TEXT NOT NULL,
  listing_type public.listing_type NOT NULL DEFAULT 'sale',
  property_type public.property_type NOT NULL DEFAULT 'apartment',
  price_egp BIGINT NOT NULL CHECK (price_egp > 0),
  down_payment_egp BIGINT CHECK (down_payment_egp IS NULL OR down_payment_egp >= 0),
  installment_years SMALLINT DEFAULT 8 CHECK (installment_years IS NULL OR installment_years BETWEEN 0 AND 15),
  area_sqm INT NOT NULL CHECK (area_sqm > 0),
  bedrooms SMALLINT NOT NULL DEFAULT 0 CHECK (bedrooms >= 0),
  bathrooms SMALLINT NOT NULL DEFAULT 1 CHECK (bathrooms >= 0),
  delivery_year INT CHECK (delivery_year IS NULL OR delivery_year BETWEEN 2010 AND 2040),
  finishing TEXT DEFAULT 'Core & Shell',
  finishing_ar TEXT DEFAULT 'نصف تشطيب',
  governorate TEXT NOT NULL,
  governorate_ar TEXT NOT NULL,
  city TEXT NOT NULL,
  city_ar TEXT NOT NULL,
  address_en TEXT,
  address_ar TEXT,
  lat DOUBLE PRECISION NOT NULL CHECK (lat BETWEEN -90 AND 90),
  lng DOUBLE PRECISION NOT NULL CHECK (lng BETWEEN -180 AND 180),
  amenities TEXT[] NOT NULL DEFAULT '{}',
  floorplan_url TEXT,
  status public.property_status NOT NULL DEFAULT 'published',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  views_count INT NOT NULL DEFAULT 0 CHECK (views_count >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Property Media
CREATE TABLE IF NOT EXISTS public.property_media (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  public_url TEXT NOT NULL,
  alt_en TEXT,
  alt_ar TEXT,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_cover BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Favorites
CREATE TABLE IF NOT EXISTS public.favorites (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, property_id)
);

-- 6. Leads & Viewing Inquiries
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  buyer_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  broker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 2 AND 120),
  phone TEXT NOT NULL CHECK (char_length(phone) BETWEEN 7 AND 30),
  email TEXT,
  message TEXT,
  inquiry_type TEXT NOT NULL DEFAULT 'viewing' CHECK (inquiry_type IN ('viewing', 'callback', 'whatsapp', 'mortgage')),
  viewing_date TIMESTAMPTZ,
  stage public.lead_stage NOT NULL DEFAULT 'new',
  source TEXT NOT NULL DEFAULT 'web' CHECK (source IN ('web', 'mobile', 'crm')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Real-Time Broker <-> Buyer Messages
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  sender_role public.user_role NOT NULL DEFAULT 'buyer',
  sender_name TEXT NOT NULL,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Audit Logs
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Performance Indexes (Blueprint Section 6)
CREATE INDEX IF NOT EXISTS idx_properties_catalog_filter
  ON public.properties (status, listing_type, governorate, price_egp);

CREATE INDEX IF NOT EXISTS idx_properties_spatial
  ON public.properties (lat, lng);

CREATE INDEX IF NOT EXISTS idx_properties_broker_status
  ON public.properties (broker_id, status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_properties_featured
  ON public.properties (is_featured, created_at DESC)
  WHERE status = 'published';

CREATE INDEX IF NOT EXISTS idx_property_media_property
  ON public.property_media (property_id, sort_order);

CREATE INDEX IF NOT EXISTS idx_leads_broker_stage
  ON public.leads (broker_id, stage, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_lead_created
  ON public.messages (lead_id, created_at ASC);

-- Updated-at trigger helper
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS set_profiles_updated_at ON public.profiles;
CREATE TRIGGER set_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_properties_updated_at ON public.properties;
CREATE TRIGGER set_properties_updated_at BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_leads_updated_at ON public.leads;
CREATE TRIGGER set_leads_updated_at BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile when a new user registers via Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, user_id, full_name, role, phone)
  VALUES (
    NEW.id,
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'buyer'),
    NEW.raw_user_meta_data->>'phone'
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Haversine RPC for Live GPS Nearby Search (Flutter & Web)
CREATE OR REPLACE FUNCTION public.nearby_properties(
  user_lat DOUBLE PRECISION,
  user_lng DOUBLE PRECISION,
  radius_km DOUBLE PRECISION DEFAULT 15
)
RETURNS TABLE (
  id UUID,
  slug TEXT,
  title_en TEXT,
  title_ar TEXT,
  listing_type public.listing_type,
  property_type public.property_type,
  price_egp BIGINT,
  area_sqm INT,
  bedrooms SMALLINT,
  bathrooms SMALLINT,
  governorate TEXT,
  city TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  distance_km DOUBLE PRECISION
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT
    p.id,
    p.slug,
    p.title_en,
    p.title_ar,
    p.listing_type,
    p.property_type,
    p.price_egp,
    p.area_sqm,
    p.bedrooms,
    p.bathrooms,
    p.governorate,
    p.city,
    p.lat,
    p.lng,
    (
      6371 * acos(
        LEAST(1.0, GREATEST(-1.0,
          cos(radians(user_lat)) * cos(radians(p.lat)) *
          cos(radians(p.lng) - radians(user_lng)) +
          sin(radians(user_lat)) * sin(radians(p.lat))
        ))
      )
    ) AS distance_km
  FROM public.properties p
  WHERE p.status = 'published'
    AND (
      6371 * acos(
        LEAST(1.0, GREATEST(-1.0,
          cos(radians(user_lat)) * cos(radians(p.lat)) *
          cos(radians(p.lng) - radians(user_lng)) +
          sin(radians(user_lat)) * sin(radians(p.lat))
        ))
      )
    ) <= radius_km
  ORDER BY distance_km ASC
  LIMIT 50;
$$;
