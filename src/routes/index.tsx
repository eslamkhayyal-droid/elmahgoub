import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "@phosphor-icons/react";
import { SiteShell } from "@/components/site/SiteShell";
import { ProductCard } from "@/components/site/ProductCard";
import { MediaImage } from "@/components/site/MediaImage";
import { HeroSlider } from "@/components/site/HeroSlider";
import { Reveal } from "@/components/site/Reveal";

import { WhatsAppButton } from "@/components/site/WhatsApp";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCategories, useProducts, useSettings } from "@/hooks/useSite";
import heroImage from "@/assets/hero-dairy.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.elmahgoubdairy.com/" }],
    meta: [
      { title: "المحجوب لمنتجات الألبان | زبادي وجبن وحلويات طازجة" },
      {
        name: "description",
        content:
          "المحجوب لمنتجات الألبان: زبادي، جبن، أرز بلبن، قشطة وحلويات طازجة بأوزان وأسعار متعددة. تصفح المنتجات واطلب عبر واتساب.",
      },
      { property: "og:title", content: "المحجوب لمنتجات الألبان" },
      {
        property: "og:description",
        content: "منتجات ألبان وحلويات طازجة تُصنع يوميًا بخبرة مصرية أصيلة.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": "https://www.elmahgoubdairy.com/#organization",
              name: "المحجوب لمنتجات الألبان",
              alternateName: ["المحجوب للألبان", "Al Mahgoub Dairy Products", "El Mahgoub Dairy"],
              url: "https://www.elmahgoubdairy.com/",
              logo: "https://www.elmahgoubdairy.com/icon-512.png",
              description:
                "المحجوب لمنتجات الألبان: زبادي وجبن وأرز بلبن وقشطة وحلويات طازجة تُصنع يوميًا في مصر.",
              areaServed: "EG",
            },
            {
              "@type": "WebSite",
              "@id": "https://www.elmahgoubdairy.com/#website",
              url: "https://www.elmahgoubdairy.com/",
              name: "المحجوب لمنتجات الألبان",
              inLanguage: "ar-EG",
              publisher: { "@id": "https://www.elmahgoubdairy.com/#organization" },
              potentialAction: {
                "@type": "SearchAction",
                target: {
                  "@type": "EntryPoint",
                  urlTemplate: "https://www.elmahgoubdairy.com/products?q={search_term_string}",
                },
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }),
      },
    ],
  }),
  component: HomePage,
});

function SectionHeading({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: { to: string; label: string };
}) {
  return (
    <Reveal className="mb-6 sm:mb-8">
      <div className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">{title}</h2>
        </div>
        {action && (
          <Button asChild variant="ghost" className="hidden gap-1 text-primary sm:inline-flex">
            <Link to={action.to}>
              {action.label}
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
        )}
      </div>
      {action && (
        <Link
          to={action.to}
          className="mt-2 inline-flex items-center gap-1 py-1 text-sm font-semibold text-primary sm:hidden"
        >
          {action.label}
          <ArrowLeft className="size-3.5" />
        </Link>
      )}
    </Reveal>
  );
}

function ProductGrid({ items, currency }: { items: any[]; currency: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {items.map((p, i) => (
        <Reveal key={p.id} delay={(i % 4) * 80} className="h-full">
          <div className="h-full [&>a]:h-full">
            <ProductCard product={p} currency={currency} />
          </div>
        </Reveal>
      ))}
    </div>
  );
}


function HomePage() {
  const { data: settings } = useSettings();
  const { data: categories } = useCategories();
  const { data: products, isLoading } = useProducts();

  const currency = settings?.currency ?? "جنيه";
  const heroData = (settings?.hero_content ?? {}) as Record<string, unknown>;
  const hero = (key: string) => (heroData[key] as string | undefined) ?? "";
  const heroSlides = (
    Array.isArray(heroData["slides"]) ? (heroData["slides"] as unknown[]) : []
  ).filter((s): s is string => typeof s === "string" && s.length > 0);
  const slides = heroSlides.length ? heroSlides : hero("image_url") ? [hero("image_url")] : [];
  const stats = (settings?.stats ?? []) as { label: string; value: string }[];


  const bestSellers = (products ?? []).filter((p) => p.is_best_seller).slice(0, 8);
  const newest = (products ?? []).filter((p) => p.is_new).slice(0, 4);
  const featured = (products ?? []).filter((p) => p.is_featured).slice(0, 4);

  const countByCategory = (categoryId: string) =>
    (products ?? []).filter((p) => p.category_id === categoryId).length;

  return (
    <SiteShell>
      {/* HERO */}
      <section className="container-page grid items-center gap-12 pb-8 pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-12 lg:pt-20">
        <div className="max-w-[680px]">
          {[
            <p key="eyebrow" className="eyebrow">
              منتجات ألبان مصرية
            </p>,
            <h1
              key="h1"
              className="heading-gradient mt-4 pb-2 text-4xl font-bold leading-tight sm:text-5xl sm:leading-tight lg:text-6xl lg:leading-tight"
            >
              {hero("headline") || "جودة الألبان التي تثق بها"}
            </h1>,
            <p key="sub" className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {hero("subheadline") ||
                "منتجات ألبان وحلويات طازجة تُصنع يوميًا بخبرة مصرية أصيلة، من المزرعة إلى مائدتك."}
            </p>,
            <div key="cta" className="mt-8 flex flex-wrap items-center gap-6">
              <Button asChild size="lg">
                <Link to="/products">{hero("primary_cta") || "تصفح المنتجات"}</Link>
              </Button>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 text-base font-semibold text-foreground transition-colors duration-300 hover:text-primary"
              >
                {hero("secondary_cta") || "تواصل معنا"}
                <ArrowLeft className="size-4" />
              </Link>
            </div>,
          ].map((node, i) => (
            <div
              key={i}
              className="animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-700 ease-brand"
              style={{ animationDelay: `${i * 120}ms` }}
            >
              {node}
            </div>
          ))}

          {stats.length > 0 && (
            <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-border pt-8 sm:grid-cols-4">
              {stats.map((st, i) => (
                <Reveal key={st.label} delay={i * 80}>
                  <p className="text-2xl font-bold text-foreground sm:text-3xl">{st.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{st.label}</p>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        <div className="animate-in fade-in fill-mode-both duration-700 ease-brand">
          <HeroSlider slides={slides} fallbackSrc={heroImage} alt="منتجات المحجوب للألبان" />
        </div>
      </section>

      {/* NEW */}
      {newest.length > 0 && (
        <section className="container-page section-y">
          <SectionHeading
            eyebrow="أحدث الإضافات"
            title="وصل حديثًا"
            action={{ to: "/products", label: "كل المنتجات" }}
          />
          <ProductGrid items={newest} currency={currency} />
        </section>
      )}

      {/* BEST SELLERS */}
      {(isLoading || bestSellers.length > 0) && (
        <section className="container-page section-y">
          <SectionHeading
            eyebrow="اختيارات عملائنا"
            title="الأكثر مبيعًا"
            action={{ to: "/best-sellers", label: "عرض الكل" }}
          />
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="surface-card overflow-hidden">
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-2 p-4">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <ProductGrid items={bestSellers} currency={currency} />
          )}
        </section>
      )}

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="container-page section-y">
          <SectionHeading eyebrow="مختارات" title="منتجات مميزة" />
          <ProductGrid items={featured} currency={currency} />
        </section>
      )}

      {/* CATEGORIES */}
      {(categories ?? []).length > 0 && (
        <section className="container-page section-y">
          <SectionHeading
            eyebrow="تصفح حسب القسم"
            title="أقسام منتجاتنا"
            action={{ to: "/categories", label: "كل الأقسام" }}
          />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {(categories ?? []).map((c, i) => (
              <Reveal key={c.id} delay={(i % 4) * 80} className="h-full">
                <Link
                  to="/products"
                  search={{ category: c.slug }}
                  className="group flex h-full flex-col overflow-hidden surface-card transition-transform duration-500 ease-brand hover:-translate-y-1 active:scale-[0.98]"
                >
                  <div className="overflow-hidden">
                    <MediaImage
                      src={c.image_url}
                      alt={c.name}
                      className="aspect-[5/3] w-full object-cover transition-transform duration-500 ease-brand group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3 sm:p-4">
                    <h3 className="text-sm font-semibold text-foreground sm:text-base">{c.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {c.description}
                    </p>
                    <p className="mt-2 text-xs font-medium text-muted-foreground">
                      {countByCategory(c.id)} منتج
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* CONTACT */}
      <section className="container-page section-y">
        <Reveal>
          <div className="surface-card grid gap-6 p-6 sm:p-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
                عندك استفسار أو شكوى؟
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                اكتب لنا المشكلة وأرفق صورة توضحها، وخدمة العملاء ترد عليك على رقمك.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Button asChild size="lg">
                <Link to="/contact">أرسل استفسارك</Link>
              </Button>
              <WhatsAppButton
                size="lg"
                variant="link"
                className="px-0"
                label="أو راسلنا على واتساب"
                message="مرحبًا، لدي استفسار بخصوص منتجاتكم."
              />
            </div>
          </div>
        </Reveal>
      </section>
    </SiteShell>
  );
}
