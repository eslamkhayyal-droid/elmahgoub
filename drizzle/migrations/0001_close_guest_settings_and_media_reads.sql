DROP POLICY IF EXISTS "public read settings" ON public.site_settings;
DROP POLICY IF EXISTS "public read referenced media" ON storage.objects;
REVOKE SELECT ON public.site_settings FROM anon;
GRANT ALL ON public.site_settings TO service_role;