import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

/**
 * Resolves an image reference that is either a full URL or a path inside the
 * private "media" bucket, then renders it. Falls back to an elegant monogram
 * placeholder when nothing is set — never a third-party brand image.
 */
export function useMediaUrl(reference: string | null | undefined) {
  return useQuery({
    queryKey: ["media-url", reference],
    enabled: !!reference,
    staleTime: 45 * 60_000,
    queryFn: async () => {
      const ref = reference as string;
      if (/^(https?:)?\/\//.test(ref) || ref.startsWith("data:")) return ref;
      // Signed-in admins can read any file (e.g. complaint photos or images
      // not yet attached to a product). Visitors go through the public image
      // gateway, which only serves images the storefront displays.
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) {
        const { data } = await supabase.storage.from("media").createSignedUrl(ref, 3600);
        if (data?.signedUrl) return data.signedUrl;
      }
      return `/api/public/media?path=${encodeURIComponent(ref)}`;
    },
  });
}

export function MediaImage({
  src,
  alt,
  className,
  eager,
  fallbackLabel = "المحجوب",
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  eager?: boolean;
  fallbackLabel?: string;
}) {
  const { data: url } = useMediaUrl(src);

  if (!url) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-cream text-primary/25",
          className,
        )}
        aria-label={alt}
        role="img"
      >
        <span className="text-lg font-bold tracking-widest">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
