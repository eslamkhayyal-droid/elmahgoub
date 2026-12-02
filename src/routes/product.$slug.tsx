import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CaretLeft, Check } from "@phosphor-icons/react";
import { SiteShell } from "@/components/site/SiteShell";
import { MediaImage } from "@/components/site/MediaImage";
import { WhatsAppButton } from "@/components/site/WhatsApp";
import { ProductCard } from "@/components/site/ProductCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchProductBySlug, fetchSettings, trackEvent } from "@/lib/catalog";
import { useProducts, useSettings } from "@/hooks/useSite";
import {
  AVAILABILITY_LABEL,
  discountPercent,
  effectivePrice,
  formatPrice,
  pricesShown,
  publicVariants,
  variantLabel,
} from "@/lib/pricing";
import { cn } from "@/lib/utils";

const SITE = "https://elmahgoubdairy.com";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params, context }) => {
    try {
      const [product, settings] = await Promise.all([
        context.queryClient.ensureQueryData({
          queryKey: ["product", params.slug],
          queryFn: () => fetchProductBySlug(params.slug),
        }),
        context.queryClient.ensureQueryData({
          queryKey: ["site_settings"],
          queryFn: fetchSettings,
        }),
      ]);
      return { product, showPrices: pricesShown(settings, product) };
    } catch {
      return null;
    }
  },
  head: ({ params, loaderData }) => {
    const p = loaderData?.product;
    const url = `${SITE}/product/${params.slug}`;
    const name = p?.name ?? "منتج";
    const title = `${name} | المحجوب لمنتجات الألبان`;
    const desc = (
      p?.short_description ||
      p?.description ||
      `${name} من المحجوب لمنتجات الألبان. اختر الوزن المناسب واطلب مباشرة عبر واتساب.`
    ).slice(0, 160);
    const image = p?.product_images?.[0]?.image_url;
    const absImage = image && /^https:\/\//.test(image) ? image : undefined;
    const vs = p ? publicVariants(p) : [];
    const prices = vs.map((v) => effectivePrice(v)).filter((n) => n > 0);
    const ld: Record<string, unknown> = {
      "@context": "https://schema.org",
      "@type": "Product",
      name,
      description: desc,
      url,
      brand: { "@type": "Brand", name: "المحجوب لمنتجات الألبان" },
      ...(absImage ? { image: absImage } : {}),
      ...(prices.length && loaderData?.showPrices
        ? {
            offers: {
              "@type": "AggregateOffer",
              priceCurrency: "EGP",
              lowPrice: Math.min(...prices),
              highPrice: Math.max(...prices),
              offerCount: prices.length,
              availability: vs.some((v) => v.availability === "in_stock")
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            },
          }
        : {}),
    };
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        ...(absImage
          ? [
              { property: "og:image", content: absImage },
              { name: "twitter:image", content: absImage },
            ]
          : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [{ type: "application/ld+json", children: JSON.stringify(ld) }],
    };
  },
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { data: settings } = useSettings();
  const currency = settings?.currency ?? "جنيه";

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: () => fetchProductBySlug(slug),
  });

  const variants = useMemo(() => (product ? publicVariants(product) : []), [product]);
  const [variantId, setVariantId] = useState<string | null>(null);
  const selected = variants.find((v) => v.id === variantId) ?? variants[0] ?? null;

  useEffect(() => {
    if (product) trackEvent("product_view", { product_id: product.id });
  }, [product?.id]);

  const { data: all } = useProducts();
  const related = (all ?? [])
    .filter((p) => p.category_id === product?.category_id && p.id !== product?.id)
    .slice(0, 4);

  if (isLoading) {
    return (
      <SiteShell>
        <div className="container-page grid gap-8 py-10 md:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </SiteShell>
    );
  }

  if (!product) {
    return (
      <SiteShell>
        <div className="container-page py-20 text-center">
          <h1 className="text-2xl font-bold text-foreground">المنتج غير موجود</h1>
          <Button asChild className="mt-6">
            <Link to="/products">تصفح المنتجات</Link>
          </Button>
        </div>
      </SiteShell>
    );
  }

  const images = product.product_images ?? [];
  const cover = images[0]?.image_url ?? null;
  const showPrice = pricesShown(settings, product);
  const discount = selected && showPrice ? discountPercent(selected) : 0;

  const message = `مرحبًا، أود الاستفسار عن: ${product.name}${
    selected ? `، الوزن: ${variantLabel(selected)}` : ""
  }`;

  return (
    <SiteShell>
      <div className="pt-4">
        <div className="container-page flex items-center gap-2 py-4 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            الرئيسية
          </Link>
          <CaretLeft className="size-4 rotate-180" />
          <Link to="/products" className="hover:text-primary">
            المنتجات
          </Link>
          <CaretLeft className="size-4 rotate-180" />
          <span className="text-foreground">{product.name}</span>
        </div>
      </div>

      <div className="container-page grid gap-10 py-10 md:grid-cols-2">
        <Gallery images={images.map((i) => i.image_url)} alt={product.name} initial={cover} />

        <div className="space-y-5">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-muted-foreground">
              {product.categories?.name ?? ""}
            </span>
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{product.name}</h1>
            <div className="flex flex-wrap gap-2">
              {product.is_new && <Badge variant="secondary">جديد</Badge>}
              {product.is_best_seller && <Badge>الأكثر مبيعًا</Badge>}
              {discount > 0 && <Badge variant="destructive">خصم {discount}%</Badge>}
            </div>
            {product.short_description && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {product.short_description}
              </p>
            )}
          </div>

          {variants.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-foreground">اختر الوزن / الحجم</h2>
              <div className="flex flex-wrap gap-2">
                {variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantId(v.id)}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-sm font-semibold transition-colors",
                      selected?.id === v.id
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:border-primary/50",
                    )}
                  >
                    {variantLabel(v)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selected && (
            <div className="surface-card space-y-3 p-4">
              {!showPrice ? (
                <p className="text-lg font-bold text-primary">اتصل بنا لمعرفة السعر</p>
              ) : (
                <div className="flex items-end gap-3">
                  <span className="text-3xl font-bold text-primary">
                    {formatPrice(effectivePrice(selected), currency)}
                  </span>
                  {selected.old_price &&
                  Number(selected.old_price) > effectivePrice(selected) ? (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(selected.old_price, currency)}
                    </span>
                  ) : null}
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                الحالة:{" "}
                <span
                  className={cn(
                    "font-semibold",
                    selected.availability === "in_stock" ? "text-primary" : "text-destructive",
                  )}
                >
                  {AVAILABILITY_LABEL[selected.availability]}
                </span>
              </p>
              {selected.packaging && (
                <p className="text-sm text-muted-foreground">التغليف: {selected.packaging}</p>
              )}
              <div className="flex flex-wrap gap-2 pt-1">
                <WhatsAppButton
                  message={message}
                  productId={product.id}
                  variantId={selected.id}
                />
                <Button asChild variant="outline">
                  <Link to="/contact" search={{ product: product.slug }}>
                    استفسار أو شكوى
                  </Link>
                </Button>
              </div>
            </div>
          )}

          {product.description && (
            <Section title="الوصف">{product.description}</Section>
          )}
          {product.ingredients && <Section title="المكونات">{product.ingredients}</Section>}
          {product.nutrition && (
            <Section title="القيمة الغذائية">{product.nutrition}</Section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="container-page pb-16">
          <h2 className="mb-5 text-xl font-bold text-foreground">منتجات مشابهة</h2>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} currency={currency} />
            ))}
          </div>
        </section>
      )}
    </SiteShell>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h2 className="text-sm font-bold text-foreground">{title}</h2>
      <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
        {children}
      </p>
    </div>
  );
}

function Gallery({
  images,
  alt,
  initial,
}: {
  images: string[];
  alt: string;
  initial: string | null;
}) {
  const [current, setCurrent] = useState<string | null>(initial);
  const active = current ?? images[0] ?? null;

  return (
    <div className="space-y-3">
      <div className="aspect-square overflow-hidden rounded-2xl bg-secondary">
        <MediaImage src={active} alt={alt} className="size-full object-cover" eager />
      </div>
      {images.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {images.map((img) => (
            <button
              key={img}
              type="button"
              onClick={() => setCurrent(img)}
              className={cn(
                "relative size-16 overflow-hidden rounded-md border",
                active === img ? "border-primary" : "border-border",
              )}
            >
              <MediaImage src={img} alt={alt} className="size-full object-cover" />
              {active === img && (
                <Check className="absolute end-1 top-1 size-3.5 text-primary" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
