-- 006_pro_workspace_crud_and_media_policies.sql
-- Applied to live Supabase project ikbtfvevphcvyaromjly
CREATE OR REPLACE FUNCTION public.is_approved_supplier_or_ops()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid()
      AND (
        (account_type = 'supplier' AND approval_status = 'approved')
        OR account_type = 'operations'
      )
  );
$$;
