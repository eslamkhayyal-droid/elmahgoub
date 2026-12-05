import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { decodeImage, imageUploadSchema, validateImage } from "./security";

export const uploadAdminImageFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => imageUploadSchema.extend({ folder: z.string().regex(/^(branding|categories|products\/[a-f0-9-]{36})$/) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!allowed) throw new Error("غير مسموح بتنفيذ هذا الطلب");
    const { enforceRequestLimit } = await import("./request-limit.server");
    await enforceRequestLimit("admin-upload", 60, 3600, context.userId);
    const bytes = decodeImage(data.data_base64);
    const ext = validateImage(bytes, data.content_type, data.filename);
    const path = `${data.folder}/${crypto.randomUUID()}.${ext}`;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.storage.from("media").upload(path, bytes, { contentType: data.content_type, upsert: false });
    if (error) throw new Error("تعذّر رفع الصورة");
    return { path };
  });

// Private photos are returned as bytes, never as shareable signed URLs.
export const readAdminImageFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ path: z.string().max(300).regex(/^[a-zA-Z0-9/_-]+\.(jpg|jpeg|png|webp)$/) }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: allowed } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!allowed) throw new Error("غير مسموح بتنفيذ هذا الطلب");
    const { data: file, error } = await context.supabase.storage.from("media").download(data.path);
    if (error || !file) throw new Error("الصورة غير متاحة");
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = "";
    for (let i=0; i<bytes.length; i+=0x8000) binary += String.fromCharCode(...bytes.subarray(i,i+0x8000));
    return { url: `data:${file.type};base64,${btoa(binary)}` };
  });