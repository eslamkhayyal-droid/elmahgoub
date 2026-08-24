import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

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
  image_url: z.string().max(500).nullable().optional(),
  items: z.array(itemSchema).max(50).default([]),
});

export const submitInquiryFn = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => payloadSchema.parse(data))
  .handler(async ({ data }) => {
    console.log("[inquiry] handler start");
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    
    const supabase = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
            h.delete("Authorization");
          }
          h.set("apikey", key);
          console.log("[inquiry] req", String((input as Request).url ?? input), init?.method, JSON.stringify([...h.entries()].map(([k2, v]) => [k2, k2.toLowerCase().includes("auth") ? v.slice(0, 20) : v])), typeof init?.body === "string" ? init.body : "");
          return fetch(input, { ...init, headers: h });
        },
      },
    });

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
