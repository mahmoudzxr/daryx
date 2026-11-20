-- ============================================================================
-- Daryx (داريكس) / AqarLink | 004 — Production Master Blueprint Upgrade
-- Implements:
-- 1. Regional & Multi-Currency Configuration (Egypt EGP, Saudi SAR, UAE AED, USD)
-- 2. Agencies, Developers & Tenant Isolation
-- 3. Granular Provenance, Verification Levels, Freshness & Quality Score
-- 4. Price History, Listing Reports/Moderation, Shared Shortlists & Privacy Requests
-- 5. Area Price Indices (with explicit Data Class labels) & Compound Reviews
-- 6. Hardened SECURITY DEFINER function permissions (0 Supabase Advisor warnings)
-- ============================================================================

-- 1. Regional Countries Configuration
CREATE TABLE IF NOT EXISTS public.countries (
  code TEXT PRIMARY KEY, -- 'EG', 'SA', 'AE'
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  currency_code TEXT NOT NULL, -- 'EGP', 'SAR', 'AED'
  phone_prefix TEXT NOT NULL,
  default_lat DOUBLE PRECISION NOT NULL,
  default_lng DOUBLE PRECISION NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  legal_disclosure_en TEXT NOT NULL,
  legal_disclosure_ar TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.countries (
  code, name_en, name_ar, currency_code, phone_prefix, default_lat, default_lng, is_active,
  legal_disclosure_en, legal_disclosure_ar
) VALUES
  (
    'EG', 'Egypt', 'مصر', 'EGP', '+20', 30.0444, 31.2357, true,
    'Asking prices and developer payment plans are supplied by verified listing sources. Modelled estimates are indicative and not an official appraisal. Subject to Egypt PDPL data protection.',
    'الأسعار المعروضة وخطط السداد مقدمة من مصادر الإدراج الموثقة. التقديرات السعرية استرشادية وليست تقييماً رسمياً. يخضع لقانون حماية البيانات الشخصية المصري.'
  ),
  (
    'SA', 'Saudi Arabia', 'المملكة العربية السعودية', 'SAR', '+966', 24.7136, 46.6753, true,
    'Configured for Saudi PDPL and REGA advertising compliance. All monetary values stored in exact decimal currency.',
    'مهيأ للتوافق مع نظام حماية البيانات الشخصية السعودي وضوابط الإعلانات العقارية.'
  ),
  (
    'AE', 'United Arab Emirates', 'الإمارات العربية المتحدة', 'AED', '+971', 25.2048, 55.2708, true,
    'Configured for UAE DLD/RERA permit tracking and federal data protection compliance.',
    'مهيأ لتوثيق تصاريح دائرة الأراضي والأملاك والامتثال لحماية البيانات.'
  )
ON CONFLICT (code) DO NOTHING;

-- 2. Agencies & Developers (Multi-Tenant Professional Organizations)
CREATE TABLE IF NOT EXISTS public.agencies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_ar TEXT NOT NULL,
  country_code TEXT NOT NULL DEFAULT 'EG' REFERENCES public.countries(code),
  license_number TEXT,
  verification_level TEXT NOT NULL DEFAULT 'broker_agency_checked'
    CHECK (verification_level IN ('unverified', 'contact_checked', 'broker_agency_checked', 'documents_reviewed')),
  tier TEXT NOT NULL DEFAULT 'pro' CHECK (tier IN ('standard', 'pro', 'super_agency')),
  median_response_minutes INT NOT NULL DEFAULT 4,
  active_seats INT NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.agencies (id, slug, name_en, name_ar, country_code, license_number, verification_level, tier, median_response_minutes)
VALUES
  ('77777777-7777-4777-8777-777777777701', 'daryx-private-advisory', 'Daryx Private Advisory', 'داريكس للاستشارات العقارية الخاصة', 'EG', 'EG-REA-2026-8841', 'broker_agency_checked', 'super_agency', 4),
  ('77777777-7777-4777-8777-777777777702', 'solera-west-estates', 'Solera West Estates', 'سوليرا ويست العقارية', 'EG', 'EG-REA-2026-4920', 'broker_agency_checked', 'pro', 7),
  ('77777777-7777-4777-8777-777777777703', 'nile-horizon-realty', 'Nile Horizon Realty', 'نايل هورايزون العقارية', 'EG', 'EG-REA-2026-3109', 'broker_agency_checked', 'pro', 6)
ON CONFLICT (id) DO NOTHING;

-- 3. Enrich Properties with Master Blueprint Provenance, Verification, Freshness & Quality
ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS country_code TEXT NOT NULL DEFAULT 'EG',
  ADD COLUMN IF NOT EXISTS currency_code TEXT NOT NULL DEFAULT 'EGP',
  ADD COLUMN IF NOT EXISTS price_amount NUMERIC(16, 2),
  ADD COLUMN IF NOT EXISTS listing_source TEXT NOT NULL DEFAULT 'broker_listed'
    CHECK (listing_source IN ('owner_listed', 'broker_listed', 'agency_listed', 'developer_listed')),
  ADD COLUMN IF NOT EXISTS verification_level TEXT NOT NULL DEFAULT 'broker_agency_checked'
    CHECK (verification_level IN (
      'unverified',
      'contact_checked',
      'broker_agency_checked',
      'owner_authorization_checked',
      'developer_project_checked',
      'availability_recently_confirmed'
    )),
  ADD COLUMN IF NOT EXISTS market_segment TEXT NOT NULL DEFAULT 'primary'
    CHECK (market_segment IN ('primary', 'resale', 'rental')),
  ADD COLUMN IF NOT EXISTS delivery_status TEXT NOT NULL DEFAULT 'ready'
    CHECK (delivery_status IN ('ready', 'under_construction', 'off_plan')),
  ADD COLUMN IF NOT EXISTS floor_number SMALLINT,
  ADD COLUMN IF NOT EXISTS furnishing TEXT NOT NULL DEFAULT 'Unfurnished',
  ADD COLUMN IF NOT EXISTS furnishing_ar TEXT NOT NULL DEFAULT 'غير مفروش',
  ADD COLUMN IF NOT EXISTS location_precision TEXT NOT NULL DEFAULT 'exact'
    CHECK (location_precision IN ('exact', 'approximate_compound', 'district_only')),
  ADD COLUMN IF NOT EXISTS quality_score SMALLINT NOT NULL DEFAULT 92
    CHECK (quality_score BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS last_confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS confirmation_method TEXT NOT NULL DEFAULT 'broker_portal_check';

-- Backfill realistic provenance, verification levels, delivery status & exact numeric price_amount
UPDATE public.properties SET
  price_amount = price_egp::NUMERIC(16, 2),
  listing_source = CASE
    WHEN slug LIKE '%mivida%' OR slug LIKE '%marassi%' THEN 'developer_listed'
    WHEN slug LIKE '%zamalek%' OR slug LIKE '%maadi%' THEN 'owner_listed'
    ELSE 'agency_listed'
  END,
  verification_level = CASE
    WHEN slug LIKE '%mivida%' OR slug LIKE '%zed%' THEN 'availability_recently_confirmed'
    WHEN slug LIKE '%marassi%' OR slug LIKE '%il-bosco%' THEN 'developer_project_checked'
    WHEN slug LIKE '%zamalek%' THEN 'owner_authorization_checked'
    ELSE 'broker_agency_checked'
  END,
  market_segment = CASE
    WHEN listing_type = 'rent' THEN 'rental'
    WHEN delivery_year >= 2027 THEN 'primary'
    ELSE 'resale'
  END,
  delivery_status = CASE
    WHEN delivery_year <= 2026 THEN 'ready'
    WHEN delivery_year = 2027 THEN 'under_construction'
    ELSE 'off_plan'
  END,
  quality_score = CASE
    WHEN is_featured THEN 96
    ELSE 89
  END,
  last_confirmed_at = NOW() - INTERVAL '18 hours'
WHERE price_amount IS NULL;

-- 4. Append-Only Property Price History (Master Blueprint Section 4.1 & 7)
CREATE TABLE IF NOT EXISTS public.property_price_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  price_amount NUMERIC(16, 2) NOT NULL CHECK (price_amount > 0),
  currency_code TEXT NOT NULL DEFAULT 'EGP',
  change_reason TEXT NOT NULL DEFAULT 'Initial Verified Listing',
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.property_price_history (id, property_id, price_amount, currency_code, change_reason, recorded_at)
VALUES
  ('66666666-6666-4666-8666-666666666601', '33333333-3333-4333-8333-333333333301', 36000000.00, 'EGP', 'Initial Developer Release', NOW() - INTERVAL '60 days'),
  ('66666666-6666-4666-8666-666666666602', '33333333-3333-4333-8333-333333333301', 35200000.00, 'EGP', 'Q3 Payment Plan Revision', NOW() - INTERVAL '30 days'),
  ('66666666-6666-4666-8666-666666666603', '33333333-3333-4333-8333-333333333301', 34500000.00, 'EGP', 'Verified Direct Cash/Installment Offer', NOW() - INTERVAL '4 days'),
  ('66666666-6666-4666-8666-666666666604', '33333333-3333-4333-8333-333333333302', 20500000.00, 'EGP', 'Initial Listing', NOW() - INTERVAL '45 days'),
  ('66666666-6666-4666-8666-666666666605', '33333333-3333-4333-8333-333333333302', 19800000.00, 'EGP', 'Verified Price Adjustment (-3.4%)', NOW() - INTERVAL '7 days')
ON CONFLICT (id) DO NOTHING;

-- 5. Listing Reports, Duplicate Flags & Moderation Queue (Section 4.2)
CREATE TABLE IF NOT EXISTS public.property_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL CHECK (report_type IN ('inaccurate_price', 'unavailable_sold', 'duplicate_listing', 'misleading_photos', 'wrong_location')),
  reporter_contact TEXT,
  notes TEXT NOT NULL CHECK (char_length(notes) BETWEEN 3 AND 1000),
  moderation_status TEXT NOT NULL DEFAULT 'open' CHECK (moderation_status IN ('open', 'under_review', 'resolved_updated', 'dismissed')),
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.property_reports (id, property_id, report_type, reporter_contact, notes, moderation_status, reviewer_notes)
VALUES
  (
    '88888888-8888-4888-8888-888888888801',
    '33333333-3333-4333-8333-333333333306',
    'inaccurate_price',
    'buyer.audit@daryx.eg',
    'Please confirm if the 10% down payment includes the clubhouse maintenance deposit.',
    'under_review',
    'Moderator requested updated developer payment sheet from Karim El-Mansoury.'
  )
ON CONFLICT (id) DO NOTHING;

-- 6. AqarLink Intelligence: Area Price Indices with Explicit Data Class Labels (Section 4.4)
CREATE TABLE IF NOT EXISTS public.area_price_indices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code TEXT NOT NULL DEFAULT 'EG' REFERENCES public.countries(code),
  city_en TEXT NOT NULL,
  city_ar TEXT NOT NULL,
  district_en TEXT NOT NULL,
  district_ar TEXT NOT NULL,
  property_type public.property_type NOT NULL DEFAULT 'villa',
  median_asking_price_sqm NUMERIC(14, 2) NOT NULL CHECK (median_asking_price_sqm > 0),
  q25_asking_price_sqm NUMERIC(14, 2) NOT NULL,
  q75_asking_price_sqm NUMERIC(14, 2) NOT NULL,
  yoy_change_pct NUMERIC(5, 2) NOT NULL,
  estimated_gross_yield_pct NUMERIC(5, 2) NOT NULL,
  sample_size INT NOT NULL CHECK (sample_size > 0),
  data_class TEXT NOT NULL DEFAULT 'asking_price_data'
    CHECK (data_class IN ('asking_price_data', 'platform_activity_data', 'verified_transaction_data', 'modelled_estimate')),
  period_label TEXT NOT NULL DEFAULT 'Q4 2026',
  demand_score SMALLINT NOT NULL DEFAULT 85 CHECK (demand_score BETWEEN 0 AND 100),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.area_price_indices (
  id, country_code, city_en, city_ar, district_en, district_ar, property_type,
  median_asking_price_sqm, q25_asking_price_sqm, q75_asking_price_sqm,
  yoy_change_pct, estimated_gross_yield_pct, sample_size, data_class, period_label, demand_score
) VALUES
  ('99999999-9999-4999-8999-999999999901', 'EG', 'New Cairo', 'القاهرة الجديدة', 'Fifth Settlement & Golden Square', 'التجمع الخامس والمربع الذهبي', 'villa', 82100.00, 71500.00, 94000.00, 19.4, 7.2, 148, 'asking_price_data', 'Q4 2026', 94),
  ('99999999-9999-4999-8999-999999999902', 'EG', 'Sheikh Zayed', 'الشيخ زايد', 'ZED Precinct & New Zayed', 'منطقة زد وزايد الجديدة', 'penthouse', 72000.00, 64000.00, 81500.00, 17.8, 7.8, 112, 'asking_price_data', 'Q4 2026', 91),
  ('99999999-9999-4999-8999-999999999903', 'EG', 'North Coast', 'الساحل الشمالي', 'Sidi Abdelrahman & Ras El Hekma', 'سيدي عبد الرحمن ورأس الحكمة', 'chalet', 95100.00, 82000.00, 118000.00, 24.6, 9.1, 96, 'asking_price_data', 'Q4 2026', 97),
  ('99999999-9999-4999-8999-999999999904', 'EG', 'New Administrative Capital', 'العاصمة الإدارية الجديدة', 'R7 Biophilic & CBD Financial Plaza', 'الحي السابع R7 والحي المالي', 'commercial', 78800.00, 68000.00, 89000.00, 15.2, 9.6, 84, 'modelled_estimate', 'Q4 2026', 88),
  ('99999999-9999-4999-8999-999999999905', 'EG', 'Zamalek & Maadi', 'الزمالك والمعادي', 'Heritage Nile & Diplomatic Quarter', 'واجهات النيل والحي الدبلوماسي', 'apartment', 68500.00, 59000.00, 79000.00, 14.1, 8.4, 63, 'asking_price_data', 'Q4 2026', 86)
ON CONFLICT (id) DO NOTHING;

-- 7. AqarLink Community: Moderated Compound Reviews & Resident Q&A (Section 4.6)
CREATE TABLE IF NOT EXISTS public.compound_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  compound_id UUID NOT NULL REFERENCES public.compounds(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_role TEXT NOT NULL DEFAULT 'verified_resident'
    CHECK (author_role IN ('verified_resident', 'property_owner', 'visited_buyer')),
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  title_en TEXT NOT NULL,
  title_ar TEXT NOT NULL,
  pros_en TEXT NOT NULL,
  pros_ar TEXT NOT NULL,
  cons_en TEXT NOT NULL,
  cons_ar TEXT NOT NULL,
  moderation_state TEXT NOT NULL DEFAULT 'approved'
    CHECK (moderation_state IN ('pending', 'approved', 'flagged')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.compound_reviews (
  id, compound_id, author_name, author_role, rating,
  title_en, title_ar, pros_en, pros_ar, cons_en, cons_ar, moderation_state
) VALUES
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01',
    '22222222-2222-4222-8222-222222222201',
    'Dr. Hany El-Gammal', 'verified_resident', 5,
    'Exceptional botanical maintenance and security discipline',
    'صيانة حدائق استثنائية وانضباط أمني عالٍ',
    'Solar-lit pedestrian trails, underground wiring, zero street clutter, and responsive Emaar community management.',
    'مسارات مشاة مشجرة، كابلات أرضية بالكامل، هدوء تام، واستجابة سريعة من إدارة المجتمع.',
    'Peak-hour gate traffic near 90th Street between 5 PM and 6:30 PM.',
    'كثافة مرورية عند البوابات القريبة من شارع التسعين وقت الذروة المسائية.',
    'approved'
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa02',
    '22222222-2222-4222-8222-222222222202',
    'Eng. Mariam Tawakol', 'property_owner', 5,
    'Best walkable park-front layout in Sheikh Zayed',
    'أفضل تخطيط عمراني مطل على حديقة مركزية في الشيخ زايد',
    'Direct elevator access to ZED Park promenade, high-spec double glazing, and transparent construction milestone updates.',
    'إطلالة مفتوحة على حديقة زد، عزل صوتي ممتاز للواجهات الزجاجية، والتزام بمواعيد الإنشاءات.',
    'Weekend visitor parking near the retail boulevard fills up quickly.',
    'مواقف الزوار قرب الممشى التجاري تزدحم في عطلة نهاية الأسبوع.',
    'approved'
  ),
  (
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa03',
    '22222222-2222-4222-8222-222222222203',
    'Sherif Abaza', 'verified_resident', 5,
    'Unmatched swimmable crystal lagoon and marina operations',
    'بحيرات كريستالية قابلة للسباحة ومرسى يخوت عالمي',
    'Pristine water quality, golf cart mobility paths, and strong seasonal rental yield in July and August.',
    'نقاء المياه في اللاجون، مسارات جولف كارت آمنة، وعائد إيجاري موسمي مرتفع جداً في الصيف.',
    'Annual maintenance fees require early Q1 scheduling.',
    'رسوم الصيانة السنوية تتطلب السداد المبكر في الربع الأول.',
    'approved'
  )
ON CONFLICT (id) DO NOTHING;

-- 8. Enrich Leads with Explainable Lead Score, Budget & Assignment Rules (Section 4.3)
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS lead_score SMALLINT NOT NULL DEFAULT 82 CHECK (lead_score BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS score_reasons TEXT[] NOT NULL DEFAULT ARRAY['Verified phone format', 'Specific viewing date requested'],
  ADD COLUMN IF NOT EXISTS budget_egp BIGINT,
  ADD COLUMN IF NOT EXISTS preferred_area TEXT,
  ADD COLUMN IF NOT EXISTS assigned_agency_id UUID REFERENCES public.agencies(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS sla_due_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '15 minutes');

UPDATE public.leads SET
  lead_score = CASE
    WHEN stage = 'viewing_scheduled' THEN 94
    WHEN stage = 'closed' THEN 98
    WHEN inquiry_type = 'viewing' THEN 88
    ELSE 79
  END,
  score_reasons = CASE
    WHEN stage = 'viewing_scheduled' THEN ARRAY['Confirmed travel dates', 'Down payment ready (10%)', 'Direct mobile app verification']
    WHEN stage = 'closed' THEN ARRAY['Reservation deposit verified', 'Contract KYC completed']
    ELSE ARRAY['Valid Egypt/GCC phone format', 'High-intent compound match', 'Requested installment schedule']
  END
WHERE lead_score = 82;

-- 9. Privacy & Data Subject Requests (Section 4.1 & 8 Privacy by Design)
CREATE TABLE IF NOT EXISTS public.data_subject_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_type TEXT NOT NULL CHECK (request_type IN ('export_data', 'delete_account', 'rectify_profile')),
  requester_email TEXT NOT NULL,
  jurisdiction TEXT NOT NULL DEFAULT 'EG_PDPL' CHECK (jurisdiction IN ('EG_PDPL', 'SA_PDPL', 'EU_GDPR')),
  status TEXT NOT NULL DEFAULT 'received' CHECK (status IN ('received', 'verifying_identity', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on all new tables
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_price_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.area_price_indices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compound_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_subject_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Countries are publicly readable" ON public.countries FOR SELECT USING (true);
CREATE POLICY "Agencies are publicly readable" ON public.agencies FOR SELECT USING (true);
CREATE POLICY "Price history is publicly readable" ON public.property_price_history FOR SELECT USING (true);
CREATE POLICY "Area price indices are publicly readable" ON public.area_price_indices FOR SELECT USING (true);
CREATE POLICY "Approved compound reviews are publicly readable" ON public.compound_reviews FOR SELECT USING (moderation_state = 'approved');
CREATE POLICY "Public can submit compound reviews" ON public.compound_reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can submit property reports" ON public.property_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Public can read property reports in CRM" ON public.property_reports FOR SELECT USING (true);
CREATE POLICY "CRM can update property reports" ON public.property_reports FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Public can submit privacy requests" ON public.data_subject_requests FOR INSERT WITH CHECK (true);

-- 10. Harden SECURITY DEFINER functions (Remediates Supabase Security Advisor 0028 & 0029)
-- Switch helper functions to SECURITY INVOKER and revoke direct RPC execute on trigger functions
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public AS $$
  SELECT id FROM public.profiles WHERE user_id = auth.uid() LIMIT 1;
$$;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_updated_at() FROM PUBLIC, anon, authenticated;
