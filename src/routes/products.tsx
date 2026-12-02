import { useMemo } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { SlidersHorizontal } from "@phosphor-icons/react";
import { SiteShell } from "@/components/site/SiteShell";
import { ProductCard } from "@/components/site/ProductCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories, useProducts, useSettings } from "@/hooks/useSite";
import { pricesShown, productAvailability, publicVariants, startingPrice } from "@/lib/pricing";

type Search = {
  q?: string | undefined;
  category?: string | undefined;
  availability?: string | undefined;
  badge?: string | undefined;
  sort?: string | undefined;
  max?: number | undefined;
};

export const Route = createFileRoute("/products")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    q: typeof search["q"] === "string" ? search["q"] : undefined,
    category: typeof search["category"] === "string" ? search["category"] : undefined,
    availability:
      typeof search["availability"] === "string" ? search["availability"] : undefined,
    badge: typeof search["badge"] === "string" ? search["badge"] : undefined,
    sort: typeof search["sort"] === "string" ? search["sort"] : undefined,
    max: search["max"] ? Number(search["max"]) : undefined,
  }),
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.elmahgoubdairy.com/products" }],
    meta: [
      { title: "المنتجات | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content:
          "تصفح كل منتجات المحجوب: زبادي، جبن، أرز بلبن، حلو، حلويات وكيك، قشطة، بأوزان وأسعار متعددة.",
      },
      { property: "og:title", content: "منتجات المحجوب لمنتجات الألبان" },
      {
        property: "og:description",
        content: "كتالوج كامل للمنتجات مع الأوزان والأسعار وحالة التوفر.",
      },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/products" });
  const { data: settings } = useSettings();
  const { data: categories } = useCategories();
  const { data: products, isLoading } = useProducts();

  const currency = settings?.currency ?? "جنيه";
  const showPrices = pricesShown(settings);

  const setParam = (key: keyof Search, value: string | undefined) =>
    navigate({
      search: (prev) => ({ ...prev, [key]: value && value !== "all" ? value : undefined }),
    });

  const filtered = useMemo(() => {
    let list = [...(products ?? [])];
    const q = (search.q ?? "").trim().toLowerCase();

    if (q) {
      list = list.filter((p) => {
        const haystack = [
          p.name,
          p.short_description,
          p.description,
          p.keywords,
          p.categories?.name,
          ...publicVariants(p).flatMap((v) => [v.sku, v.barcode]),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      });
    }
    if (search.category) list = list.filter((p) => p.categories?.slug === search.category);
    if (search.availability)
      list = list.filter((p) => productAvailability(p) === search.availability);
    if (search.badge === "new") list = list.filter((p) => p.is_new);
    if (search.badge === "best") list = list.filter((p) => p.is_best_seller);
    if (showPrices && search.max)
      list = list.filter((p) => (startingPrice(p) ?? Infinity) <= (search.max as number));

    const requested = search.sort ?? "newest";
    const sort = !showPrices && requested.startsWith("price_") ? "newest" : requested;
    list.sort((a, b) => {
      if (sort === "price_asc") return (startingPrice(a) ?? 0) - (startingPrice(b) ?? 0);
      if (sort === "price_desc") return (startingPrice(b) ?? 0) - (startingPrice(a) ?? 0);
      if (sort === "name") return a.name.localeCompare(b.name, "ar");
      if (sort === "best") return Number(b.is_best_seller) - Number(a.is_best_seller);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    return list;
  }, [products, search, showPrices]);

  return (
    <SiteShell>
      <div className="pt-4">
        <div className="container-page py-8">
          <p className="eyebrow">الكتالوج</p>
          <h1 className="mt-1 text-3xl font-bold text-foreground">المنتجات</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {showPrices
              ? "كل منتج متاح بأكثر من وزن وسعر، اختر ما يناسبك."
              : "كل منتج متاح بأكثر من وزن، اختر ما يناسبك واسألنا عن السعر."}
          </p>
        </div>
      </div>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-5 self-start surface-card p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <SlidersHorizontal className="size-4 text-primary" />
            تصفية النتائج
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="q">بحث</Label>
            <Input
              id="q"
              defaultValue={search.q ?? ""}
              placeholder="اسم المنتج أو الكود"
              onChange={(e) => setParam("q", e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label>القسم</Label>
            <Select
              value={search.category ?? "all"}
              onValueChange={(v) => setParam("category", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الأقسام</SelectItem>
                {(categories ?? []).map((c) => (
                  <SelectItem key={c.id} value={c.slug}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>حالة التوفر</Label>
            <Select
              value={search.availability ?? "all"}
              onValueChange={(v) => setParam("availability", v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="in_stock">متوفر</SelectItem>
                <SelectItem value="coming_soon">متوفر قريبًا</SelectItem>
                <SelectItem value="out_of_stock">غير متوفر</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>تمييز</Label>
            <Select value={search.badge ?? "all"} onValueChange={(v) => setParam("badge", v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">الكل</SelectItem>
                <SelectItem value="new">وصل حديثًا</SelectItem>
                <SelectItem value="best">الأكثر مبيعًا</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {showPrices && (
            <div className="space-y-1.5">
              <Label htmlFor="max">أقصى سعر ({currency})</Label>
              <Input
                id="max"
                type="number"
                min={0}
                defaultValue={search.max ?? ""}
                onChange={(e) => setParam("max", e.target.value || undefined)}
              />
            </div>
          )}

          <Button
            variant="outline"
            className="w-full"
            onClick={() => navigate({ search: {} })}
          >
            إعادة ضبط
          </Button>
        </aside>

        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {filtered.length} منتج
            </p>
            <div className="w-48">
              <Select
                value={
                  !showPrices && (search.sort ?? "").startsWith("price_")
                    ? "newest"
                    : (search.sort ?? "newest")
                }
                onValueChange={(v) => setParam("sort", v)}>
                <SelectTrigger aria-label="ترتيب">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="best">الأكثر مبيعًا</SelectItem>
                  <SelectItem value="newest">الأحدث</SelectItem>
                  {showPrices && (
                    <>
                      <SelectItem value="price_asc">السعر: من الأقل للأعلى</SelectItem>
                      <SelectItem value="price_desc">السعر: من الأعلى للأقل</SelectItem>
                    </>
                  )}
                  <SelectItem value="name">الاسم</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-72 w-full rounded-lg" />
              ))}
            </div>
          ) : filtered.length ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} currency={currency} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">
              لا توجد منتجات مطابقة لبحثك.
            </div>
          )}
        </section>
      </div>
    </SiteShell>
  );
}
