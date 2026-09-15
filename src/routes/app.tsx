import { createFileRoute, Link } from "@tanstack/react-router";
import { Smartphone, Bell, Download, ArrowLeft } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/app")({
  head: () => ({
    meta: [
      { title: "حمّل تطبيق Android | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content: "حمّل تطبيق المحجوب لمنتجات الألبان على Android لتصلك أحدث العروض والمنتجات.",
      },
      { property: "og:title", content: "تطبيق المحجوب لمنتجات الألبان" },
      {
        property: "og:description",
        content: "تطبيق Android سريع يتيح لك تصفح المنتجات واستقبال الإشعارات.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AppDownloadPage,
});

function AppDownloadPage() {
  return (
    <SiteShell>
      <section className="container-page section-y">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex size-20 items-center justify-center rounded-sm border-4 border-card bg-primary text-primary-foreground shadow-raised outline outline-1 outline-border">
            <Smartphone className="size-10" />
          </div>
          <h1 className="mt-6 text-4xl font-bold text-primary sm:text-5xl">
            تطبيق المحجوب لمنتجات الألبان
          </h1>
          <p className="mt-4 text-muted-foreground">
            حمّل التطبيق على جهازك Android لتصفح المنتجات بسرعة، وتلقّى إشعارات
            فورية بأحدث العروض والمنتجات الجديدة.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" className="gap-2" disabled>
              <Download className="size-5" />
              التطبيق قيد التجهيز
            </Button>
            <Button asChild size="lg" variant="outline" className="gap-2">
              <Link to="/">
                <ArrowLeft className="size-5" />
                تصفّح الموقع
              </Link>
            </Button>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            جارٍ تجهيز نسخة APK للتحميل المباشر. سيتم تفعيل زر التحميل هنا فور
            رفع الملف.
          </p>


          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: Smartphone,
                title: "تصفح سريع",
                desc: "واجهة مخصصة للهاتف تعرض كل المنتجات والأقسام.",
              },
              {
                icon: Bell,
                title: "إشعارات فورية",
                desc: "أول من يعلم بالعروض والمنتجات الجديدة والخصومات.",
              },
              {
                icon: Download,
                title: "تحديث تلقائي",
                desc: "المحتوى يتحديث من الموقع مباشرة بدون إعادة التثبيت.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="rustic-panel p-5 text-center"
              >
                <f.icon className="mx-auto size-8 text-primary" />
                <h3 className="mt-3 text-xl font-bold text-primary">{f.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>

          <p className="mt-10 text-xs text-muted-foreground">
            قريبًا على Google Play Store. حتى ذلك الحين يمكن تحميل ملف APK مباشرة
            وتثبيته على جهازك.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
