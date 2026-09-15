import { useCallback, useEffect, useRef, useState } from "react";
import { MediaImage } from "@/components/site/MediaImage";
import { cn } from "@/lib/utils";

/**
 * Auto-rotating hero slideshow with soft cross-fade + slow zoom.
 * Pauses on hover/touch, supports swipe, and respects reduced-motion.
 */
export function HeroSlider({
  slides,
  fallbackSrc,
  alt,
  interval = 5000,
  className,
}: {
  slides: string[];
  fallbackSrc?: string;
  alt: string;
  interval?: number;
  className?: string;
}) {
  const items = slides.filter(Boolean);
  const hasSlides = items.length > 0;
  const count = hasSlides ? items.length : 1;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count],
  );

  useEffect(() => {
    if (count < 2 || paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => window.clearInterval(id);
  }, [count, paused, interval]);

  return (
    <div
      className={cn("relative", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        setPaused(true);
        touchStart.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        setPaused(false);
        const start = touchStart.current;
        const end = e.changedTouches[0]?.clientX ?? null;
        touchStart.current = null;
        if (start == null || end == null) return;
        const delta = end - start;
        if (Math.abs(delta) < 40) return;
        go(index + (delta > 0 ? -1 : 1));
      }}
    >
      <div className="relative overflow-hidden rounded-sm border-4 border-card shadow-raised outline outline-1 outline-border">
        <div className="relative aspect-[4/3] w-full">
          {hasSlides ? (
            items.map((src, i) => (
              <div
                key={`${src}-${i}`}
                className={cn(
                  "absolute inset-0 transition-opacity duration-[900ms] ease-out",
                  i === index ? "opacity-100" : "pointer-events-none opacity-0",
                )}
                aria-hidden={i === index ? undefined : true}
              >
                <MediaImage
                  src={src}
                  alt={alt}
                  eager={i === 0}
                  className={cn(
                    "size-full object-cover",
                    i === index && "hero-kenburns",
                  )}
                />
              </div>
            ))
          ) : (
            <img
              src={fallbackSrc}
              alt={alt}
              width={1600}
              height={1200}
              className="size-full object-cover hero-kenburns"
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-foreground/25 via-transparent to-transparent" />
        </div>
      </div>

      <div className="hero-float pointer-events-none absolute -bottom-4 start-4 border border-gold/60 bg-card/95 px-4 py-3 shadow-raised backdrop-blur">
        <p className="text-[10px] font-bold text-gold">ختم المحجوب</p>
        <p className="font-display text-base font-bold text-primary">طازج يوميًا</p>
      </div>

      {count > 1 && (
        <div className="mt-7 flex justify-center gap-2">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`الصورة ${i + 1}`}
              aria-current={i === index}
              onClick={() => go(i)}
              className={cn(
                "h-2 rounded-full transition-all duration-300",
                i === index ? "w-7 bg-primary" : "w-2 bg-primary/25 hover:bg-primary/50",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
