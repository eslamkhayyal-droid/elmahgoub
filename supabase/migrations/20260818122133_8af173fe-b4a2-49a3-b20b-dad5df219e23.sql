DROP POLICY "public read active categories" ON public.categories;
DROP POLICY "public read active products" ON public.products;
DROP POLICY "public read active variants" ON public.product_variants;

CREATE POLICY "anon read active categories" ON public.categories FOR SELECT TO anon USING (active);
CREATE POLICY "auth read categories" ON public.categories FOR SELECT TO authenticated USING (active OR public.has_role(auth.uid(),'admin'));

CREATE POLICY "anon read active products" ON public.products FOR SELECT TO anon USING (active);
CREATE POLICY "auth read products" ON public.products FOR SELECT TO authenticated USING (active OR public.has_role(auth.uid(),'admin'));

CREATE POLICY "anon read active variants" ON public.product_variants FOR SELECT TO anon USING (active);
CREATE POLICY "auth read variants" ON public.product_variants FOR SELECT TO authenticated USING (active OR public.has_role(auth.uid(),'admin'));

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;