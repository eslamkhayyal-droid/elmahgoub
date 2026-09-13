DROP POLICY IF EXISTS "public read referenced media" ON storage.objects;
CREATE POLICY "public read referenced media"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'media'
  AND (
    EXISTS (SELECT 1 FROM public.product_images pi WHERE pi.image_url = storage.objects.name)
    OR EXISTS (SELECT 1 FROM public.categories c WHERE c.image_url = storage.objects.name)
    OR EXISTS (
      SELECT 1 FROM public.site_settings s
      WHERE s.logo_url = storage.objects.name
         OR s.favicon_url = storage.objects.name
         OR s.hero_content->>'image_url' = storage.objects.name
         OR EXISTS (
           SELECT 1 FROM jsonb_array_elements_text(
             CASE WHEN jsonb_typeof(s.hero_content->'slides') = 'array'
                  THEN s.hero_content->'slides' ELSE '[]'::jsonb END
           ) AS slide WHERE slide = storage.objects.name
         )
    )
  )
);