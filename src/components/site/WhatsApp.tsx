import { WhatsappLogo } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/useSite";
import { whatsappLink } from "@/lib/pricing";
import { trackEvent } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function WhatsAppButton({
  message,
  className,
  size = "default",
  variant = "default",
  label = "اطلب عبر واتساب",
  productId,
  variantId,
}: {
  message: string;
  className?: string;
  size?: "default" | "sm" | "lg";
  variant?: "default" | "outline" | "secondary" | "link";
  label?: string;
  productId?: string;
  variantId?: string;
}) {
  const { data: settings } = useSettings();
  const href = whatsappLink(settings?.whatsapp || settings?.phone, message);

  return (
    <Button asChild size={size} variant={variant} className={cn("gap-2", className)}>
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        onClick={() =>
          trackEvent("whatsapp_click", { product_id: productId, variant_id: variantId })
        }
      >
        <WhatsappLogo className="size-4" />
        {label}
      </a>
    </Button>
  );
}

export function WhatsAppFab() {
  const { data: settings } = useSettings();
  const href = whatsappLink(
    settings?.whatsapp || settings?.phone,
    "مرحبًا، أود الاستفسار عن منتجاتكم.",
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="تواصل عبر واتساب"
      onClick={() => trackEvent("whatsapp_click")}
      className="fixed bottom-5 start-5 z-50 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-raised transition-transform duration-500 ease-brand hover:-translate-y-0.5 active:scale-[0.98]"
    >
      <WhatsappLogo className="size-6" />
    </a>
  );
}
