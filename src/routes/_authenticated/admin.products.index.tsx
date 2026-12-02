import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, MagnifyingGlass, PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { MediaImage } from "@/components/site/MediaImage";
import type { FullProduct } from "@/lib/catalog";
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
  const allPricesHidden = settings?.show_prices === false;
  const list = (products ?? []).filter((p) =>
    q.trim() ? p.name.includes(q.trim()) : true,
  );

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["products"] });

  async function toggleActive(p: FullProduct, active: boolean) {
    try {
      await updateProduct(p.id, { active });
      await refresh();
      toast.success(active ? "المنتج ظاهر للعملاء" : "تم إخفاء المنتج");
    } catch (err) {
      toast.error("تعذّر تغيير الحالة", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  async function duplicate(p: FullProduct) {
    try {
      await duplicateProduct(p);
      await refresh();
      toast.success("تم نسخ المنتج");
    } catch (err) {
      toast.error("تعذّر النسخ", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  async function remove(p: FullProduct) {
    try {
      await deleteProduct(p.id);
      await refresh();
      toast.success("تم الحذف");
    } catch (err) {
      toast.error("تعذّر الحذف", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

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
          <Plus />
          منتج جديد
        </Button>
      }
    >
      <div className="relative sm:max-w-xs">
        <MagnifyingGlass className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="بحث بالاسم…"
          aria-label="بحث بالاسم"
          className="bg-card ps-9"
        />
      </div>

      {allPricesHidden ? (
        <p className="surface-card p-4 text-sm text-foreground">
          الأسعار مخفية عن العملاء في كل المنتجات، والأسعار هنا تظهر لك أنت فقط.{" "}
          <Link
            to="/admin/settings"
            className="font-semibold text-primary underline underline-offset-4"
          >
            غيّره من الإعدادات
          </Link>
        </p>
      ) : null}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
      ) : !list.length ? (
        <p className="surface-card p-8 text-center text-sm text-muted-foreground">
          لا توجد منتجات.
        </p>
      ) : (
        <>
          {/* Phones and small tablets: one card per product. */}
          <ul className="space-y-3 md:hidden">
            {list.map((p) => (
              <li key={p.id} className="surface-card space-y-3 p-3">
                <div className="grid grid-cols-[4rem_minmax(0,1fr)] gap-3">
                  <MediaImage
                    src={p.product_images?.[0]?.image_url ?? null}
                    alt=""
                    className="size-16 rounded-lg bg-secondary object-cover"
                  />
                  <div className="min-w-0 space-y-1">
                    <p className="line-clamp-2 text-base font-bold leading-snug text-foreground">
                      {p.name}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {p.categories?.name ?? "بدون قسم"} · {p.product_variants?.length ?? 0} وزن
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {AVAILABILITY_LABEL[productAvailability(p)]} · يبدأ من{" "}
                      {formatPrice(startingPrice(p), currency)}
                      {p.price_hidden && !allPricesHidden ? " (السعر مخفي عن العملاء)" : ""}
                    </p>
                  </div>
                </div>

                <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg bg-secondary px-3 text-sm font-medium text-foreground">
                  {p.active ? "ظاهر في الموقع" : "مخفي من الموقع"}
                  <Switch
                    checked={p.active}
                    aria-label={`إظهار ${p.name} في الموقع`}
                    onCheckedChange={(v) => toggleActive(p, v)}
                  />
                </label>

                <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] gap-2">
                  <Button variant="outline" asChild>
                    <Link to="/admin/products/$id" params={{ id: p.id }}>
                      <PencilSimple />
                      تعديل
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`نسخ ${p.name}`}
                    onClick={() => duplicate(p)}
                  >
                    <Copy />
                  </Button>
                  <ConfirmButton
                    variant="ghost"
                    size="icon"
                    aria-label={`حذف ${p.name}`}
                    title={`حذف «${p.name}» نهائيًا؟`}
                    description="سيتم حذف المنتج وكل أوزانه وصوره ولا يمكن التراجع."
                    onConfirm={() => remove(p)}
                  >
                    <Trash className="text-destructive" />
                  </ConfirmButton>
                </div>
              </li>
            ))}
          </ul>

          {/* Wider screens: table. */}
          <div className="surface-card hidden overflow-x-auto md:block">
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
                      {p.price_hidden && !allPricesHidden ? (
                        <Badge variant="outline" className="ms-2">
                          السعر مخفي
                        </Badge>
                      ) : null}
                    </td>
                    <td className="p-3 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={p.active}
                          aria-label="ظاهر في الموقع"
                          onCheckedChange={(v) => toggleActive(p, v)}
                        />
                        <span>{AVAILABILITY_LABEL[productAvailability(p)]}</span>
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" asChild aria-label="تعديل">
                          <Link to="/admin/products/$id" params={{ id: p.id }}>
                            <PencilSimple />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="نسخة"
                          onClick={() => duplicate(p)}
                        >
                          <Copy />
                        </Button>
                        <ConfirmButton
                          variant="ghost"
                          size="icon"
                          aria-label="حذف"
                          title={`حذف «${p.name}» نهائيًا؟`}
                          description="سيتم حذف المنتج وكل أوزانه وصوره ولا يمكن التراجع."
                          onConfirm={() => remove(p)}
                        >
                          <Trash className="text-destructive" />
                        </ConfirmButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </AdminShell>
  );
}
