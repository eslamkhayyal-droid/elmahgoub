import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "./MediaImage";
import { cn } from "@/lib/utils";
import type { FullProduct } from "@/lib/catalog";
import { trackEvent } from "@/lib/catalog";
import { useSettings } from "@/hooks/useSite";
import {
  AVAILABILITY_LABEL,
  discountPercent,
  defaultVariant,
  effectivePrice,
  formatPrice,
  pricesShown,
  productAvailability,
  publicVariants,
  startingPrice,
  variantLabel,
} from "@/lib/pricing";

export function ProductCard({
  product,
  currency = "جنيه",
}: {
  product: FullProduct;
  currency?: string;
}) {
  const { data: settings, isPending: settingsPending } = useSettings();
  const showPrice = pricesShown(settings, product);
  const variants = publicVariants(product);
  const from = startingPrice(product);
  const availability = productAvailability(product);
  const def = defaultVariant(product);
  const discount = def ? discountPercent(def) : 0;
  const oldPrice = def && Number(def.old_price ?? 0) > effectivePrice(def)
    ? Number(def.old_price)
    : null;
  const cover = product.product_images?.[0]?.image_url ?? null;
  const soldOut = availability !== "in_stock";

  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      onClick={() => trackEvent("product_click", { product_id: product.id })}
      className="group flex flex-col overflow-hidden surface-card transition-transform duration-500 ease-brand hover:-translate-y-1 active:scale-[0.98]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
        <MediaImage
          src={cover}
          alt={product.name}
          className={cn(
            "size-full object-cover transition-transform duration-500 ease-brand group-hover:scale-105",
            soldOut && "opacity-70 saturate-50",
          )}
        />

        <div className="absolute start-2 top-2 flex flex-col items-start gap-1 sm:start-3 sm:top-3">
          {product.is_new && <Badge variant="secondary">جديد</Badge>}
          {product.is_best_seller && <Badge variant="secondary">الأكثر مبيعًا</Badge>}
        </div>

        {showPrice && discount > 0 && (
          <span className="absolute end-2 top-2 rounded-md bg-destructive px-2 py-1 text-xs font-bold text-destructive-foreground sm:end-3 sm:top-3">
            خصم {discount}%
          </span>
        )}

        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-foreground/80 py-1 text-center text-xs font-semibold text-background">
            {AVAILABILITY_LABEL[availability]}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <span className="truncate text-xs font-medium text-muted-foreground">
          {product.categories?.name ?? ""}
        </span>
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground sm:text-base">
          {product.name}
        </h3>

        {variants.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {variants.slice(0, 3).map((v) => (
              <span key={v.id} className="chip">
                {variantLabel(v)}
              </span>
            ))}
            {variants.length > 3 && <span className="chip">+{variants.length - 3}</span>}
          </div>
        )}

        <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 pt-2">
          <div className="min-w-0">
            {settingsPending ? null : !showPrice || from === null ? (
              <span className="text-sm font-semibold text-primary">اتصل بنا لمعرفة السعر</span>
            ) : (
              <>
                <span className="block text-xs text-muted-foreground">ابتداءً من</span>
                <span className="flex flex-wrap items-baseline gap-2">
                  <span className="text-lg font-bold text-foreground sm:text-xl">
                    {formatPrice(from, currency)}
                  </span>
                  {oldPrice !== null && (
                    <span className="text-xs text-muted-foreground line-through">
                      {formatPrice(oldPrice, currency)}
                    </span>
                  )}
                </span>
              </>
            )}
          </div>
          <ArrowLeft aria-hidden className="size-4 shrink-0 text-primary transition-transform duration-500 ease-brand group-hover:-translate-x-1" />
        </div>
      </div>
    </Link>
  );
}
