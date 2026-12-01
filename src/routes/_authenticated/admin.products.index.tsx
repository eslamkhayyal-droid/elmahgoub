import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { useCategories, useProducts, useSettings } from "@/hooks/useSite";
import { createProduct, deleteProduct, duplicateProduct, updateProduct } from "@/lib/admin";
import {
  AVAILABILITY_LABEL,
  formatPrice,
  productAvailability,
  slugify,
  startingPrice,
} from "@/lib/pricing";

export const Route = createFileRoute("/_authenticated/admin/products/")({
  head: () => ({
    meta: [
      { title: "إدارة المنتجات | لوحة تحكم المحجوب" },
      { name: "description", content: "إضافة وتعديل وحذف منتجات المحجوب لمنتجات الألبان." },
      { property: "og:title", content: "إدارة المنتجات" },
      { property: "og:description", content: "لوحة إدارة كتالوج المنتجات." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminProducts,
});

function AdminProducts() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: products, isLoading } = useProducts(true);
  const { data: categories } = useCategories(true);
  const { data: settings } = useSettings();
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);

  const currency = settings?.currency ?? "جنيه";
  const list = (products ?? []).filter((p) =>
    q.trim() ? p.name.includes(q.trim()) : true,
  );

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["products"] });

  async function addProduct() {
    setBusy(true);
    try {
      const name = "منتج جديد";
      const product = await createProduct({
        name,
        slug: `${slugify(name)}-${Math.random().toString(36).slice(2, 7)}`,
        category_id: categories?.[0]?.id ?? null,
        active: false,
      });
      await refresh();
      toast.success("تم إنشاء منتج جديد");
      navigate({ to: "/admin/products/$id", params: { id: product.id } });
    } catch (err) {
      toast.error("تعذّر الإنشاء", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminShell
      title="المنتجات"
      description="كل منتج يمكن أن يحتوي أكثر من وزن بسعر وحالة توفر مستقلة."
      actions={
        <Button onClick={addProduct} disabled={busy}>
          <Plus className="size-4" />
          منتج جديد
        </Button>
      }
    >
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="بحث بالاسم…"
        className="max-w-xs bg-card"
      />

      {isLoading ? (
        <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full text-right text-sm">
            <thead className="border-b border-border text-muted-foreground">
              <tr>
                <th className="p-3 font-semibold">المنتج</th>
                <th className="p-3 font-semibold">القسم</th>
                <th className="p-3 font-semibold">الأوزان</th>
                <th className="p-3 font-semibold">يبدأ من</th>
                <th className="p-3 font-semibold">الحالة</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id} className="border-b border-border/60 last:border-0">
                  <td className="p-3 font-semibold text-foreground">
                    {p.name}
                    {!p.active ? (
                      <Badge variant="outline" className="ms-2">
                        مخفي
                      </Badge>
                    ) : null}
                  </td>
                  <td className="p-3 text-muted-foreground">{p.categories?.name ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">
                    {p.product_variants?.length ?? 0}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    {formatPrice(startingPrice(p), currency)}
                  </td>
                  <td className="p-3 text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={p.active}
                        aria-label="ظاهر في الموقع"
                        onCheckedChange={async (v) => {
                          try {
                            await updateProduct(p.id, { active: v });
                            await refresh();
                            toast.success(v ? "المنتج ظاهر للعملاء" : "تم إخفاء المنتج");
                          } catch (err) {
                            toast.error("تعذّر تغيير الحالة", {
                              description: err instanceof Error ? err.message : undefined,
                            });
                          }
                        }}
                      />
                      <span>{AVAILABILITY_LABEL[productAvailability(p)]}</span>
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" asChild aria-label="تعديل">
                        <Link to="/admin/products/$id" params={{ id: p.id }}>
                          <PencilSimple className="size-4" />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="نسخة"
                        onClick={async () => {
                          try {
                            await duplicateProduct(p);
                            await refresh();
                            toast.success("تم نسخ المنتج");
                          } catch (err) {
                            toast.error("تعذّر النسخ", {
                              description: err instanceof Error ? err.message : undefined,
                            });
                          }
                        }}
                      >
                        <Copy className="size-4" />
                      </Button>
                      <ConfirmButton
                        variant="ghost"
                        size="icon"
                        aria-label="حذف"
                        title={`حذف «${p.name}» نهائيًا؟`}
                        description="سيتم حذف المنتج وكل أوزانه وصوره ولا يمكن التراجع."
                        onConfirm={async () => {
                          try {
                            await deleteProduct(p.id);
                            await refresh();
                            toast.success("تم الحذف");
                          } catch (err) {
                            toast.error("تعذّر الحذف", {
                              description: err instanceof Error ? err.message : undefined,
                            });
                          }
                        }}
                      >
                        <Trash className="size-4 text-destructive" />
                      </ConfirmButton>
                    </div>
                  </td>
                </tr>
              ))}
              {!list.length ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    لا توجد منتجات.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      )}
    </AdminShell>
  );
}
