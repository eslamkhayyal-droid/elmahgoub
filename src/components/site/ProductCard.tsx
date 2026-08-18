import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "./MediaImage";
import type { FullProduct } from "@/lib/catalog";
import { trackEvent } from "@/lib/catalog";
import {
  AVAILABILITY_LABEL,
  discountPercent,
  defaultVariant,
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
  const cover = product.product_images?.[0]?.image_url ?? null;

  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      onClick={() => trackEvent("product_click", { product_id: product.id })}
      className="group flex flex-col overflow-hidden surface-card transition-shadow hover:shadow-raised"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream">
        <MediaImage
          src={cover}
          alt={product.name}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute start-3 top-3 flex flex-col items-start gap-1.5">
          {product.is_new && <Badge className="bg-gold text-gold-foreground">جديد</Badge>}
          {product.is_best_seller && <Badge>الأكثر مبيعًا</Badge>}
          {discount > 0 && (
            <Badge variant="destructive">خصم {discount}%</Badge>
          )}
        </div>
        {availability !== "in_stock" && (
          <span className="absolute inset-x-0 bottom-0 bg-foreground/75 py-1.5 text-center text-xs font-semibold text-background">
            {AVAILABILITY_LABEL[availability]}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-[11px] font-semibold text-muted-foreground">
          {product.categories?.name ?? ""}
        </span>
        <h3 className="text-base font-bold leading-tight text-foreground">{product.name}</h3>

        {variants.length > 0 && (
          <p className="text-xs text-muted-foreground">
            {variants
              .slice(0, 3)
              .map((v) => variantLabel(v))
              .join(" / ")}
            {variants.length > 3 ? " …" : ""}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between pt-2">
          {product.price_hidden || from === null ? (
            <span className="text-sm font-bold text-primary">اتصل بنا لمعرفة السعر</span>
          ) : (
            <span className="text-sm text-muted-foreground">
              ابتداءً من{" "}
              <span className="text-lg font-bold text-primary">
                {formatPrice(from, currency)}
              </span>
            </span>
          )}
          <span className="text-xs font-semibold text-primary group-hover:underline">
            عرض المنتج
          </span>
        </div>
      </div>
    </Link>
  );
}
