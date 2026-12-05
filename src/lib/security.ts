import { z } from "zod";

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
};
export const imageUploadSchema = z.object({
  filename: z.string().min(1).max(200),
  content_type: z.enum(["image/jpeg", "image/png", "image/webp"]),
  data_base64: z.string().min(1).max(Math.ceil(MAX_IMAGE_BYTES * 4 / 3) + 4),
});

export function validateImage(bytes: Uint8Array, mime: string, filename: string) {
  const ext = filename.split(".").pop()?.toLowerCase();
  const expected = IMAGE_TYPES[mime];
  if (!expected || (ext !== expected && !(expected === "jpg" && ext === "jpeg"))) {
    throw new Error("الصور المسموحة: JPG أو PNG أو WebP");
  }
  if (!bytes.length || bytes.length > MAX_IMAGE_BYTES) throw new Error("حجم الصورة أكبر من 5 ميجابايت");
  const signature = mime === "image/jpeg"
    ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
    : mime === "image/png"
      ? [137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v)
      : new TextDecoder().decode(bytes.subarray(0,4)) === "RIFF" && new TextDecoder().decode(bytes.subarray(8,12)) === "WEBP";
  if (!signature) throw new Error("محتوى الملف لا يطابق نوع الصورة");
  return expected;
}

export function decodeImage(base64: string) {
  try { return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)); }
  catch { throw new Error("ملف الصورة غير صالح"); }
}

export const inquirySchema = z.object({
  customer_name: z.string().trim().min(1).max(200),
  phone: z.string().trim().regex(/^[+\d\s()-]{5,50}$/),
  kind: z.enum(["استفسار", "شكوى"]).default("استفسار"),
  email: z.string().max(200).email().nullable().optional(),
  governorate: z.string().max(100).nullable().optional(),
  message: z.string().max(5000).nullable().optional(),
  image_url: z.string().max(200).regex(/^complaints\/[a-f0-9-]{36}\.(jpg|png|webp)$/).nullable().optional(),
  items: z.array(z.object({
    product_id: z.string().uuid().nullable().optional(),
    variant_id: z.string().uuid().nullable().optional(),
    product_label: z.string().max(300).nullable().optional(),
    quantity: z.number().int().min(1).max(9999).default(1),
  })).max(50).default([]),
});

export function safeNotificationLink(link: string) {
  if (!link) return true;
  return link.startsWith("/") && !link.startsWith("//") && !/[\\\u0000-\u0020]/.test(link);
}