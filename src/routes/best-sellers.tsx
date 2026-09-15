import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { ProductCard } from "@/components/site/ProductCard";
import { useProducts, useSettings } from "@/hooks/useSite";

export const Route = createFileRoute("/best-sellers")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.elmahgoubdairy.com/best-sellers" }],
    meta: [
      { title: "الأكثر مبيعًا | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content: "أكثر منتجات المحجوب طلبًا من عملائنا — زبادي وجبن وقشطة وحلويات طازجة.",
      },
      { property: "og:title", content: "الأكثر مبيعًا — المحجوب لمنتجات الألبان" },
      { property: "og:description", content: "تعرف على المنتجات الأكثر طلبًا لدى عملائنا." },
    ],
  }),
  component: BestSellersPage,
});

function BestSellersPage() {
  const { data: products } = useProducts();
  const { data: settings } = useSettings();
  const items = (products ?? []).filter((p) => p.is_best_seller);

  return (
    <SiteShell>
      <div className="page-banner">
        <div className="container-page py-8">
          <p className="eyebrow brand-rule"><span className="brand-rule-before" />اختيارات عملائنا</p>
          <h1 className="mt-1 text-4xl font-bold text-primary">الأكثر مبيعًا</h1>
        </div>
      </div>

      <div className="container-page section-y">
        {items.length ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} currency={settings?.currency ?? "جنيه"} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
            لم يتم تحديد منتجات كأكثر مبيعًا بعد.
          </p>
        )}
      </div>
    </SiteShell>
  );
}
