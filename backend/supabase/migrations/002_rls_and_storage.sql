-- ============================================================================
-- Daryx (داريكس) | 002 — Strict Row Level Security (RLS), Storage & Realtime
-- ============================================================================

-- Enable RLS on 100% of tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_media ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper: Check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$;

-- Helper: Get current user's profile id
CREATE OR REPLACE FUNCTION public.current_profile_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.profiles WHERE user_id = auth.uid() LIMIT 1;
$$;

-- ---------------- PROFILES ----------------
DROP POLICY IF EXISTS "Public broker profiles are viewable" ON public.profiles;
CREATE POLICY "Public broker profiles are viewable"
  ON public.profiles FOR SELECT
  USING (role IN ('broker', 'admin') OR user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (user_id = auth.uid() OR public.is_admin())
  WITH CHECK (user_id = auth.uid() OR public.is_admin());

-- ---------------- COMPOUNDS ----------------
DROP POLICY IF EXISTS "Compounds are publicly readable" ON public.compounds;
CREATE POLICY "Compounds are publicly readable"
  ON public.compounds FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Admins manage compounds" ON public.compounds;
CREATE POLICY "Admins manage compounds"
  ON public.compounds FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ---------------- PROPERTIES ----------------
DROP POLICY IF EXISTS "Published properties are publicly readable" ON public.properties;
CREATE POLICY "Published properties are publicly readable"
  ON public.properties FOR SELECT
  USING (
    status = 'published'
    OR broker_id = public.current_profile_id()
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Brokers can insert own properties" ON public.properties;
CREATE POLICY "Brokers can insert own properties"
  ON public.properties FOR INSERT
  WITH CHECK (
    broker_id = public.current_profile_id()
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Brokers can update own properties" ON public.properties;
CREATE POLICY "Brokers can update own properties"
  ON public.properties FOR UPDATE
  USING (broker_id = public.current_profile_id() OR public.is_admin())
  WITH CHECK (broker_id = public.current_profile_id() OR public.is_admin());

DROP POLICY IF EXISTS "Brokers can delete own properties" ON public.properties;
CREATE POLICY "Brokers can delete own properties"
  ON public.properties FOR DELETE
  USING (broker_id = public.current_profile_id() OR public.is_admin());

-- ---------------- PROPERTY MEDIA ----------------
DROP POLICY IF EXISTS "Property media readable for visible properties" ON public.property_media;
CREATE POLICY "Property media readable for visible properties"
  ON public.property_media FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_media.property_id
        AND (p.status = 'published' OR p.broker_id = public.current_profile_id() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Brokers manage media for own properties" ON public.property_media;
CREATE POLICY "Brokers manage media for own properties"
  ON public.property_media FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_media.property_id
        AND (p.broker_id = public.current_profile_id() OR public.is_admin())
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_media.property_id
        AND (p.broker_id = public.current_profile_id() OR public.is_admin())
    )
  );

-- ---------------- FAVORITES ----------------
DROP POLICY IF EXISTS "Users manage own favorites" ON public.favorites;
CREATE POLICY "Users manage own favorites"
  ON public.favorites FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ---------------- LEADS ----------------
-- Anyone (including guests on storefront) can submit an inquiry lead
DROP POLICY IF EXISTS "Public can submit leads" ON public.leads;
CREATE POLICY "Public can submit leads"
  ON public.leads FOR INSERT
  WITH CHECK (
    buyer_id IS NULL OR buyer_id = auth.uid()
  );

-- Brokers view leads assigned to them; buyers view their own submitted leads
DROP POLICY IF EXISTS "Brokers and buyers view relevant leads" ON public.leads;
CREATE POLICY "Brokers and buyers view relevant leads"
  ON public.leads FOR SELECT
  USING (
    broker_id = public.current_profile_id()
    OR buyer_id = auth.uid()
    OR public.is_admin()
  );

DROP POLICY IF EXISTS "Brokers update own leads pipeline" ON public.leads;
CREATE POLICY "Brokers update own leads pipeline"
  ON public.leads FOR UPDATE
  USING (broker_id = public.current_profile_id() OR public.is_admin())
  WITH CHECK (broker_id = public.current_profile_id() OR public.is_admin());

-- ---------------- MESSAGES ----------------
DROP POLICY IF EXISTS "Participants read lead messages" ON public.messages;
CREATE POLICY "Participants read lead messages"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.leads l
      WHERE l.id = messages.lead_id
        AND (l.broker_id = public.current_profile_id() OR l.buyer_id = auth.uid() OR public.is_admin())
    )
  );

DROP POLICY IF EXISTS "Participants send lead messages" ON public.messages;
CREATE POLICY "Participants send lead messages"
  ON public.messages FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.leads l
      WHERE l.id = messages.lead_id
        AND (l.broker_id = public.current_profile_id() OR l.buyer_id = auth.uid() OR public.is_admin())
    )
  );

-- ---------------- AUDIT LOGS ----------------
DROP POLICY IF EXISTS "Admins and own actors view audit logs" ON public.audit_logs;
CREATE POLICY "Admins and own actors view audit logs"
  ON public.audit_logs FOR SELECT
  USING (actor_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Authenticated users append audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users append audit logs"
  ON public.audit_logs FOR INSERT
  WITH CHECK (actor_id = auth.uid());

-- ---------------- STORAGE BUCKET & POLICIES ----------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'property-media',
  'property-media',
  true,
  5242880, -- 5MB limit (Blueprint Section 5)
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
ON CONFLICT (id) DO UPDATE
SET file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public read property media bucket" ON storage.objects;
CREATE POLICY "Public read property media bucket"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'property-media');

DROP POLICY IF EXISTS "Authenticated brokers upload own folder" ON storage.objects;
CREATE POLICY "Authenticated brokers upload own folder"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'property-media'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Authenticated brokers delete own folder" ON storage.objects;
CREATE POLICY "Authenticated brokers delete own folder"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'property-media'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------- REALTIME PUBLICATION ----------------
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'properties'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.properties;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'leads'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.leads;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  END IF;
END $$;
