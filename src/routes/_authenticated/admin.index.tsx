import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Boxes, LayoutGrid, MessageSquare, Eye } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
import { useCategories, useProducts } from "@/hooks/useSite";
import { fetchAnalyticsSummary, fetchInquiries } from "@/lib/admin";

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
  const { data: inquiries } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: fetchInquiries,
  });
  const { data: events } = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: fetchAnalyticsSummary,
  });

  const stats = [
    { label: "المنتجات", value: products?.length ?? 0, icon: Boxes },
    { label: "الأقسام", value: categories?.length ?? 0, icon: LayoutGrid },
    { label: "الاستفسارات", value: inquiries?.length ?? 0, icon: MessageSquare },
    {
      label: "مشاهدات المنتجات",
      value: (events ?? []).filter((e) => e.event_type === "product_view").length,
      icon: Eye,
    },
  ];

  return (
    <SiteShell>
      <div className="container-page py-8">
        <p className="eyebrow">الإدارة</p>
        <h1 className="mt-1 text-3xl font-bold text-foreground">لوحة التحكم</h1>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-card p-5">
              <s.icon className="size-5 text-primary" />
              <p className="mt-3 text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-sm text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <Link
            to="/products"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            عرض الكتالوج
          </Link>
        </div>
      </div>
    </SiteShell>
  );
}
