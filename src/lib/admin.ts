import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { Category, FullProduct, Product, SiteSettings, Variant } from "./catalog";

type Tables = Database["public"]["Tables"];

const PRODUCT_SELECT =
  "*, categories(id,name,slug), product_variants(*), product_images(*)";

function assertChanged<T>(data: T | null, action: string): asserts data is T {
  if (!data) {
    throw new Error(`لم يتم ${action}. تأكد أنك داخل بحساب مدير ثم حاول مرة أخرى.`);
  }
}

/* ---------------------------------- role --------------------------------- */

export async function fetchIsAdmin(userId: string) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  if (error) throw error;
  return (data ?? []).some((r) => r.role === "admin");
}


/* -------------------------------- products -------------------------------- */

export async function adminFetchProduct(id: string) {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return (data as unknown as FullProduct) ?? null;
}

export async function createProduct(values: Tables["products"]["Insert"]) {
  const { data, error } = await supabase
    .from("products")
    .insert(values)
    .select("*")
    .single();
  if (error) throw error;
  return data as Product;
}

export async function updateProduct(id: string, values: Tables["products"]["Update"]) {
  const { data, error } = await supabase
    .from("products")
    .update(values)
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  assertChanged(data, "تعديل المنتج");
}

export async function deleteProduct(id: string) {
  const { data, error } = await supabase
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  assertChanged(data, "حذف المنتج");
}

export async function duplicateProduct(product: FullProduct) {
  const copy = await createProduct({
    name: `${product.name} (نسخة)`,
    slug: `${product.slug}-copy-${Math.random().toString(36).slice(2, 7)}`,
    short_description: product.short_description,
    description: product.description,
    category_id: product.category_id,
    ingredients: product.ingredients,
    nutrition: product.nutrition,
    keywords: product.keywords,
    is_new: product.is_new,
    is_best_seller: product.is_best_seller,
    is_featured: product.is_featured,
    price_hidden: product.price_hidden,
    sort_order: product.sort_order,
    active: false,
  });

  const variants = product.product_variants ?? [];
  if (variants.length) {
    const { error } = await supabase.from("product_variants").insert(
      variants.map((v) => ({
        product_id: copy.id,
        weight_value: v.weight_value,
        weight_unit: v.weight_unit,
        price: v.price,
        old_price: v.old_price,
        discount_type: v.discount_type,
        discount_value: v.discount_value,
        sku: null,
        barcode: null,
        packaging: v.packaging,
        availability: v.availability,
        is_default: v.is_default,
        sort_order: v.sort_order,
        active: v.active,
      })),
    );
    if (error) throw error;
  }
  return copy;
}

/* -------------------------------- variants -------------------------------- */

export async function saveVariant(
  values: Tables["product_variants"]["Insert"] & { id?: string },
) {
  if (values.id) {
    const { id, ...rest } = values;
    const { data, error } = await supabase
      .from("product_variants")
      .update(rest)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    assertChanged(data, "تعديل الوزن");
    return id;
  }
  const { data, error } = await supabase
    .from("product_variants")
    .insert(values)
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function deleteVariant(id: string) {
  const { data, error } = await supabase
    .from("product_variants")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  assertChanged(data, "حذف الوزن");
}

export async function setDefaultVariant(productId: string, variantId: string) {
  const { data: cleared, error: e1 } = await supabase
    .from("product_variants")
    .update({ is_default: false })
    .eq("product_id", productId)
    .select("id");
  if (e1) throw e1;
  if (!cleared?.length) throw new Error("لم يتم تعديل الأوزان. تأكد أنك داخل بحساب مدير.");
  const { data, error: e2 } = await supabase
    .from("product_variants")
    .update({ is_default: true })
    .eq("id", variantId)
    .select("id")
    .maybeSingle();
  if (e2) throw e2;
  assertChanged(data, "تعيين الوزن الافتراضي");
}

export type VariantDraft = Partial<Variant> & { product_id: string };

/* --------------------------------- images --------------------------------- */

export async function uploadMedia(file: File, folder: string) {
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  return path;
}

export async function addProductImage(productId: string, imageUrl: string, isPrimary: boolean) {
  const { error } = await supabase.from("product_images").insert({
    product_id: productId,
    image_url: imageUrl,
    is_primary: isPrimary,
    sort_order: 0,
  });
  if (error) throw error;
}

export async function deleteProductImage(id: string) {
  const { data, error } = await supabase
    .from("product_images")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  assertChanged(data, "حذف الصورة");
}

export async function setPrimaryImage(productId: string, imageId: string) {
  const { error: e1 } = await supabase
    .from("product_images")
    .update({ is_primary: false })
    .eq("product_id", productId);
  if (e1) throw e1;
  const { data, error: e2 } = await supabase
    .from("product_images")
    .update({ is_primary: true })
    .eq("id", imageId)
    .select("id")
    .maybeSingle();
  if (e2) throw e2;
  assertChanged(data, "تعيين الصورة الرئيسية");
}

/* ------------------------------- categories ------------------------------- */

export async function saveCategory(values: Tables["categories"]["Insert"] & { id?: string }) {
  if (values.id) {
    const { id, ...rest } = values;
    const { data, error } = await supabase
      .from("categories")
      .update(rest)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    assertChanged(data, "تعديل القسم");
    return id;
  }
  const { data, error } = await supabase
    .from("categories")
    .insert(values)
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function deleteCategory(id: string) {
  const { data, error } = await supabase
    .from("categories")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  assertChanged(data, "حذف القسم");
}

export type { Category };

/* -------------------------------- inquiries ------------------------------- */

export type InquiryWithItems = Tables["inquiries"]["Row"] & {
  inquiry_items: Tables["inquiry_items"]["Row"][];
};

export async function fetchInquiries() {
  const { data, error } = await supabase
    .from("inquiries")
    .select("*, inquiry_items(*)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as InquiryWithItems[];
}

export async function updateInquiryStatus(id: string, status: string) {
  const { data, error } = await supabase
    .from("inquiries")
    .update({ status })
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  assertChanged(data, "تحديث حالة الطلب");
}

export async function deleteInquiry(id: string) {
  const { data, error } = await supabase
    .from("inquiries")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  assertChanged(data, "حذف الطلب");
}

export async function submitInquiry(
  values: Tables["inquiries"]["Insert"],
  items: { product_id?: string | null; variant_id?: string | null; product_label?: string | null; quantity: number }[] = [],
) {
  const { data, error } = await supabase
    .from("inquiries")
    .insert(values)
    .select("id")
    .single();
  if (error) throw error;
  if (items.length) {
    const { error: itemsError } = await supabase.from("inquiry_items").insert(
      items.map((i) => ({
        inquiry_id: data.id,
        product_id: i.product_id ?? null,
        variant_id: i.variant_id ?? null,
        product_label: i.product_label ?? null,
        quantity: i.quantity,
      })),
    );
    if (itemsError) throw itemsError;
  }
  return data.id;
}

/* -------------------------------- settings -------------------------------- */

export async function saveSettings(values: Tables["site_settings"]["Update"] & { id?: string }) {
  if (values.id) {
    const { id, ...rest } = values;
    const { data, error } = await supabase
      .from("site_settings")
      .update(rest)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    assertChanged(data, "حفظ الإعدادات");
    return id;
  }
  const { data, error } = await supabase
    .from("site_settings")
    .insert(values as Tables["site_settings"]["Insert"])
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export type { SiteSettings };

/* -------------------------------- analytics ------------------------------- */

export async function fetchAnalyticsSummary() {
  const { data, error } = await supabase
    .from("analytics_events")
    .select("event_type, product_id, created_at")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw error;
  return data ?? [];
}
