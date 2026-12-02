import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FloppyDisk, Plus, Trash } from "@phosphor-icons/react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ImagePicker } from "@/components/admin/ImagePicker";
import { AdminShell } from "@/components/admin/AdminShell";
import { useCategories } from "@/hooks/useSite";
import { deleteCategory, saveCategory } from "@/lib/admin";
import type { Category } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/admin/categories")({
  head: () => ({
    meta: [
      { title: "إدارة الأقسام | لوحة تحكم المحجوب" },
      { name: "description", content: "إضافة وتعديل وحذف أقسام منتجات الألبان." },
      { property: "og:title", content: "إدارة الأقسام" },
      { property: "og:description", content: "تنظيم أقسام الكتالوج." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminCategories,
});

type Draft = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  sort_order: number;
  active: boolean;
};

function toDraft(c: Category): Draft {
  return {
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description ?? "",
    image_url: c.image_url ?? "",
    sort_order: c.sort_order,
    active: c.active,
  };
}

const EMPTY: Draft = {
  name: "",
  slug: "",
  description: "",
  image_url: "",
  sort_order: 0,
  active: true,
};

function AdminCategories() {
  const { data: categories } = useCategories(true);
  const queryClient = useQueryClient();
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [newDraft, setNewDraft] = useState<Draft | null>(null);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["categories"] });
    queryClient.invalidateQueries({ queryKey: ["products"] });
  };

  const save = useMutation({
    mutationFn: async (draft: Draft) =>
      saveCategory({
        ...(draft.id ? { id: draft.id } : {}),
        name: draft.name.trim(),
        slug: draft.slug.trim(),
        description: draft.description.trim() || null,
        image_url: draft.image_url.trim() || null,
        sort_order: Number(draft.sort_order) || 0,
        active: draft.active,
      }),
    onSuccess: () => {
      toast.success("تم حفظ القسم");
      setNewDraft(null);
      setDrafts({});
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: deleteCategory,
    onSuccess: () => {
      toast.success("تم حذف القسم");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function rowDraft(c: Category) {
    return drafts[c.id] ?? toDraft(c);
  }

  function patch(c: Category, values: Partial<Draft>) {
    setDrafts((prev) => ({ ...prev, [c.id]: { ...rowDraft(c), ...values } }));
  }

  return (
    <AdminShell
      title="الأقسام"
      description="نظّم أقسام المنتجات التي تظهر للعميل."
      actions={
        <Button onClick={() => setNewDraft(EMPTY)} disabled={newDraft !== null}>
          <Plus className="size-4" />
          قسم جديد
        </Button>
      }
    >
      <div className="space-y-4">
        {newDraft ? (
          <CategoryForm
            draft={newDraft}
            onChange={(v) => setNewDraft({ ...newDraft, ...v })}
            onSave={() => save.mutate(newDraft)}
            onCancel={() => setNewDraft(null)}
            saving={save.isPending}
          />
        ) : null}

        {(categories ?? []).map((c) => (
          <CategoryForm
            key={c.id}
            draft={rowDraft(c)}
            onChange={(v) => patch(c, v)}
            onSave={() => save.mutate(rowDraft(c))}
            onDelete={() => remove.mutate(c.id)}
            deleteTitle={`حذف القسم «${c.name}»؟`}
            saving={save.isPending}
          />
        ))}
      </div>
    </AdminShell>
  );
}

function CategoryForm({
  draft,
  onChange,
  onSave,
  onDelete,
  deleteTitle,
  onCancel,
  saving,
}: {
  draft: Draft;
  onChange: (values: Partial<Draft>) => void;
  onSave: () => void;
  onDelete?: () => void;
  deleteTitle?: string;
  onCancel?: () => void;
  saving: boolean;
}) {
  return (
    <div className="surface-card grid gap-4 p-4 sm:p-5 md:grid-cols-2">
      <div className="space-y-2">
        <Label>الاسم</Label>
        <Input value={draft.name} onChange={(e) => onChange({ name: e.target.value })} />
      </div>
      <div className="space-y-2">
        <Label>الرابط (slug)</Label>
        <Input
          dir="ltr"
          value={draft.slug}
          onChange={(e) => onChange({ slug: e.target.value })}
        />
      </div>
      <div className="space-y-2 md:col-span-2">
        <Label>الوصف</Label>
        <Input
          value={draft.description}
          onChange={(e) => onChange({ description: e.target.value })}
        />
      </div>
      <div className="space-y-2">
        <Label>صورة القسم</Label>
        <ImagePicker
          value={draft.image_url}
          onChange={(v) => onChange({ image_url: v })}
          folder="categories"
          hint="ارفع صورة للقسم أو الصق رابطًا (يفضّل 1600×900)."
        />
      </div>
      <div className="space-y-2">
        <Label>الترتيب</Label>
        <Input
          type="number"
          value={draft.sort_order}
          onChange={(e) => onChange({ sort_order: Number(e.target.value) })}
        />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg bg-secondary px-3 text-sm font-medium text-foreground">
        ظاهر في الموقع
        <Switch checked={draft.active} onCheckedChange={(v) => onChange({ active: v })} />
      </label>
      <div className="flex items-center justify-end gap-2 *:flex-1 sm:*:flex-none">
        {onCancel ? (
          <Button variant="ghost" onClick={onCancel}>
            إلغاء
          </Button>
        ) : null}
        {onDelete ? (
          <ConfirmButton
            variant="outline"
            title={deleteTitle ?? "حذف هذا القسم؟"}
            onConfirm={onDelete}
          >
            <Trash className="size-4" />
            حذف
          </ConfirmButton>
        ) : null}
        <Button onClick={onSave} disabled={saving || !draft.name || !draft.slug}>
          <FloppyDisk className="size-4" />
          حفظ
        </Button>
      </div>
    </div>
  );
}
