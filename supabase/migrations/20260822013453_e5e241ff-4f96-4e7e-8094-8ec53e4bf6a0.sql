-- 1. Remove the privileged self-service admin claim function (an admin already exists)
DROP FUNCTION IF EXISTS public.claim_admin();

-- 2. Make has_role run as the caller (no SECURITY DEFINER escalation).
--    Avoid recursion on user_roles by keeping its policies free of has_role().
DROP POLICY IF EXISTS "admins manage roles" ON public.user_roles;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

REVOKE ALL ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

-- 3. Media bucket: only files actually referenced by public content are readable
DROP POLICY IF EXISTS "anon read media" ON storage.objects;
DROP POLICY IF EXISTS "auth read media" ON storage.objects;

CREATE POLICY "public read referenced media"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'media'
  AND (
    EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.image_url = storage.objects.name)
    OR EXISTS (
      SELECT 1 FROM public.site_settings s
      WHERE s.logo_url = storage.objects.name OR s.favicon_url = storage.objects.name
    )
  )
);

CREATE POLICY "admins read media"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'media' AND public.has_role(auth.uid(), 'admin'::app_role));