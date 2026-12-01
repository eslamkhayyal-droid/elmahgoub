import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/terms")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.elmahgoubdairy.com/terms" }],
    meta: [
      { title: "شروط الاستخدام | المحجوب لمنتجات الألبان" },
      { name: "description", content: "القواعد التي تنظّم استخدام موقع المحجوب لمنتجات الألبان." },
      { property: "og:title", content: "شروط الاستخدام | المحجوب لمنتجات الألبان" },
      { property: "og:description", content: "القواعد التي تنظّم استخدام موقع المحجوب لمنتجات الألبان." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const SECTIONS: { title: string; text: string }[] = [
  { title: "الأسعار والتوفر", text: "الأسعار والأوزان وحالة التوفر المعروضة للاطلاع، وقد تتغير دون إشعار. السعر النهائي هو ما يؤكده لك فريق المبيعات عند الطلب." },
  { title: "الطلب", text: "الموقع يعرض المنتجات ولا يُتم البيع مباشرة. الطلب يتم عبر واتساب أو الهاتف مع فريق المحجوب." },
  { title: "الاستفسارات والشكاوى", text: "نرجو إرسال بيانات صحيحة حتى نتمكن من الرد عليك. لا تُرفق صورًا لا تخص المشكلة." },
  { title: "المحتوى", text: "الصور والنصوص والشعار ملك للمحجوب لمنتجات الألبان، ولا يجوز استخدامها تجاريًا دون إذن." },
  { title: "تعديل الشروط", text: "قد نحدّث هذه الشروط عند الحاجة، ويسري التحديث من وقت نشره في هذه الصفحة." },
];

function Page() {
  return (
    <SiteShell>
      <article className="container-page section-y">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">شروط الاستخدام</h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">القواعد التي تنظّم استخدام موقع المحجوب لمنتجات الألبان.</p>
          <div className="mt-12 space-y-8">
            {SECTIONS.map((s) => (
              <section key={s.title}>
                <h2 className="text-lg font-semibold text-foreground">{s.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
              </section>
            ))}
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
