import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { CaretRight, FloppyDisk, Plus, Star, Trash, UploadSimple } from "@phosphor-icons/react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaImage } from "@/components/site/MediaImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCategories, useSettings } from "@/hooks/useSite";
import {
  addProductImage,
  adminFetchProduct,
  deleteProductImage,
  deleteVariant,
  saveVariant,
  setDefaultVariant,
  setPrimaryImage,
  updateProduct,
  uploadMedia,
} from "@/lib/admin";
import { AVAILABILITY_LABEL, UNITS, slugify } from "@/lib/pricing";
import type { Variant } from "@/lib/catalog";

export const Route = createFileRoute("/_authenticated/admin/products/$id")({
  head: () => ({
    meta: [
      { title: "تعديل منتج | لوحة تحكم المحجوب" },
      { name: "description", content: "تعديل بيانات المنتج والأوزان والصور." },
      { property: "og:title", content: "تعديل منتج" },
      { property: "og:description", content: "بيانات المنتج والأوزان والأسعار والصور." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ProductEditor,
});

type Draft = {
  name: string;
  slug: string;
  short_description: string;
  description: string;
  category_id: string;
  ingredients: string;
  nutrition: string;
  keywords: string;
  is_new: boolean;
  is_best_seller: boolean;
  is_featured: boolean;
  price_hidden: boolean;
  active: boolean;
  sort_order: number;
};

function ProductEditor() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const { data: categories } = useCategories(true);
  const { data: settings } = useSettings();
  const allPricesHidden = settings?.show_prices === false;
  const { data: product, refetch } = useQuery({
    queryKey: ["admin-product", id],
    queryFn: () => adminFetchProduct(id),
  });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!product) return;
    setDraft({
      name: product.name,
      slug: product.slug,
      short_description: product.short_description ?? "",
      description: product.description ?? "",
      category_id: product.category_id ?? "",
      ingredients: product.ingredients ?? "",
      nutrition: product.nutrition ?? "",
      keywords: product.keywords ?? "",
      is_new: product.is_new,
      is_best_seller: product.is_best_seller,
      is_featured: product.is_featured,
      price_hidden: product.price_hidden,
      active: product.active,
      sort_order: product.sort_order,
    });
  }, [product]);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((d) => (d ? { ...d, [key]: value } : d));

  async function invalidate() {
    await refetch();
    await queryClient.invalidateQueries({ queryKey: ["products"] });
  }

  async function save() {
    if (!draft) return;
    setBusy(true);
    try {
      await updateProduct(id, {
        name: draft.name,
        slug: draft.slug || slugify(draft.name),
        short_description: draft.short_description || null,
        description: draft.description || null,
        category_id: draft.category_id || null,
        ingredients: draft.ingredients || null,
        nutrition: draft.nutrition || null,
        keywords: draft.keywords || null,
        is_new: draft.is_new,
        is_best_seller: draft.is_best_seller,
        is_featured: draft.is_featured,
        price_hidden: draft.price_hidden,
        active: draft.active,
        sort_order: draft.sort_order,
      });
      await invalidate();
      toast.success("تم حفظ بيانات المنتج");
    } catch (err) {
      toast.error("تعذّر الحفظ", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setBusy(false);
    }
  }

  if (!product || !draft) {
    return (
      <AdminShell title="تعديل منتج">
        <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
      </AdminShell>
    );
  }

  const variants = [...(product.product_variants ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const images = product.product_images ?? [];

  return (
    <AdminShell
      title={draft.name}
      description="البيانات، الأوزان والأسعار، والصور."
      actions={
        <>
          <Button variant="outline" asChild>
            <Link to="/admin/products">
              <CaretRight />
              رجوع
            </Link>
          </Button>
          <Button onClick={save} disabled={busy}>
            <FloppyDisk />
            {busy ? "جارٍ الحفظ…" : "حفظ"}
          </Button>
        </>
      }
    >
      {/* ------------------------------ basic data ------------------------------ */}
      <section className="surface-card space-y-4 p-4 sm:p-5">
        <h2 className="text-base font-bold text-foreground">بيانات المنتج</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">الاسم</Label>
            <Input id="name" value={draft.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">الرابط (slug)</Label>
            <Input id="slug" value={draft.slug} onChange={(e) => set("slug", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>القسم</Label>
            <Select
              value={draft.category_id || "none"}
              onValueChange={(v) => set("category_id", v === "none" ? "" : v)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">بدون قسم</SelectItem>
                {(categories ?? []).map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="sort">الترتيب</Label>
            <Input
              id="sort"
              type="number"
              value={draft.sort_order}
              onChange={(e) => set("sort_order", Number(e.target.value) || 0)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="short">وصف مختصر</Label>
          <Input
            id="short"
            value={draft.short_description}
            onChange={(e) => set("short_description", e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="desc">الوصف الكامل</Label>
          <Textarea
            id="desc"
            rows={4}
            value={draft.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="ing">المكونات</Label>
            <Textarea
              id="ing"
              rows={3}
              value={draft.ingredients}
              onChange={(e) => set("ingredients", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="nut">القيمة الغذائية</Label>
            <Textarea
              id="nut"
              rows={3}
              value={draft.nutrition}
              onChange={(e) => set("nutrition", e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="kw">كلمات البحث</Label>
          <Input
            id="kw"
            value={draft.keywords}
            onChange={(e) => set("keywords", e.target.value)}
          />
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ["active", "ظاهر في الموقع"],
              ["is_new", "وصل حديثًا"],
              ["is_best_seller", "الأكثر مبيعًا"],
              ["is_featured", "مميز في الرئيسية"],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg bg-secondary px-3 text-sm font-medium text-foreground"
            >
              {label}
              <Switch checked={draft[key]} onCheckedChange={(v) => set(key, v)} />
            </label>
          ))}
          {allPricesHidden ? (
            <div className="flex min-h-11 items-center justify-between gap-3 rounded-lg bg-secondary px-3 py-2 text-sm font-medium text-foreground">
              <span className="min-w-0">
                السعر مخفي لكل المنتجات
                <Link
                  to="/admin/settings"
                  className="block text-xs font-semibold text-primary underline underline-offset-4"
                >
                  غيّره من الإعدادات
                </Link>
              </span>
              <Switch checked disabled aria-label="السعر مخفي لكل المنتجات من الإعدادات" />
            </div>
          ) : (
            <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg bg-secondary px-3 text-sm font-medium text-foreground">
              إخفاء سعر هذا المنتج
              <Switch
                checked={draft.price_hidden}
                onCheckedChange={(v) => set("price_hidden", v)}
              />
            </label>
          )}
        </div>
      </section>

      {/* -------------------------------- variants ------------------------------- */}
      <VariantsSection productId={id} variants={variants} onChange={invalidate} />

      {/* --------------------------------- images -------------------------------- */}
      <section className="surface-card space-y-4 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-bold text-foreground">الصور</h2>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-sm font-semibold transition-colors duration-300 ease-brand hover:bg-secondary active:scale-[0.98]">
            <UploadSimple className="size-4" />
            رفع صورة
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const path = await uploadMedia(file, `products/${id}`);
                  await addProductImage(id, path, images.length === 0);
                  await invalidate();
                  toast.success("تم رفع الصورة");
                } catch (err) {
                  toast.error("تعذّر الرفع", {
                    description: err instanceof Error ? err.message : undefined,
                  });
                } finally {
                  e.target.value = "";
                }
              }}
            />
          </label>
        </div>

        {images.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((img) => (
              <div key={img.id} className="overflow-hidden rounded-md border border-border">
                <div className="aspect-square bg-muted">
                  <MediaImage
                    src={img.image_url}
                    alt={img.alt_text ?? ""}
                    className="size-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between p-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="تعيين كصورة رئيسية"
                    onClick={async () => {
                      try {
                        await setPrimaryImage(id, img.id);
                        await invalidate();
                        toast.success("تم تعيين الصورة الرئيسية");
                      } catch (err) {
                        toast.error("تعذّر تغيير الصورة الرئيسية", {
                          description: err instanceof Error ? err.message : undefined,
                        });
                      }
                    }}
                  >
                    <Star
                      className={`size-4 ${img.is_primary ? "fill-primary text-primary" : ""}`}
                    />
                  </Button>
                  <ConfirmButton
                    variant="ghost"
                    size="icon"
                    aria-label="حذف الصورة"
                    title="حذف هذه الصورة؟"
                    onConfirm={async () => {
                      await deleteProductImage(img.id);
                      await invalidate();
                      toast.success("تم حذف الصورة");
                    }}
                  >
                    <Trash className="size-4 text-destructive" />
                  </ConfirmButton>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">لا توجد صور بعد.</p>
        )}
      </section>
    </AdminShell>
  );
}

function VariantsSection({
  productId,
  variants,
  onChange,
}: {
  productId: string;
  variants: Variant[];
  onChange: () => Promise<void>;
}) {
  async function add() {
    try {
      await saveVariant({
        product_id: productId,
        weight_value: 100,
        weight_unit: "جم",
        price: 0,
        sort_order: variants.length,
        is_default: variants.length === 0,
      });
      await onChange();
    } catch (err) {
      toast.error("تعذّر الإضافة", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  async function patch(v: Variant, values: Record<string, unknown>) {
    try {
      await saveVariant({ ...values, id: v.id, product_id: productId } as never);
      await onChange();
    } catch (err) {
      toast.error("تعذّر الحفظ", {
        description: err instanceof Error ? err.message : undefined,
      });
    }
  }

  return (
    <section className="surface-card space-y-4 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-foreground">الأوزان والأسعار</h2>
        <Button variant="outline" size="sm" onClick={add}>
          <Plus className="size-4" />
          وزن جديد
        </Button>
      </div>

      {variants.length ? (
        <div className="space-y-3">
          {variants.map((v) => (
            <div
              key={v.id}
              className="grid grid-cols-2 gap-3 rounded-lg border border-border p-3 lg:grid-cols-4"
            >
              <div className="space-y-1.5">
                <Label>الوزن</Label>
                <Input
                  type="number"
                  defaultValue={Number(v.weight_value)}
                  onBlur={(e) => patch(v, { weight_value: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>الوحدة</Label>
                <Select
                  value={v.weight_unit}
                  onValueChange={(val) => patch(v, { weight_unit: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UNITS.map((u) => (
                      <SelectItem key={u} value={u}>
                        {u}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>السعر</Label>
                <Input
                  type="number"
                  defaultValue={Number(v.price)}
                  onBlur={(e) => patch(v, { price: Number(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>السعر قبل الخصم</Label>
                <Input
                  type="number"
                  defaultValue={v.old_price ? Number(v.old_price) : ""}
                  onBlur={(e) =>
                    patch(v, { old_price: e.target.value ? Number(e.target.value) : null })
                  }
                />
              </div>
              <div className="space-y-1.5">
                <Label>حالة التوفر</Label>
                <Select
                  value={v.availability}
                  onValueChange={(val) => patch(v, { availability: val })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(AVAILABILITY_LABEL).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>الكود (SKU)</Label>
                <Input
                  defaultValue={v.sku ?? ""}
                  onBlur={(e) => patch(v, { sku: e.target.value || null })}
                />
              </div>
              <div className="col-span-2 space-y-1.5 lg:col-span-1">
                <Label>العبوة</Label>
                <Input
                  defaultValue={v.packaging ?? ""}
                  onBlur={(e) => patch(v, { packaging: e.target.value || null })}
                />
              </div>
              <div className="col-span-2 flex items-end justify-between gap-2 lg:col-span-1">
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <Switch
                    checked={v.active}
                    onCheckedChange={(val) => patch(v, { active: val })}
                  />
                  ظاهر
                </label>
                <div className="flex gap-1">
                  <Button
                    variant={v.is_default ? "default" : "outline"}
                    size="sm"
                    onClick={async () => {
                       try {
                         await setDefaultVariant(productId, v.id);
                         await onChange();
                         toast.success("تم تعيين الوزن الافتراضي");
                       } catch (err) {
                         toast.error("تعذّر تعيين الوزن الافتراضي", {
                           description: err instanceof Error ? err.message : undefined,
                         });
                       }
                    }}
                  >
                    افتراضي
                  </Button>
                  <ConfirmButton
                    variant="ghost"
                    size="icon"
                    aria-label="حذف الوزن"
                    title="حذف هذا الوزن؟"
                    onConfirm={async () => {
                      await deleteVariant(v.id);
                      await onChange();
                    }}
                  >
                    <Trash className="size-4 text-destructive" />
                  </ConfirmButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">أضف وزنًا واحدًا على الأقل ليظهر المنتج بوزنه وسعره.</p>
      )}
    </section>
  );
}
