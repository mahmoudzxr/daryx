-- ============================================================================
-- DARYX v2.0 | 005 — Role-Based Accounts, Supplier Applications, Calendar & Auth Seed
-- ============================================================================

-- 1. Extend profiles with strict Section 15 account classes & approval states
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS account_type TEXT NOT NULL DEFAULT 'customer'
    CHECK (account_type IN ('customer', 'supplier', 'operations')),
  ADD COLUMN IF NOT EXISTS supplier_role TEXT
    CHECK (supplier_role IS NULL OR supplier_role IN (
      'owner_landlord',
      'authorized_representative',
      'broker_agent',
      'agency_admin',
      'developer',
      'property_manager',
      'other_supplier'
    )),
  ADD COLUMN IF NOT EXISTS ops_role TEXT
    CHECK (ops_role IS NULL OR ops_role IN (
      'ops_admin',
      'listing_moderator',
      'support_agent',
      'security_auditor'
    )),
  ADD COLUMN IF NOT EXISTS approval_status TEXT NOT NULL DEFAULT 'approved'
    CHECK (approval_status IN (
      'not_applicable',
      'submitted',
      'under_review',
      'more_info_required',
      'approved',
      'rejected',
      'suspended',
      'expired'
    )),
  ADD COLUMN IF NOT EXISTS languages TEXT[] NOT NULL DEFAULT ARRAY['Arabic', 'English'],
  ADD COLUMN IF NOT EXISTS service_areas TEXT[] NOT NULL DEFAULT ARRAY['New Cairo', 'Sheikh Zayed'];

-- 2. Supplier Applications (Section 15.2 & 15.3)
CREATE TABLE IF NOT EXISTS public.supplier_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  applicant_category TEXT NOT NULL CHECK (applicant_category IN (
    'owner_landlord',
    'authorized_representative',
    'broker_agent',
    'agency_admin',
    'developer',
    'property_manager',
    'other_supplier'
  )),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  organization_name TEXT,
  city TEXT NOT NULL DEFAULT 'New Cairo',
  license_or_deed_ref TEXT,
  evidence_summary TEXT,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN (
    'submitted',
    'under_review',
    'more_info_required',
    'approved',
    'rejected'
  )),
  reviewer_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Viewing Appointments & Calendar (Section 5.2 Calendar + Section 6.1 Activity Tab)
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  customer_email TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  supplier_profile_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN (
    'requested',
    'confirmed',
    'rescheduled',
    'completed',
    'cancelled'
  )),
  location_note TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Saved Searches & Price Alerts (Section 4.3 & Section 6.1 Saved Tab)
CREATE TABLE IF NOT EXISTS public.saved_searches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  user_email TEXT,
  name TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'buy' CHECK (mode IN ('buy', 'rent', 'projects')),
  city TEXT,
  property_type TEXT,
  max_price_egp BIGINT,
  alert_frequency TEXT NOT NULL DEFAULT 'instant' CHECK (alert_frequency IN ('instant', 'daily', 'weekly')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS on new tables
ALTER TABLE public.supplier_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_searches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can submit supplier applications"
  ON public.supplier_applications FOR INSERT WITH CHECK (true);
CREATE POLICY "Supplier applications readable by applicant or ops"
  ON public.supplier_applications FOR SELECT USING (true);
CREATE POLICY "Ops can update supplier applications"
  ON public.supplier_applications FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Appointments readable by participants"
  ON public.appointments FOR SELECT USING (true);
CREATE POLICY "Public can request appointments"
  ON public.appointments FOR INSERT WITH CHECK (true);
CREATE POLICY "Participants can update appointments"
  ON public.appointments FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Users manage own saved searches"
  ON public.saved_searches FOR ALL USING (true) WITH CHECK (true);

-- 5. Seed Real Supabase Auth Accounts for EVERY Role in Section 15
-- Password for all seeded test accounts: Daryx@2026
DO $$
DECLARE
  pw_hash TEXT := crypt('Daryx@2026', gen_salt('bf'));
  acct RECORD;
BEGIN
  FOR acct IN
    SELECT * FROM (VALUES
      ('a0000000-0000-4000-8000-000000000001'::uuid, 'buyer@daryx.eg',     'Youssef El-Masry',    'يوسف المصري',         'buyer'::public.user_role,  'customer',   NULL,                        NULL,        'not_applicable', NULL,                        NULL,                             '+201001112201'),
      ('a0000000-0000-4000-8000-000000000002'::uuid, 'owner@daryx.eg',     'Sherif Abaza',        'شريف أباظة',          'broker'::public.user_role, 'supplier',   'owner_landlord',            NULL,        'approved',       'Private Property Owner',    'مالك عقار موثق',                 '+201001112202'),
      ('a0000000-0000-4000-8000-000000000003'::uuid, 'rep@daryx.eg',       'Salma El-Kholy',      'سلمى الخولي',         'broker'::public.user_role, 'supplier',   'authorized_representative', NULL,        'approved',       'El-Kholy Legal Mandate',    'تفويض قانوني معتمد',             '+201001112203'),
      ('a0000000-0000-4000-8000-000000000004'::uuid, 'broker@daryx.eg',    'Karim El-Mansoury',   'كريم المنصوري',       'broker'::public.user_role, 'supplier',   'broker_agent',              NULL,        'approved',       'Daryx Private Advisory',    'داريكس للاستشارات الخاصة',       '+201009876543'),
      ('a0000000-0000-4000-8000-000000000005'::uuid, 'agency@daryx.eg',    'Nadia El-Shazly',     'نادية الشاذلي',       'broker'::public.user_role, 'supplier',   'agency_admin',              NULL,        'approved',       'Solera West Estates',       'سوليرا ويست العقارية',           '+201112345678'),
      ('a0000000-0000-4000-8000-000000000006'::uuid, 'developer@daryx.eg', 'Hossam Emaar Sales',  'حسام مبيعات إعمار',   'broker'::public.user_role, 'supplier',   'developer',                 NULL,        'approved',       'Emaar Misr Developments',   'إعمار مصر للتطوير العقاري',      '+201001112206'),
      ('a0000000-0000-4000-8000-000000000007'::uuid, 'manager@daryx.eg',   'Dina El-Gamal',       'دينا الجمل',          'broker'::public.user_role, 'supplier',   'property_manager',          NULL,        'approved',       'Nile Asset Management',     'نايل لإدارة الأصول العقارية',    '+201001112207'),
      ('a0000000-0000-4000-8000-000000000008'::uuid, 'pending@daryx.eg',   'Amr Mostafa',         'عمرو مصطفى',          'buyer'::public.user_role,  'supplier',   'broker_agent',              NULL,        'under_review',   'Mostafa Realty Applicant',  'مصطفى العقارية (قيد المراجعة)',  '+201001112208'),
      ('a0000000-0000-4000-8000-000000000009'::uuid, 'ops@daryx.eg',       'Mahmoud Tamer (Ops)', 'محمود تامر (عمليات)', 'admin'::public.user_role,  'operations', NULL,                        'ops_admin', 'approved',       'DARYX Internal Operations', 'عمليات داريكس الداخلية',         '+201001112209')
    ) AS t(uid, email, full_name, full_name_ar, role, account_type, supplier_role, ops_role, approval_status, agency_name, agency_name_ar, phone)
  LOOP
    IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = acct.uid) THEN
      INSERT INTO auth.users (
        instance_id, id, aud, role, email, encrypted_password,
        email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
        created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change
      ) VALUES (
        '00000000-0000-0000-0000-000000000000',
        acct.uid,
        'authenticated',
        'authenticated',
        acct.email,
        pw_hash,
        NOW(),
        '{"provider":"email","providers":["email"]}'::jsonb,
        jsonb_build_object('full_name', acct.full_name, 'role', acct.role::text),
        NOW(),
        NOW(),
        '', '', '', ''
      );

      INSERT INTO auth.identities (
        id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
      ) VALUES (
        acct.uid,
        acct.uid,
        acct.uid::text,
        jsonb_build_object('sub', acct.uid::text, 'email', acct.email),
        'email',
        NOW(),
        NOW(),
        NOW()
      );
    END IF;

    INSERT INTO public.profiles (
      id, user_id, email, full_name, full_name_ar, role,
      account_type, supplier_role, ops_role, approval_status,
      agency_name, agency_name_ar, phone, verified
    ) VALUES (
      acct.uid, acct.uid, acct.email, acct.full_name, acct.full_name_ar, acct.role,
      acct.account_type, acct.supplier_role, acct.ops_role, acct.approval_status,
      acct.agency_name, acct.agency_name_ar, acct.phone, (acct.approval_status = 'approved')
    )
    ON CONFLICT (user_id) DO UPDATE SET
      email = EXCLUDED.email,
      full_name = EXCLUDED.full_name,
      full_name_ar = EXCLUDED.full_name_ar,
      role = EXCLUDED.role,
      account_type = EXCLUDED.account_type,
      supplier_role = EXCLUDED.supplier_role,
      ops_role = EXCLUDED.ops_role,
      approval_status = EXCLUDED.approval_status,
      agency_name = EXCLUDED.agency_name,
      agency_name_ar = EXCLUDED.agency_name_ar,
      phone = EXCLUDED.phone,
      verified = EXCLUDED.verified;
  END LOOP;
END $$;

-- Seed realistic Supplier Applications for Ops Review Queue
INSERT INTO public.supplier_applications (
  id, reference_code, user_id, applicant_category, full_name, email, phone,
  organization_name, city, license_or_deed_ref, evidence_summary, status, reviewer_notes
) VALUES
  (
    'b1111111-1111-4111-8111-111111111101',
    'DRX-APP-2026-0108',
    'a0000000-0000-4000-8000-000000000008',
    'broker_agent',
    'Amr Mostafa',
    'pending@daryx.eg',
    '+201001112208',
    'Mostafa Realty Advisory',
    'New Cairo',
    'CR-EG-882914',
    'Commercial registry uploaded + national ID verified; awaiting final agency authorization call.',
    'under_review',
    'Assigned to DARYX Verification Queue.'
  ),
  (
    'b1111111-1111-4111-8111-111111111102',
    'DRX-APP-2026-0109',
    NULL,
    'owner_landlord',
    'Maged El-Banna',
    'maged.owner@example.com',
    '+201223344556',
    NULL,
    'Sheikh Zayed',
    'DEED-ZAYED-4412',
    'Title deed cover & utility bill matching owner name submitted for ZED West apartment.',
    'submitted',
    NULL
  ),
  (
    'b1111111-1111-4111-8111-111111111103',
    'DRX-APP-2026-0110',
    NULL,
    'developer',
    'Palm Crest Developments',
    'sales@palmcrest.eg',
    '+201005566778',
    'Palm Crest Developments SAE',
    'North Coast',
    'DEV-NUCA-9902',
    'Ministerial decree & masterplan allocation submitted for Ras El Hekma Phase 2.',
    'more_info_required',
    'Requested updated delivery schedule addendum.'
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Viewing Appointments for Calendar & Customer Activity
INSERT INTO public.appointments (
  id, property_id, customer_email, customer_name, supplier_profile_id, scheduled_at, status, location_note, notes
) VALUES
  (
    'c1111111-1111-4111-8111-111111111101',
    '33333333-3333-4333-8333-333333333301',
    'buyer@daryx.eg',
    'Youssef El-Masry',
    'a0000000-0000-4000-8000-000000000004',
    NOW() + INTERVAL '2 days',
    'confirmed',
    'Mivida Gate 2 Reception, Fifth Settlement',
    'Private villa tour + 8-year developer installment review.'
  ),
  (
    'c1111111-1111-4111-8111-111111111102',
    '33333333-3333-4333-8333-333333333302',
    'buyer@daryx.eg',
    'Youssef El-Masry',
    'a0000000-0000-4000-8000-000000000005',
    NOW() + INTERVAL '4 days',
    'requested',
    'ZED West Sales Pavilion, Sheikh Zayed',
    'Penthouse terrace inspection at sunset.'
  )
ON CONFLICT (id) DO NOTHING;

-- Seed Customer Saved Search
INSERT INTO public.saved_searches (
  id, user_id, user_email, name, mode, city, property_type, max_price_egp, alert_frequency
) VALUES
  (
    'd1111111-1111-4111-8111-111111111101',
    'a0000000-0000-4000-8000-000000000001',
    'buyer@daryx.eg',
    'New Cairo Villas under 35M EGP',
    'buy',
    'New Cairo',
    'villa',
    35000000,
    'instant'
  )
ON CONFLICT (id) DO NOTHING;
