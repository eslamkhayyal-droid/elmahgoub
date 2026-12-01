import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/site/SiteShell";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.elmahgoubdairy.com/privacy" }],
    meta: [
      { title: "سياسة الخصوصية | المحجوب لمنتجات الألبان" },
      { name: "description", content: "كيف نتعامل مع البيانات التي ترسلها لنا عبر موقع المحجوب لمنتجات الألبان." },
      { property: "og:title", content: "سياسة الخصوصية | المحجوب لمنتجات الألبان" },
      { property: "og:description", content: "كيف نتعامل مع البيانات التي ترسلها لنا عبر موقع المحجوب لمنتجات الألبان." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Page,
});

const SECTIONS: { title: string; text: string }[] = [
  { title: "البيانات التي نجمعها", text: "عند إرسال استفسار أو شكوى نحفظ الاسم ورقم الهاتف والمحافظة ونص الرسالة، والبريد الإلكتروني والصورة إن أرفقتهما." },
  { title: "لماذا نستخدمها", text: "نستخدم هذه البيانات للرد على استفسارك ومتابعة شكواك فقط، ولا نبيعها ولا نشاركها مع أي جهة تسويقية." },
  { title: "من يطّلع عليها", text: "فريق خدمة العملاء في المحجوب فقط هو من يرى الاستفسارات والصور المرفقة بها." },
  { title: "إحصاءات الزيارة", text: "نسجل أرقامًا عامة عن الصفحات والمنتجات الأكثر زيارة لتحسين الموقع، دون ربطها باسمك أو رقمك." },
  { title: "طلب حذف بياناتك", text: "يمكنك طلب حذف استفسارك وبياناتك في أي وقت من صفحة تواصل معنا." },
];

function Page() {
  return (
    <SiteShell>
      <article className="container-page section-y">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">سياسة الخصوصية</h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">كيف نتعامل مع البيانات التي ترسلها لنا عبر موقع المحجوب لمنتجات الألبان.</p>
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
