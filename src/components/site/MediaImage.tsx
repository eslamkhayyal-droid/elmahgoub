import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { readAdminImageFn } from "@/lib/media.functions";

/**
 * Resolves an image reference that is either a full URL or a path inside the
 * private "media" bucket, then renders it. Shows a pulsing placeholder until
 * the picture has loaded, and a quiet monogram when nothing is set.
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
        try { return (await readAdminImageFn({ data: { path: ref } })).url; }
        catch { /* Non-admin signed-in visitors still use the public gateway. */ }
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
  const { data: url, isPending } = useMediaUrl(src);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  // The picture may finish loading before React attaches onLoad.
  useEffect(() => {
    setLoaded(!!imgRef.current?.complete && (imgRef.current?.naturalWidth ?? 0) > 0);
  }, [url]);

  if (src && isPending) {
    return <div className={cn("animate-pulse bg-secondary", className)} aria-hidden />;
  }

  if (!url) {
    return (
      <div
        className={cn("flex items-center justify-center bg-secondary text-foreground/20", className)}
        aria-label={alt}
        role="img"
      >
        <span className="text-lg font-bold">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      ref={imgRef}
      src={url}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      onLoad={() => setLoaded(true)}
      className={cn(
        "bg-secondary transition-opacity duration-300",
        !loaded && "animate-pulse",
        className,
      )}
    />
  );
}
