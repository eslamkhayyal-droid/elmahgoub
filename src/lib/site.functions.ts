import { createServerFn } from "@tanstack/react-start";

// Visitors have no direct read access to the settings table. The storefront
// reads the single settings row through this function instead.
export const getPublicSettingsFn = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("site_settings")
    .select("*")
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("تعذّر تحميل إعدادات الموقع");
  return data;
});
