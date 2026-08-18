CREATE TYPE public.app_role AS ENUM ('admin','editor','user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE POLICY "users read own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "admins manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read active categories" ON public.categories FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage categories" ON public.categories FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER categories_updated BEFORE UPDATE ON public.categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text,
  description text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  ingredients text,
  nutrition text,
  specifications jsonb NOT NULL DEFAULT '{}'::jsonb,
  keywords text,
  is_new boolean NOT NULL DEFAULT false,
  is_best_seller boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  price_hidden boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read active products" ON public.products FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage products" ON public.products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER products_updated BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX products_category_idx ON public.products(category_id);

CREATE TYPE public.availability_status AS ENUM ('in_stock','out_of_stock','coming_soon');

CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  weight_value numeric NOT NULL,
  weight_unit text NOT NULL DEFAULT 'جم',
  price numeric NOT NULL DEFAULT 0,
  old_price numeric,
  discount_type text,
  discount_value numeric,
  sku text,
  barcode text,
  packaging text,
  availability public.availability_status NOT NULL DEFAULT 'in_stock',
  is_default boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_variants TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT ALL ON public.product_variants TO service_role;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read active variants" ON public.product_variants FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage variants" ON public.product_variants FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER variants_updated BEFORE UPDATE ON public.product_variants FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX variants_product_idx ON public.product_variants(product_id);

CREATE TABLE public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  alt_text text,
  is_primary boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_images TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_images TO authenticated;
GRANT ALL ON public.product_images TO service_role;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read images" ON public.product_images FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins manage images" ON public.product_images FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE INDEX images_product_idx ON public.product_images(product_id);

CREATE TABLE public.inquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  company_name text,
  phone text NOT NULL,
  whatsapp text,
  email text,
  governorate text,
  message text,
  status text NOT NULL DEFAULT 'جديد',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.inquiries TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inquiries TO authenticated;
GRANT ALL ON public.inquiries TO service_role;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can submit inquiry" ON public.inquiries FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admins read inquiries" ON public.inquiries FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update inquiries" ON public.inquiries FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete inquiries" ON public.inquiries FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER inquiries_updated BEFORE UPDATE ON public.inquiries FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.inquiry_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_id uuid NOT NULL REFERENCES public.inquiries(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_label text,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.inquiry_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inquiry_items TO authenticated;
GRANT ALL ON public.inquiry_items TO service_role;
ALTER TABLE public.inquiry_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can add inquiry items" ON public.inquiry_items FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admins manage inquiry items" ON public.inquiry_items FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL DEFAULT 'المحجوب لمنتجات الألبان',
  company_name_en text NOT NULL DEFAULT 'Al Mahgoub Dairy Products',
  logo_url text,
  favicon_url text,
  phone text,
  whatsapp text,
  email text,
  address text,
  working_hours text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  currency text NOT NULL DEFAULT 'جنيه',
  show_prices boolean NOT NULL DEFAULT true,
  hero_content jsonb NOT NULL DEFAULT '{}'::jsonb,
  stats jsonb NOT NULL DEFAULT '[]'::jsonb,
  about_content text,
  footer_text text,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon;
GRANT SELECT, INSERT, UPDATE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admins manage settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER settings_updated BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  category_id uuid REFERENCES public.categories(id) ON DELETE CASCADE,
  meta jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.analytics_events TO anon;
GRANT SELECT, INSERT ON public.analytics_events TO authenticated;
GRANT ALL ON public.analytics_events TO service_role;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anyone can record events" ON public.analytics_events FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admins read events" ON public.analytics_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE INDEX events_product_idx ON public.analytics_events(product_id);
CREATE INDEX events_type_idx ON public.analytics_events(event_type);

CREATE POLICY "auth read media" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'media');
CREATE POLICY "admins upload media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'media' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins update media" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'media' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "admins delete media" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'media' AND public.has_role(auth.uid(),'admin'));

INSERT INTO public.site_settings (phone, whatsapp, email, address, working_hours, social_links, hero_content, stats, about_content, footer_text)
VALUES (
  '', '', '', '', 'السبت - الخميس: 8 ص - 6 م',
  '{"facebook":"","instagram":"","tiktok":""}'::jsonb,
  '{"headline":"جودة الألبان التي تثق بها","subheadline":"منتجات ألبان وحلويات طازجة تُصنع يوميًا بخبرة مصرية أصيلة، من المزرعة إلى مائدتك.","primary_cta":"تصفح المنتجات","secondary_cta":"تواصل معنا","image_url":""}'::jsonb,
  '[]'::jsonb,
  'المحجوب لمنتجات الألبان شركة مصرية متخصصة في تصنيع منتجات الألبان والحلويات الطازجة. (هذا النص قابل للتعديل من لوحة التحكم)',
  'المحجوب لمنتجات الألبان — جميع الحقوق محفوظة'
);

INSERT INTO public.categories (name, slug, description, sort_order) VALUES
 ('زبادي','yogurt','زبادي طازج يوميًا بأحجام متعددة',1),
 ('جبن','cheese','تشكيلة أجبان بيضاء وفيتا وأنواع أخرى',2),
 ('ارز بلبن','rice-pudding','أرز بلبن على الطريقة المصرية',3),
 ('حلو','sweets','أطباق الحلو التقليدية',4),
 ('حلويات وكيك','desserts-cakes','كيك وحلويات متنوعة',5),
 ('قشطة','cream','قشطة طازجة عالية الجودة',6),
 ('منتجات أخرى','other','منتجات إضافية متنوعة',7);

INSERT INTO public.products (name, slug, short_description, description, category_id, ingredients, is_new, is_best_seller, is_featured, sort_order)
SELECT v.name, v.slug, v.sd, v.d, c.id, v.ing, v.isnew, v.isbest, v.isfeat, v.so
FROM (VALUES
 ('زبادي طبيعي','zabady-tabiei','زبادي طبيعي طازج بدون إضافات','زبادي طبيعي كامل الدسم يُحضّر يوميًا من لبن طازج.','yogurt','لبن بقري طازج، خمائر زبادي', false, true, true, 1),
 ('زبادي بالفواكه','zabady-fawakeh','زبادي بنكهات الفواكه الطبيعية','زبادي كريمي بنكهات الفراولة والخوخ.','yogurt','لبن، سكر، مركزات فواكه', true, false, false, 2),
 ('جبنة بيضاء','gebna-baida','جبنة بيضاء طرية','جبنة بيضاء طرية مملحة قليلًا تصلح للإفطار.','cheese','لبن، ملح، منفحة', false, true, true, 3),
 ('جبنة فيتا','gebna-feta','جبنة فيتا كريمية','جبنة فيتا غنية بالنكهة.','cheese','لبن، ملح، منفحة', false, false, false, 4),
 ('أرز بلبن سادة','roz-belaban-sada','أرز بلبن كريمي سادة','أرز بلبن مطهو ببطء بلبن طازج.','rice-pudding','أرز، لبن، سكر', false, true, false, 5),
 ('أرز بلبن بالمكسرات','roz-belaban-mokassarat','أرز بلبن بالمكسرات','أرز بلبن مغطى بالمكسرات المحمصة.','rice-pudding','أرز، لبن، سكر، مكسرات', true, false, false, 6),
 ('مهلبية','mahalabia','مهلبية ناعمة','حلو تقليدي بقوام ناعم.','sweets','لبن، نشا، سكر', false, false, false, 7),
 ('كيك منزلي','cake-manzely','كيك طازج','كيك إسفنجي طازج يوميًا.','desserts-cakes','دقيق، بيض، سكر، زبدة', true, false, true, 8),
 ('قشطة طازجة','eshta-tazga','قشطة طبيعية','قشطة طازجة كثيفة القوام.','cream','قشدة لبن طازجة', false, true, false, 9),
 ('لبن رايب','laban-rayeb','لبن رايب طازج','لبن رايب تقليدي.','other','لبن طازج', false, false, false, 10)
) AS v(name,slug,sd,d,cat,ing,isnew,isbest,isfeat,so)
JOIN public.categories c ON c.slug = v.cat;

INSERT INTO public.product_variants (product_id, weight_value, weight_unit, price, old_price, sku, availability, is_default, sort_order)
SELECT p.id, v.wv, v.wu, v.pr, v.op, v.sku, v.av::public.availability_status, v.def, v.so
FROM public.products p
JOIN (VALUES
 ('zabady-tabiei',105,'جم',15,NULL,'ZB-105','in_stock',true,1),
 ('zabady-tabiei',170,'جم',22,25,'ZB-170','in_stock',false,2),
 ('zabady-tabiei',1,'كجم',75,NULL,'ZB-1K','out_of_stock',false,3),
 ('zabady-fawakeh',105,'جم',18,NULL,'ZF-105','in_stock',true,1),
 ('zabady-fawakeh',170,'جم',26,NULL,'ZF-170','in_stock',false,2),
 ('gebna-baida',250,'جم',45,NULL,'GB-250','in_stock',true,1),
 ('gebna-baida',500,'جم',85,95,'GB-500','in_stock',false,2),
 ('gebna-baida',1,'كجم',160,NULL,'GB-1K','in_stock',false,3),
 ('gebna-feta',250,'جم',50,NULL,'GF-250','in_stock',true,1),
 ('gebna-feta',500,'جم',95,NULL,'GF-500','in_stock',false,2),
 ('gebna-feta',1,'كجم',180,NULL,'GF-1K','coming_soon',false,3),
 ('roz-belaban-sada',200,'جم',20,NULL,'RS-200','in_stock',true,1),
 ('roz-belaban-sada',400,'جم',35,NULL,'RS-400','in_stock',false,2),
 ('roz-belaban-mokassarat',200,'جم',28,NULL,'RM-200','in_stock',true,1),
 ('roz-belaban-mokassarat',400,'جم',50,60,'RM-400','in_stock',false,2),
 ('mahalabia',200,'جم',18,NULL,'MH-200','in_stock',true,1),
 ('cake-manzely',1,'قطعة',35,NULL,'CK-1','in_stock',true,1),
 ('cake-manzely',1,'كجم',220,NULL,'CK-1K','in_stock',false,2),
 ('eshta-tazga',250,'جم',60,NULL,'QT-250','in_stock',true,1),
 ('eshta-tazga',500,'جم',115,NULL,'QT-500','in_stock',false,2),
 ('laban-rayeb',500,'مل',15,NULL,'LR-500','in_stock',true,1),
 ('laban-rayeb',1,'لتر',28,NULL,'LR-1L','in_stock',false,2)
) AS v(slug,wv,wu,pr,op,sku,av,def,so) ON v.slug = p.slug;