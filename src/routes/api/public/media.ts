import { createFileRoute } from "@tanstack/react-router";

const SIGNED_URL_SECONDS = 3600;

/**
 * Public image gateway. The media bucket is private and visitors have no
 * storage access at all: this route hands out a short-lived link only for
 * files that the storefront actually displays (product, category, branding
 * and hero images). Anything else — e.g. complaint photos — returns 404.
 */
export const Route = createFileRoute("/api/public/media")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const path = new URL(request.url).searchParams.get("path") ?? "";
        if (!path || path.length > 300 || path.includes("..") || path.startsWith("/") || path.startsWith("complaints/")) {
          return new Response("Not found", { status: 404 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const [images, categories, settings] = await Promise.all([
          supabaseAdmin.from("product_images").select("id, products!inner(active)").eq("image_url", path).eq("products.active", true).limit(1),
          supabaseAdmin.from("categories").select("id").eq("image_url", path).eq("active", true).limit(1),
          supabaseAdmin.from("site_settings").select("logo_url, favicon_url, hero_content"),
        ]);

        const inSettings = (settings.data ?? []).some((s) => {
          if (s.logo_url === path || s.favicon_url === path) return true;
          const hero = s.hero_content;
          if (!hero || typeof hero !== "object" || Array.isArray(hero)) return false;
          if (hero["image_url"] === path) return true;
          const slides = hero["slides"];
          return Array.isArray(slides) && slides.includes(path);
        });

        const referenced =
          (images.data?.length ?? 0) > 0 || (categories.data?.length ?? 0) > 0 || inSettings;
        if (!referenced) return new Response("Not found", { status: 404 });

        const { data, error } = await supabaseAdmin.storage
          .from("media")
          .createSignedUrl(path, SIGNED_URL_SECONDS);
        if (error || !data?.signedUrl) return new Response("Not found", { status: 404 });

        return new Response(null, {
          status: 302,
          headers: {
            Location: data.signedUrl,
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
