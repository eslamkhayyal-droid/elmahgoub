import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";
import { MediaImage } from "@/components/site/MediaImage";
import { useCategories, useProducts } from "@/hooks/useSite";

export const Route = createFileRoute("/categories")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.elmahgoubdairy.com/categories" }],
    meta: [
      { title: "أقسام المنتجات | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content:
          "أقسام منتجات المحجوب: زبادي، جبن، ارز بلبن، حلو، حلويات وكيك، قشطة ومنتجات أخرى.",
      },
      { property: "og:title", content: "أقسام منتجات المحجوب" },
      {
        property: "og:description",
        content: "تصفح منتجاتنا حسب القسم واختر الوزن المناسب لك.",
      },
    ],
  }),
  component: CategoriesPage,
});

function CategoriesPage() {
  const { data: categories } = useCategories();
  const { data: products } = useProducts();

  return (
    <SiteShell>
      <div className="page-banner">
        <div className="container-page py-8">
          <p className="eyebrow brand-rule"><span className="brand-rule-before" />تصفح حسب القسم</p>
          <h1 className="mt-1 text-4xl font-bold text-primary">أقسام منتجاتنا</h1>
        </div>
      </div>

      <div className="container-page section-y grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(categories ?? []).map((c) => {
          const count = (products ?? []).filter((p) => p.category_id === c.id).length;
          return (
            <Link
              key={c.id}
              to="/products"
              search={{ category: c.slug }}
              className="group overflow-hidden surface-card border-t-2 border-t-primary/70 transition-all hover:-translate-y-0.5 hover:shadow-raised"
            >
              <MediaImage
                src={c.image_url}
                alt={c.name}
                className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="p-5">
                <h2 className="text-lg font-bold text-foreground">{c.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{count} منتج</span>
                  <span className="font-semibold text-primary group-hover:underline">
                    عرض القسم
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </SiteShell>
  );
}
