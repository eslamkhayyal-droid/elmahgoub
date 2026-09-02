import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";

const SITE = "https://www.elmahgoubdairy.com";

const STATIC_PATHS = [
  { path: "/", priority: "1.0" },
  { path: "/products", priority: "0.9" },
  { path: "/categories", priority: "0.8" },
  { path: "/best-sellers", priority: "0.8" },
  { path: "/about", priority: "0.6" },
  { path: "/contact", priority: "0.6" },
];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const today = new Date().toISOString().slice(0, 10);
        const urls: string[] = STATIC_PATHS.map(
          (p) =>
            `<url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${p.priority}</priority></url>`,
        );

        try {
          const supabase = createClient(
            process.env["VITE_SUPABASE_URL"] ?? import.meta.env['VITE_SUPABASE_URL'],
            process.env["VITE_SUPABASE_PUBLISHABLE_KEY"] ??
              import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'],
            { auth: { persistSession: false } },
          );
          const { data } = await supabase
            .from("products")
            .select("slug, updated_at")
            .eq("active", true);
          for (const p of data ?? []) {
            const lastmod = p.updated_at
              ? new Date(p.updated_at as string).toISOString().slice(0, 10)
              : today;
            urls.push(
              `<url><loc>${SITE}/product/${encodeURIComponent(p.slug as string)}</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`,
            );
          }
        } catch {
          /* sitemap must still serve static pages */
        }

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
