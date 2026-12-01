DROP POLICY IF EXISTS "anyone can submit inquiry" ON public.inquiries;
DROP POLICY IF EXISTS "anyone can add inquiry items" ON public.inquiry_items;
DROP POLICY IF EXISTS "public upload complaint media" ON storage.objects;
REVOKE INSERT ON public.inquiries FROM anon;
REVOKE INSERT ON public.inquiry_items FROM anon;
GRANT ALL ON public.inquiries TO service_role;
GRANT ALL ON public.inquiry_items TO service_role;