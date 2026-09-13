import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Save, Trash2, Upload } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { useSettings } from "@/hooks/useSite";
import { saveSettings, uploadMedia } from "@/lib/admin";
import { MediaImage } from "@/components/site/MediaImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => ({
    meta: [
      { title: "الإعدادات | لوحة تحكم المحجوب" },
      { name: "description", content: "بيانات الشركة وطرق التواصل ومحتوى الموقع." },
      { property: "og:title", content: "إعدادات الموقع" },
      { property: "og:description", content: "تحديث بيانات التواصل والمحتوى العام." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminSettings,
});

type Form = {
  id?: string;
  company_name: string;
  company_name_en: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  working_hours: string;
  currency: string;
  logo_url: string;
  favicon_url: string;
  about_content: string;
  footer_text: string;
  show_prices: boolean;
  hero_image_url: string;
  hero_slides: string[];
  hero_headline: string;
  hero_subheadline: string;

};

const EMPTY: Form = {
  company_name: "",
  company_name_en: "",
  phone: "",
  whatsapp: "",
  email: "",
  address: "",
  working_hours: "",
  currency: "EGP",
  logo_url: "",
  favicon_url: "",
  about_content: "",
  footer_text: "",
  show_prices: true,
  hero_image_url: "",
  hero_slides: [],
  hero_headline: "",
  hero_subheadline: "",

};


function AdminSettings() {
  const { data: settings } = useSettings();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Form>(EMPTY);

  useEffect(() => {
    if (!settings) return;
    const heroData = (settings.hero_content ?? {}) as Record<string, unknown>;
    const str = (k: string) => (heroData[k] as string | undefined) ?? "";
    setForm({
      id: settings.id,
      company_name: settings.company_name ?? "",
      company_name_en: settings.company_name_en ?? "",
      phone: settings.phone ?? "",
      whatsapp: settings.whatsapp ?? "",
      email: settings.email ?? "",
      address: settings.address ?? "",
      working_hours: settings.working_hours ?? "",
      currency: settings.currency ?? "EGP",
      logo_url: settings.logo_url ?? "",
      favicon_url: settings.favicon_url ?? "",
      about_content: settings.about_content ?? "",
      footer_text: settings.footer_text ?? "",
      show_prices: settings.show_prices ?? true,
      hero_image_url: str("image_url"),
      hero_slides: (Array.isArray(heroData["slides"]) ? (heroData["slides"] as unknown[]) : [])
        .filter((s): s is string => typeof s === "string" && s.length > 0),
      hero_headline: str("headline"),
      hero_subheadline: str("subheadline"),
    });
  }, [settings]);


  const save = useMutation({
    mutationFn: async () => {
      const heroData = {
        ...((settings?.hero_content ?? {}) as Record<string, unknown>),
        image_url: form.hero_image_url || "",
        slides: form.hero_slides.filter(Boolean),

        headline: form.hero_headline || "",
        subheadline: form.hero_subheadline || "",
      };
      return saveSettings({
        ...(form.id ? { id: form.id } : {}),
        company_name: form.company_name,
        company_name_en: form.company_name_en,
        phone: form.phone || null,
        whatsapp: form.whatsapp || null,
        email: form.email || null,
        address: form.address || null,
        working_hours: form.working_hours || null,
        currency: form.currency,
        logo_url: form.logo_url || null,
        favicon_url: form.favicon_url || null,
        about_content: form.about_content || null,
        footer_text: form.footer_text || null,
        show_prices: form.show_prices,
        hero_content: heroData,
      });
    },

    onSuccess: () => {
      toast.success("تم حفظ الإعدادات");
      queryClient.invalidateQueries({ queryKey: ["site_settings"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const set = (values: Partial<Form>) => setForm((prev) => ({ ...prev, ...values }));

  return (
    <AdminShell
      title="الإعدادات"
      description="بيانات الشركة وطرق التواصل والمحتوى العام."
      actions={
        <Button onClick={() => save.mutate()} disabled={save.isPending}>
          <Save className="size-4" />
          حفظ
        </Button>
      }
    >
      <div className="grid gap-4 rounded-lg border border-border bg-card p-5 md:grid-cols-2">
        <Field label="اسم الشركة">
          <Input
            value={form.company_name}
            onChange={(e) => set({ company_name: e.target.value })}
          />
        </Field>
        <Field label="الاسم بالإنجليزية">
          <Input
            dir="ltr"
            value={form.company_name_en}
            onChange={(e) => set({ company_name_en: e.target.value })}
          />
        </Field>
        <Field label="الهاتف">
          <Input dir="ltr" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
        </Field>
        <Field label="واتساب">
          <Input
            dir="ltr"
            value={form.whatsapp}
            onChange={(e) => set({ whatsapp: e.target.value })}
          />
        </Field>
        <Field label="البريد الإلكتروني">
          <Input dir="ltr" value={form.email} onChange={(e) => set({ email: e.target.value })} />
        </Field>
        <Field label="العملة">
          <Input value={form.currency} onChange={(e) => set({ currency: e.target.value })} />
        </Field>
        <Field label="العنوان">
          <Input value={form.address} onChange={(e) => set({ address: e.target.value })} />
        </Field>
        <Field label="مواعيد العمل">
          <Input
            value={form.working_hours}
            onChange={(e) => set({ working_hours: e.target.value })}
          />
        </Field>
        <Field label="شعار الشركة">
          <ImagePicker
            value={form.logo_url}
            onChange={(v) => set({ logo_url: v })}
            hint="ارفع صورة الشعار (PNG بخلفية شفافة يفضّل) أو الصق رابطًا."
          />
        </Field>
        <Field label="أيقونة الموقع (Favicon)">
          <ImagePicker
            value={form.favicon_url}
            onChange={(v) => set({ favicon_url: v })}
            hint="صورة مربعة صغيرة تظهر في تبويب المتصفح."
          />
        </Field>
        <Field label="صور الواجهة الرئيسية (سلايدر متحرك)" className="md:col-span-2">
          <HeroSlidesPicker
            values={form.hero_slides}
            onChange={(v) => set({ hero_slides: v })}
          />
        </Field>
        <Field label="صورة الواجهة الاحتياطية" className="md:col-span-2">
          <ImagePicker
            value={form.hero_image_url}
            onChange={(v) => set({ hero_image_url: v })}
            hint="تُستخدم لو لم تُضف صور للسلايدر، وتظهر أيضًا في صفحة من نحن (يفضّل 1600×1200)."
          />
        </Field>

        <Field label="عنوان الواجهة">
          <Input
            value={form.hero_headline}
            onChange={(e) => set({ hero_headline: e.target.value })}
          />
        </Field>
        <Field label="وصف الواجهة">
          <Input
            value={form.hero_subheadline}
            onChange={(e) => set({ hero_subheadline: e.target.value })}
          />
        </Field>

        <Field label="نبذة عنّا" className="md:col-span-2">
          <Textarea
            rows={5}
            value={form.about_content}
            onChange={(e) => set({ about_content: e.target.value })}
          />
        </Field>
        <Field label="نص الفوتر" className="md:col-span-2">
          <Textarea
            rows={3}
            value={form.footer_text}
            onChange={(e) => set({ footer_text: e.target.value })}
          />
        </Field>
        <div className="flex items-center gap-3 md:col-span-2">
          <Switch
            checked={form.show_prices}
            onCheckedChange={(v) => set({ show_prices: v })}
          />
          <span className="text-sm text-muted-foreground">إظهار الأسعار للعملاء</span>
        </div>
      </div>
    </AdminShell>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`space-y-2 ${className ?? ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function ImagePicker({
  value,
  onChange,
  hint,
}: {
  value: string;
  onChange: (value: string) => void;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const path = await uploadMedia(file, "branding");
      onChange(path);
      toast.success("تم رفع الصورة، اضغط حفظ لتثبيت التغيير");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <MediaImage
          src={value || null}
          alt="معاينة"
          className="size-16 rounded-md border border-border object-contain bg-background"
          fallbackLabel="؟"
        />
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="size-4" />
            {busy ? "جارٍ الرفع..." : "رفع صورة"}
          </Button>
          {value ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
              <Trash2 className="size-4" />
              إزالة
            </Button>
          ) : null}
        </div>
      </div>
      <Input
        dir="ltr"
        placeholder="أو الصق رابط الصورة"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function HeroSlidesPicker({
  values,
  onChange,
}: {
  values: string[];
  onChange: (values: string[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const paths: string[] = [];
      for (const file of Array.from(files)) {
        paths.push(await uploadMedia(file, "branding"));
      }
      onChange([...values, ...paths]);
      toast.success("تم رفع الصور، اضغط حفظ لتثبيت التغيير");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...values];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item as string);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => addFiles(e.target.files)}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          <Upload className="size-4" />
          {busy ? "جارٍ الرفع..." : "إضافة صور"}
        </Button>
      </div>

      {values.length ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {values.map((src, i) => (
            <div key={`${src}-${i}`} className="overflow-hidden rounded-md border border-border">
              <MediaImage
                src={src}
                alt={`صورة الواجهة ${i + 1}`}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex items-center justify-between gap-1 p-2">
                <span className="text-xs text-muted-foreground">#{i + 1}</span>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="تأخير"
                    onClick={() => move(i, 1)}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="تقديم"
                    onClick={() => move(i, -1)}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="حذف"
                    onClick={() => onChange(values.filter((_, idx) => idx !== i))}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">
          لم تُضف صور بعد — سيتم عرض الصورة الاحتياطية في الواجهة.
        </p>
      )}
    </div>
  );
}
