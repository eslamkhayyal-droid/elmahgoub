import { createFileRoute, Link } from "@tanstack/react-router";
import { Leaf, ShieldCheck, Factory, HeartHandshake } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { MediaImage } from "@/components/site/MediaImage";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/hooks/useSite";
import heroImage from "@/assets/hero-dairy.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.elmahgoubdairy.com/about" }],
    meta: [
      { title: "من نحن | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content:
          "تعرّف على المحجوب لمنتجات الألبان: شركة مصرية متخصصة في تصنيع منتجات الألبان والحلويات الطازجة.",
      },
      { property: "og:title", content: "من نحن — المحجوب لمنتجات الألبان" },
      {
        property: "og:description",
        content: "شركة مصرية متخصصة في تصنيع منتجات الألبان والحلويات الطازجة.",
      },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  { icon: Leaf, title: "طزاجة يومية", text: "إنتاج يومي من لبن طازج دون إضافات غير ضرورية." },
  { icon: ShieldCheck, title: "جودة ثابتة", text: "معايير تصنيع منضبطة في كل دفعة إنتاج." },
  { icon: Factory, title: "قدرة إنتاجية", text: "أوزان وعبوات متعددة تناسب الأفراد والمحلات." },
  { icon: HeartHandshake, title: "خدمة قريبة", text: "تواصل مباشر وسريع عبر الهاتف وواتساب." },
];

function AboutPage() {
  const { data: settings } = useSettings();
  const heroImageUrl =
    ((settings?.hero_content ?? {}) as Record<string, string | undefined>)["image_url"] ?? "";

  return (
    <SiteShell>
      <div className="page-banner">
        <div className="container-page py-8">
          <p className="eyebrow brand-rule"><span className="brand-rule-before" />تعرّف علينا</p>
          <h1 className="mt-1 text-4xl font-bold text-primary">من نحن</h1>
        </div>
      </div>

      <section className="container-page section-y grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold text-primary sm:text-4xl">
            {settings?.company_name ?? "المحجوب لمنتجات الألبان"}
          </h2>
          <p className="mt-4 whitespace-pre-line text-sm leading-loose text-muted-foreground">
            {settings?.about_content ?? ""}
          </p>
          <Button asChild className="mt-6">
            <Link to="/products">تصفح المنتجات</Link>
          </Button>
        </div>
        {heroImageUrl ? (
          <MediaImage
            src={heroImageUrl}
            alt="منتجات ألبان طازجة"
            className="aspect-[4/3] w-full rounded-sm border-4 border-card object-cover shadow-raised outline outline-1 outline-border"
          />
        ) : (
          <img
            src={heroImage}
            alt="منتجات ألبان طازجة"
            width={1600}
            height={1200}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-sm border-4 border-card object-cover shadow-raised outline outline-1 outline-border"
          />
        )}
      </section>

      <section className="bg-cream">
        <div className="container-page section-y grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rustic-panel p-6">
              <Icon className="size-6 text-primary" />
              <h3 className="mt-3 text-xl font-bold text-primary">{title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
