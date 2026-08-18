import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

export type Availability = Database["public"]["Enums"]["availability_status"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type Product = Database["public"]["Tables"]["products"]["Row"];
export type Variant = Database["public"]["Tables"]["product_variants"]["Row"];
export type ProductImage = Database["public"]["Tables"]["product_images"]["Row"];
export type SiteSettings = Database["public"]["Tables"]["site_settings"]["Row"];
export type Inquiry = Database["public"]["Tables"]["inquiries"]["Row"];

export type FullProduct = Product & {
  categories: Pick<Category, "id" | "name" | "slug"> | null;
  product_variants: Variant[];
  product_images: ProductImage[];
};

const PRODUCT_SELECT =
  "*, categories(id,name,slug), product_variants(*), product_images(*)";

function normalize(rows: FullProduct[]): FullProduct[] {
  return rows.map((p) => ({
    ...p,
    product_variants: [...(p.product_variants ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    ),
    product_images: [...(p.product_images ?? [])].sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
    ),
  }));
}

export async function fetchCategories(includeInactive = false) {
  let q = supabase.from("categories").select("*").order("sort_order");
  if (!includeInactive) q = q.eq("active", true);
  const { data, error } = await q;
  if (error) throw error;
  return data as Category[];
}

export async function fetchProducts(opts?: { includeInactive?: boolean }) {
  let q = supabase.from("products").select(PRODUCT_SELECT).order("sort_order");
  if (!opts?.includeInactive) q = q.eq("active", true);
  const { data, error } = await q;
  if (error) throw error;
  return normalize((data ?? []) as unknown as FullProduct[]);
}

export async function fetchProductBySlug(slug: string) {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return normalize([data as unknown as FullProduct])[0];
}

export async function fetchSettings() {
  const { data, error } = await supabase
    .from("site_settings")
    .select("*")
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data as SiteSettings | null;
}

export type EventType =
  | "product_view"
  | "product_click"
  | "whatsapp_click"
  | "inquiry_submitted"
  | "category_view";

export async function trackEvent(
  event_type: EventType,
  payload: {
    product_id?: string | null | undefined;
    variant_id?: string | null | undefined;
    category_id?: string | null | undefined;
  } = {},
) {
  try {
    await supabase.from("analytics_events").insert({
      event_type,
      product_id: payload.product_id ?? null,
      variant_id: payload.variant_id ?? null,
      category_id: payload.category_id ?? null,
    });
  } catch {
    /* analytics must never break the UI */
  }
}
