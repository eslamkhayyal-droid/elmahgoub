import { createServerFn } from "@tanstack/react-start";
import { decodeImage, imageUploadSchema, inquirySchema, validateImage } from "./security";

export const MAX_COMPLAINT_IMAGE_BYTES = 5 * 1024 * 1024;
export const COMPLAINT_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
// Only files created by uploadComplaintImageFn may be attached to an inquiry.
export const COMPLAINT_IMAGE_PATH = /^complaints\/[a-f0-9-]{36}\.(jpg|png|webp)$/;

export const submitInquiryFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => inquirySchema.parse(data))
  .handler(async ({ data }) => {
    const { enforceRequestLimit } = await import("./request-limit.server");
    await enforceRequestLimit("inquiry", 5, 600);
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
    if (error) throw new Error("تعذّر إرسال الطلب؛ راجع البيانات وحاول مرة أخرى");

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
      if (itemsError) {
        await supabase.from("inquiries").delete().eq("id", inquiryId);
        throw new Error("تعذّر إرسال الطلب؛ راجع البيانات وحاول مرة أخرى");
      }
    }

    return { id: inquiryId };
  });

export const uploadComplaintImageFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => imageUploadSchema.parse(data))
  .handler(async ({ data }) => {
    const { enforceRequestLimit } = await import("./request-limit.server");
    await enforceRequestLimit("complaint-upload", 10, 3600);
    const bytes = decodeImage(data.data_base64);
    const ext = validateImage(bytes, data.content_type, data.filename);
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
