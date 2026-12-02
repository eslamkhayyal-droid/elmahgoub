import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChatText, Eye, GridFour, Package } from "@phosphor-icons/react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { useCategories, useProducts, useSettings } from "@/hooks/useSite";
import { fetchAnalyticsSummary, fetchInquiries } from "@/lib/admin";
import { productAvailability } from "@/lib/pricing";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({
    meta: [
      { title: "لوحة التحكم | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content: "نظرة عامة على المنتجات والأقسام والاستفسارات لموقع المحجوب لمنتجات الألبان.",
      },
      { property: "og:title", content: "لوحة تحكم المحجوب" },
      { property: "og:description", content: "إدارة الكتالوج والاستفسارات." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminOverview,
});

function AdminOverview() {
  const { data: products } = useProducts(true);
  const { data: categories } = useCategories(true);
  const { data: settings } = useSettings();
  const { data: inquiries } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: fetchInquiries,
  });
  const { data: events } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: fetchAnalyticsSummary,
  });

  const outOfStock = (products ?? []).filter(
    (p) => productAvailability(p) === "out_of_stock",
  ).length;

  const stats = [
    { label: "المنتجات", value: products?.length ?? 0, icon: Package },
    { label: "الأقسام", value: categories?.length ?? 0, icon: GridFour },
    { label: "الاستفسارات", value: inquiries?.length ?? 0, icon: ChatText },
    {
      label: "مشاهدات المنتجات",
      value: (events ?? []).filter((e) => e.event_type === "product_view").length,
      icon: Eye,
    },
  ];

  return (
    <AdminShell title="نظرة عامة" description="ملخص سريع لحالة الموقع.">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="surface-card p-4 sm:p-5">
            <s.icon className="size-5 text-primary" />
            <p className="mt-3 text-2xl font-bold text-foreground">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="surface-card p-4 text-sm sm:p-5">
        <p className="font-bold text-foreground">تنبيهات</p>
        <p className="mt-2 text-muted-foreground">
          {outOfStock
            ? `${outOfStock} منتج غير متوفر حاليًا.`
            : "كل المنتجات متاحة أو قادمة قريبًا."}
        </p>
        {settings?.show_prices === false ? (
          <p className="mt-2 text-muted-foreground">
            الأسعار مخفية عن العملاء في كل المنتجات.{" "}
            <Link
              to="/admin/settings"
              className="font-semibold text-primary underline underline-offset-4"
            >
              غيّره من الإعدادات
            </Link>
          </p>
        ) : null}
      </div>

      <div className="grid gap-2 sm:flex">
        <Button asChild>
          <Link to="/admin/products">
            <Package />
            إدارة المنتجات
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/admin/inquiries">
            <ChatText />
            مراجعة الاستفسارات
          </Link>
        </Button>
      </div>
    </AdminShell>
  );
}
