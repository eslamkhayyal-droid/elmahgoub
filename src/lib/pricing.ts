import type { Availability, FullProduct, Variant } from "./catalog";

export const UNITS = ["جم", "كجم", "مل", "لتر", "قطعة", "علبة"] as const;

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  in_stock: "متوفر",
  out_of_stock: "غير متوفر",
  coming_soon: "متوفر قريبًا",
};

export const INQUIRY_STATUSES = [
  "جديد",
  "قيد المراجعة",
  "تم التواصل",
  "مكتمل",
  "ملغي",
] as const;

export const GOVERNORATES = [
  "القاهرة",
  "الجيزة",
  "الإسكندرية",
  "القليوبية",
  "الدقهلية",
  "الشرقية",
  "الغربية",
  "المنوفية",
  "البحيرة",
  "كفر الشيخ",
  "دمياط",
  "بورسعيد",
  "الإسماعيلية",
  "السويس",
  "الفيوم",
  "بني سويف",
  "المنيا",
  "أسيوط",
  "سوهاج",
  "قنا",
  "الأقصر",
  "أسوان",
  "البحر الأحمر",
  "مطروح",
  "شمال سيناء",
  "جنوب سيناء",
  "الوادي الجديد",
];

const arNum = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

export function formatNumber(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return arNum.format(Number.isFinite(n) ? n : 0);
}

export function formatPrice(value: number | string | null | undefined, currency = "جنيه") {
  return `${formatNumber(value)} ${currency}`;
}

export function variantLabel(v: Pick<Variant, "weight_value" | "weight_unit">) {
  return `${formatNumber(v.weight_value)} ${v.weight_unit}`;
}

/** Effective price after an explicit discount, falling back to the stored price. */
export function effectivePrice(v: Variant) {
  const price = Number(v.price ?? 0);
  const dv = Number(v.discount_value ?? 0);
  if (!v.discount_type || !dv) return price;
  if (v.discount_type === "percent") return Math.max(0, price - (price * dv) / 100);
  return Math.max(0, price - dv);
}

/** Percentage saved vs. old price (or explicit discount). Returns 0 when none. */
export function discountPercent(v: Variant) {
  const price = effectivePrice(v);
  const old = Number(v.old_price ?? 0);
  if (old > price && old > 0) return Math.round(((old - price) / old) * 100);
  if (v.discount_type === "percent" && v.discount_value) return Math.round(Number(v.discount_value));
  if (v.discount_type === "amount" && v.discount_value && Number(v.price) > 0)
    return Math.round((Number(v.discount_value) / Number(v.price)) * 100);
  return 0;
}

/**
 * Prices are public only when the site-wide switch is on and the product does
 * not hide its own. Unloaded settings count as hidden so a price never flashes.
 */
export function pricesShown(
  settings: { show_prices?: boolean | null } | null | undefined,
  product?: { price_hidden?: boolean | null } | null,
) {
  if (!settings || settings.show_prices === false) return false;
  return !product?.price_hidden;
}

export function publicVariants(p: Pick<FullProduct, "product_variants">) {
  return (p.product_variants ?? []).filter((v) => v.active);
}

export function defaultVariant(p: Pick<FullProduct, "product_variants">) {
  const vs = publicVariants(p);
  return vs.find((v) => v.is_default) ?? vs[0] ?? null;
}

export function startingPrice(p: Pick<FullProduct, "product_variants">) {
  const vs = publicVariants(p);
  if (!vs.length) return null;
  return Math.min(...vs.map(effectivePrice));
}

export function productAvailability(p: Pick<FullProduct, "product_variants">): Availability {
  const vs = publicVariants(p);
  if (vs.some((v) => v.availability === "in_stock")) return "in_stock";
  if (vs.some((v) => v.availability === "coming_soon")) return "coming_soon";
  return "out_of_stock";
}

export function whatsappLink(number: string | null | undefined, message: string) {
  const digits = (number ?? "").replace(/\D/g, "");
  const base = digits ? `https://wa.me/${digits}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function slugify(input: string) {
  return (
    input
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || `item-${Date.now()}`
  );
}
