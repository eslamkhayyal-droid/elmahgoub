import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const MAX_COMPLAINT_IMAGE_BYTES = 5 * 1024 * 1024;
export const COMPLAINT_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
// Only files created by uploadComplaintImageFn may be attached to an inquiry.
export const COMPLAINT_IMAGE_PATH = /^complaints\/[a-f0-9-]{36}\.(jpg|png|webp)$/;

const itemSchema = z.object({
  product_id: z.string().uuid().nullable().optional(),
  variant_id: z.string().uuid().nullable().optional(),
  product_label: z.string().max(300).nullable().optional(),
  quantity: z.number().int().min(1).max(9999).default(1),
});

const payloadSchema = z.object({
  customer_name: z.string().min(1).max(200),
  phone: z.string().min(1).max(50),
  kind: z.string().max(50).default("استفسار"),
  email: z.string().max(200).nullable().optional(),
  governorate: z.string().max(100).nullable().optional(),
  message: z.string().max(5000).nullable().optional(),
  image_url: z
    .string()
    .max(200)
    .regex(COMPLAINT_IMAGE_PATH)
    .nullable()
    .optional(),
  items: z.array(itemSchema).max(50).default([]),
});

export const submitInquiryFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => payloadSchema.parse(data))
  .handler(async ({ data }) => {
    // Guests have no direct write access to these tables: the only way in is
    // this validated function, which writes with the server-side client.
    const { supabaseAdmin: supabase } = await import("@/integrations/supabase/client.server");

    const { items, ...values } = data;

    // Guests can insert but not read inquiries, so we generate the id here and
    // avoid RETURNING (which would require a SELECT policy).
    const inquiryId = crypto.randomUUID();

    const { error } = await supabase.from("inquiries").insert({
      id: inquiryId,
      customer_name: values.customer_name,
      phone: values.phone,
      kind: values.kind,
      email: values.email ?? null,
      governorate: values.governorate ?? null,
      message: values.message ?? null,
      image_url: values.image_url ?? null,
    });
    if (error) throw new Error(error.message);

    if (items.length) {
      const { error: itemsError } = await supabase.from("inquiry_items").insert(
        items.map((i) => ({
          inquiry_id: inquiryId,
          product_id: i.product_id ?? null,
          variant_id: i.variant_id ?? null,
          product_label: i.product_label ?? null,
          quantity: i.quantity ?? 1,
        })),
      );
      if (itemsError) throw new Error(itemsError.message);
    }

    return { id: inquiryId };
  });

const uploadSchema = z.object({
  content_type: z.string().refine((t) => t in COMPLAINT_IMAGE_TYPES, "نوع الصورة غير مدعوم"),
  // base64 is ~4/3 of the binary size
  data_base64: z
    .string()
    .min(1)
    .max(Math.ceil((MAX_COMPLAINT_IMAGE_BYTES * 4) / 3) + 4, "حجم الصورة أكبر من 5 ميجابايت"),
});

export const uploadComplaintImageFn = createServerFn({ method: "POST" })
  .validator((data: unknown) => uploadSchema.parse(data))
  .handler(async ({ data }) => {
    let bytes: Uint8Array;
    try {
      const bin = atob(data.data_base64);
      bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } catch {
      throw new Error("ملف الصورة غير صالح");
    }
    if (bytes.length === 0 || bytes.length > MAX_COMPLAINT_IMAGE_BYTES) {
      throw new Error("حجم الصورة أكبر من 5 ميجابايت");
    }

    const ext = COMPLAINT_IMAGE_TYPES[data.content_type]!;
    const path = `complaints/${crypto.randomUUID()}.${ext}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage.from("media").upload(path, bytes, {
      contentType: data.content_type,
      cacheControl: "3600",
      upsert: false,
    });
    if (error) throw new Error("تعذّر رفع الصورة");
    return { path };
  });
