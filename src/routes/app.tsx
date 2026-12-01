import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Bell, DeviceMobile, DownloadSimple } from "@phosphor-icons/react";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";
import { getAppDownloadStatusFn } from "@/lib/app-download.functions";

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
  loader: () => getAppDownloadStatusFn(),
  component: AppDownloadPage,
  errorComponent: () => (
    <SiteShell>
      <p className="container-page section-y text-center text-muted-foreground">
        تعذّر تحميل الصفحة. حدّث الصفحة وحاول مرة أخرى.
      </p>
    </SiteShell>
  ),
  notFoundComponent: () => (
    <SiteShell>
      <p className="container-page section-y text-center text-muted-foreground">
        الصفحة غير موجودة.
      </p>
    </SiteShell>
  ),
});

function AppDownloadPage() {
  const { available, sizeBytes } = Route.useLoaderData();
  const sizeLabel = sizeBytes ? `${(sizeBytes / 1048576).toFixed(1)} ميجابايت` : null;
  return (
    <SiteShell>
      <section className="container-page section-y">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto flex size-20 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <DeviceMobile className="size-10" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-foreground sm:text-4xl">
            تطبيق المحجوب لمنتجات الألبان
          </h1>
          <p className="mt-4 text-muted-foreground">
            حمّل التطبيق على جهازك Android لتصفح المنتجات بسرعة، وتلقّى إشعارات
            فورية بأحدث العروض والمنتجات الجديدة.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {available ? (
              <Button asChild size="lg" className="gap-2">
                <a href="/api/public/app-download">
                  <DownloadSimple className="size-5" />
                  تحميل التطبيق
                </a>
              </Button>
            ) : (
              <Button size="lg" className="gap-2" disabled>
                <DownloadSimple className="size-5" />
                التطبيق قيد التجهيز
              </Button>
            )}
            <Button asChild size="lg" variant="outline" className="gap-2">
              <Link to="/">
                <ArrowLeft className="size-5" />
                تصفّح الموقع
              </Link>
            </Button>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            {available
              ? `أحدث نسخة لأجهزة Android${sizeLabel ? ` · ${sizeLabel}` : ""}. بعد التحميل افتح الملف واسمح بالتثبيت.`
              : "جارٍ تجهيز نسخة التطبيق. سيعمل زر التحميل هنا تلقائيًا فور جاهزيتها."}
          </p>


          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: DeviceMobile,
                title: "تصفح سريع",
                desc: "واجهة مخصصة للهاتف تعرض كل المنتجات والأقسام.",
              },
              {
                icon: Bell,
                title: "إشعارات فورية",
                desc: "أول من يعلم بالعروض والمنتجات الجديدة والخصومات.",
              },
              {
                icon: DownloadSimple,
                title: "تحديث تلقائي",
                desc: "المحتوى يتحديث من الموقع مباشرة بدون إعادة التثبيت.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="surface-card p-6 text-center"
              >
                <f.icon className="mx-auto size-8 text-primary" />
                <h3 className="mt-3 font-bold text-foreground">{f.title}</h3>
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
