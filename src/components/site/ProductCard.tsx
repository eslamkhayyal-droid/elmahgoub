import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "./MediaImage";
import { cn } from "@/lib/utils";
import type { FullProduct } from "@/lib/catalog";
import { trackEvent } from "@/lib/catalog";
import {
  AVAILABILITY_LABEL,
  discountPercent,
  defaultVariant,
  effectivePrice,
  formatPrice,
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
      className="group flex flex-col overflow-hidden surface-card border-t-2 border-t-primary/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-raised"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream">
        <MediaImage
          src={cover}
          alt={product.name}
          className={cn(
            "size-full object-cover transition-transform duration-500 group-hover:scale-[1.06]",
            soldOut && "opacity-70 saturate-50",
          )}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-foreground/25 to-transparent" />

        <div className="absolute start-2 top-2 flex flex-col items-start gap-1 sm:start-3 sm:top-3">
          {product.is_new && (
            <Badge className="border-gold bg-gold/95 text-gold-foreground text-[10px] backdrop-blur sm:text-xs">
              جديد
            </Badge>
          )}
          {product.is_best_seller && (
            <Badge className="bg-primary/90 text-[10px] backdrop-blur sm:text-xs">
              الأكثر مبيعًا
            </Badge>
          )}
        </div>

        {discount > 0 && (
          <div className="absolute end-2 top-2 grid size-11 place-items-center rounded-full bg-destructive text-destructive-foreground shadow-raised sm:end-3 sm:top-3 sm:size-12">
            <span className="text-sm font-extrabold leading-none">{discount}%</span>
            <span className="text-[9px] font-semibold leading-none">خصم</span>
          </div>
        )}

        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-foreground/80 py-1.5 text-center text-[11px] font-semibold text-background backdrop-blur-sm sm:text-xs">
            {AVAILABILITY_LABEL[availability]}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
        <span className="truncate text-[10px] font-semibold text-muted-foreground sm:text-[11px]">
          {product.categories?.name ?? ""}
        </span>
        <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground sm:text-base">
          {product.name}
        </h3>

        {variants.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {variants.slice(0, 3).map((v) => (
              <span key={v.id} className="chip border-primary/15 bg-accent/45">
                {variantLabel(v)}
              </span>
            ))}
            {variants.length > 3 && <span className="chip border-primary/15 bg-accent/45">+{variants.length - 3}</span>}
          </div>
        )}

        <div className="mt-auto grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 pt-2">
          <div className="min-w-0">
            {product.price_hidden || from === null ? (
              <span className="text-sm font-bold text-primary">اتصل بنا لمعرفة السعر</span>
            ) : (
              <>
                <span className="block text-[10px] text-muted-foreground">ابتداءً من</span>
                <span className="flex flex-wrap items-baseline gap-1.5">
                  <span className="text-lg font-extrabold text-primary sm:text-xl">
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
          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
            عرض
            <ArrowLeft className="size-3.5 transition-transform duration-300 group-hover:-translate-x-1" />
          </span>
        </div>
      </div>
    </Link>
  );
}
