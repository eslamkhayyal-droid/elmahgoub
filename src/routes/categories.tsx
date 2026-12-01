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
      <div className="pt-4">
        <div className="container-page py-8">
          <p className="eyebrow">تصفح حسب القسم</p>
          <h1 className="mt-1 text-3xl font-bold text-foreground">أقسام منتجاتنا</h1>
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
              className="group overflow-hidden surface-card transition-transform duration-500 ease-brand hover:-translate-y-1 active:scale-[0.98]"
            >
              <MediaImage
                src={c.image_url}
                alt={c.name}
                className="aspect-[16/9] w-full object-cover"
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
