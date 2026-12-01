DROP POLICY IF EXISTS "anyone can record events" ON public.analytics_events;

CREATE POLICY "visitors record valid events"
ON public.analytics_events
FOR INSERT
TO anon, authenticated
WITH CHECK (
  event_type IN ('product_view', 'product_click', 'whatsapp_click', 'inquiry_submitted', 'category_view')
  AND meta = '{}'::jsonb
  AND created_at BETWEEN now() - interval '5 minutes' AND now() + interval '5 minutes'
  AND (product_id IS NULL OR EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = analytics_events.product_id AND p.active
  ))
  AND (variant_id IS NULL OR EXISTS (
    SELECT 1 FROM public.product_variants v WHERE v.id = analytics_events.variant_id AND v.active
  ))
  AND (category_id IS NULL OR EXISTS (
    SELECT 1 FROM public.categories c WHERE c.id = analytics_events.category_id AND c.active
  ))
);

DROP POLICY IF EXISTS "public read images" ON public.product_images;

CREATE POLICY "read images of visible products"
ON public.product_images
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = product_images.product_id AND p.active
  )
);