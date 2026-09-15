import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Leaf, ShieldCheck, Truck } from "lucide-react";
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
          "المحجوب لمنتجات الألبان — زبادي، جبن، أرز بلبن، قشطة وحلويات طازجة بأوزان وأسعار متعددة. تصفح المنتجات واطلب عبر واتساب.",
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
                "المحجوب لمنتجات الألبان — زبادي وجبن وأرز بلبن وقشطة وحلويات طازجة تُصنع يوميًا في مصر.",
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
    <Reveal className="mb-6 sm:mb-7">
      <div className="flex items-end justify-between gap-4 border-b border-border pb-3">
        <div className="min-w-0">
          <p className="eyebrow brand-rule"><span className="brand-rule-before" />{eyebrow}</p>
          <h2 className="mt-1 text-2xl font-bold text-primary sm:text-4xl">{title}</h2>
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
          className="mt-2 inline-flex items-center gap-1 py-1 text-xs font-semibold text-primary sm:hidden"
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
      <section className="relative overflow-hidden border-b border-border bg-cream">
        <div className="pointer-events-none absolute inset-0 hero-glow" />
        <div className="container-page relative grid min-h-[34rem] items-center gap-10 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
          <div>
            {[
              <p key="eyebrow" className="eyebrow brand-rule">
                <span className="brand-rule-before" /> منتجات ألبان مصرية أصيلة
              </p>,
              <h1
                key="h1"
                className="mt-3 max-w-xl text-4xl font-bold leading-[1.35] text-primary sm:text-5xl lg:text-6xl"
              >
                {hero("headline") || "جودة الألبان التي تثق بها"}
              </h1>,
              <p key="sub" className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                {hero("subheadline") ||
                  "منتجات ألبان وحلويات طازجة تُصنع يوميًا بخبرة مصرية أصيلة، من المزرعة إلى مائدتك."}
              </p>,
              <div key="cta" className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link to="/products">{hero("primary_cta") || "تصفح المنتجات"}</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link to="/contact">{hero("secondary_cta") || "تواصل معنا"}</Link>
                </Button>
              </div>,
              <div
                key="features"
                className="mt-9 grid grid-cols-3 gap-2 border-t border-gold/40 pt-5 text-sm"
              >
                {[
                  { icon: Leaf, label: "طازج يوميًا" },
                  { icon: ShieldCheck, label: "جودة موثوقة" },
                  { icon: Truck, label: "توزيع للمحلات" },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="stamp-item flex min-h-12 items-center gap-2 px-2 py-2 text-muted-foreground">
                    <Icon className="size-4 shrink-0 text-primary" />
                    <span className="text-xs font-semibold sm:text-sm">{label}</span>
                  </div>
                ))}
              </div>,
            ].map((node, i) => (
              <div
                key={i}
                className="animate-in fade-in slide-in-from-bottom-6 fill-mode-both duration-700"
                style={{ animationDelay: `${i * 120}ms` }}
              >
                {node}
              </div>
            ))}
          </div>

          <div className="animate-in fade-in zoom-in-95 fill-mode-both duration-1000">
            <HeroSlider slides={slides} fallbackSrc={heroImage} alt="منتجات المحجوب للألبان" />
          </div>
        </div>
      </section>


      {stats.length > 0 && (
        <section className="border-y border-border bg-primary text-primary-foreground">
          <div className="container-page grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 80} className="text-center">
                <p className="font-display text-3xl font-bold text-primary-foreground">{s.value}</p>
                <p className="mt-1 text-xs text-primary-foreground/75">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </section>
      )}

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
      <section className="bg-cream">
        <div className="container-page section-y">
          <SectionHeading
            eyebrow="اختيارات عملائنا"
            title="الأكثر مبيعًا"
            action={{ to: "/best-sellers", label: "عرض الكل" }}
          />
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-72 w-full rounded-lg" />
              ))}
            </div>
          ) : bestSellers.length ? (
            <ProductGrid items={bestSellers} currency={currency} />
          ) : (
            <p className="text-sm text-muted-foreground">
              لم يتم تحديد منتجات كأكثر مبيعًا بعد — يمكن ضبط ذلك من لوحة التحكم.
            </p>
          )}
        </div>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="container-page section-y">
          <SectionHeading eyebrow="مختارات" title="منتجات مميزة" />
          <ProductGrid items={featured} currency={currency} />
        </section>
      )}

      {/* CATEGORIES */}
      <section className="bg-cream">
        <div className="container-page section-y">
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
                className="group flex h-full flex-col overflow-hidden surface-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-raised"
              >
                <div className="overflow-hidden">
                  <MediaImage
                    src={c.image_url}
                    alt={c.name}
                    className="aspect-[5/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <h3 className="text-sm font-bold text-foreground sm:text-base">{c.name}</h3>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    {c.description}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-primary">
                    {countByCategory(c.id)} منتج
                  </p>
                </div>
              </Link>
            </Reveal>
          ))}

          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page section-y">
        <div className="rustic-panel bg-primary px-6 py-12 text-center text-primary-foreground">
          <p className="mb-2 text-xs font-bold text-primary-foreground/65">نحن قريبون منك</p>
          <h2 className="text-3xl font-bold sm:text-4xl">عندك استفسار أو شكوى؟</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm opacity-90">
            فريق خدمة العملاء جاهز للرد على استفساراتك ومعالجة أي شكوى، ويمكنك إرفاق
            صورة توضح المشكلة.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="secondary">
              <Link to="/contact">استفسار أو شكوى</Link>
            </Button>
            <WhatsAppButton
              size="lg"
              variant="outline"
              className="bg-transparent text-primary-foreground"
              message="مرحبًا، لدي استفسار بخصوص منتجاتكم."
            />
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
