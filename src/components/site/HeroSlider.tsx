import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "@phosphor-icons/react";
import { MediaImage } from "@/components/site/MediaImage";
import { cn } from "@/lib/utils";

/**
 * Hero slideshow with a soft cross-fade and slow zoom. It advances on a timer
 * only while "playing": a visible button stops it, and it never starts for
 * visitors who prefer reduced motion. Supports swipe on touch screens.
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
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const touchStart = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count],
  );

  // Decided after mount: the server cannot read the visitor's motion setting.
  useEffect(() => {
    setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (count < 2 || !playing || hovered) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => window.clearInterval(id);
  }, [count, playing, hovered, interval]);

  return (
    <div
      className={cn("relative", className)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        const end = e.changedTouches[0]?.clientX ?? null;
        touchStart.current = null;
        if (start == null || end == null) return;
        const delta = end - start;
        if (Math.abs(delta) < 40) return;
        go(index + (delta > 0 ? -1 : 1));
      }}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-secondary">
        {hasSlides ? (
          items.map((src, i) => (
            <div
              key={`${src}-${i}`}
              className={cn(
                "absolute inset-0 transition-opacity duration-700 ease-brand",
                i === index ? "opacity-100" : "pointer-events-none opacity-0",
              )}
              aria-hidden={i === index ? undefined : true}
            >
              <MediaImage
                src={src}
                alt={alt}
                eager={i === 0}
                className={cn("size-full object-cover", i === index && playing && "hero-kenburns")}
              />
            </div>
          ))
        ) : (
          <img
            src={fallbackSrc}
            alt={alt}
            width={1600}
            height={1200}
            fetchPriority="high"
            className="size-full object-cover"
          />
        )}
      </div>

      {count > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4">
          <div className="flex gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`الصورة ${i + 1}`}
                aria-current={i === index}
                onClick={() => {
                  setPlaying(false);
                  go(i);
                }}
                className={cn(
                  "h-2 rounded-sm transition-all duration-500 ease-brand",
                  i === index ? "w-8 bg-primary" : "w-2 bg-foreground/20 hover:bg-foreground/40",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-semibold text-muted-foreground transition-colors duration-300 hover:text-foreground"
          >
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            {playing ? "إيقاف الصور" : "تشغيل الصور"}
          </button>
        </div>
      )}
    </div>
  );
}
