import { useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { CircleNotch, Envelope, MapPin, Phone, Trash, UploadSimple } from "@phosphor-icons/react";
import { SiteShell } from "@/components/site/SiteShell";
import { MediaImage } from "@/components/site/MediaImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GOVERNORATES } from "@/lib/pricing";
import {
  COMPLAINT_IMAGE_TYPES,
  MAX_COMPLAINT_IMAGE_BYTES,
  submitInquiryFn,
  uploadComplaintImageFn,
} from "@/lib/inquiries.functions";
import { useServerFn } from "@tanstack/react-start";
import { useSettings } from "@/hooks/useSite";

type Search = { product?: string | undefined };

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    product: typeof search["product"] === "string" ? search["product"] : undefined,
  }),
  head: () => ({
    links: [{ rel: "canonical", href: "https://www.elmahgoubdairy.com/contact" }],
    meta: [
      { title: "استفسارات وشكاوى | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content:
          "أرسل استفسارك أو شكواك لفريق المحجوب لمنتجات الألبان مع إمكانية إرفاق صورة للمشكلة.",
      },
      { property: "og:title", content: "استفسارات وشكاوى | المحجوب لمنتجات الألبان" },
      {
        property: "og:description",
        content: "نموذج استفسار أو شكوى مع إرفاق صورة وبيانات التواصل المباشر.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContactPage,
});

const KINDS = [
  { value: "استفسار", label: "استفسار" },
  { value: "شكوى", label: "شكوى" },
];

function ContactPage() {
  const search = Route.useSearch();
  const { data: settings } = useSettings();
  const [busy, setBusy] = useState(false);
  const [governorate, setGovernorate] = useState("");
  const [kind, setKind] = useState("استفسار");
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const sendInquiry = useServerFn(submitInquiryFn);
  const uploadImage = useServerFn(uploadComplaintImageFn);

  async function onPickImage(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      if (!(file.type in COMPLAINT_IMAGE_TYPES)) {
        throw new Error("الصور المسموحة: JPG أو PNG أو WebP");
      }
      if (file.size > MAX_COMPLAINT_IMAGE_BYTES) {
        throw new Error("حجم الصورة أكبر من 5 ميجابايت");
      }
      const buf = new Uint8Array(await file.arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) {
        bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      }
      const b64 = btoa(bin);
      const { path } = await uploadImage({
        data: { filename: file.name, content_type: file.type, data_base64: b64 },
      });
      setImagePreview(`data:${file.type};base64,${b64}`);
      setImagePath(path);
      toast.success("تم رفع الصورة");
    } catch (err) {
      toast.error("تعذّر رفع الصورة", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "").trim();
    const phone = String(fd.get("phone") ?? "").trim();
    if (!name || !phone) {
      toast.error("الاسم ورقم الهاتف مطلوبان");
      return;
    }
    setBusy(true);
    try {
      await sendInquiry({
        data: {
          customer_name: name,
          phone,
          kind,
          image_url: imagePath,
          email: String(fd.get("email") ?? "") || null,
          governorate: governorate || null,
          message: String(fd.get("message") ?? "") || null,
          items: search.product
            ? [{ product_label: search.product, quantity: 1 }]
            : [],
        },
      });
      toast.success(kind === "شكوى" ? "تم إرسال شكواك" : "تم إرسال استفسارك", {
        description: "سنتواصل معك في أقرب وقت.",
      });
      form.reset();
      setGovernorate("");
      setImagePath(null);
      setKind("استفسار");
    } catch (err) {
      toast.error("تعذّر إرسال الطلب", {
        description: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteShell>
      <div className="pt-4">
        <div className="container-page py-8">
          <p className="eyebrow">تواصل</p>
          <h1 className="mt-1 text-3xl font-bold text-foreground">استفسارات وشكاوى</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            اكتب استفسارك أو شكواك، ويمكنك إرفاق صورة توضح المشكلة وسيتواصل معك فريقنا.
          </p>
        </div>
      </div>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={onSubmit}
          className="space-y-4 surface-card p-6"
        >
          {search.product ? (
            <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
              بخصوص المنتج: <span className="font-semibold">{search.product}</span>
            </p>
          ) : null}

          <div className="space-y-1.5">
            <Label>نوع الرسالة</Label>
            <Select value={kind} onValueChange={setKind}>
              <SelectTrigger className="sm:w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {KINDS.map((k) => (
                  <SelectItem key={k.value} value={k.value}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">الاسم *</Label>
              <Input id="name" name="name" maxLength={200} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">رقم الهاتف *</Label>
              <Input id="phone" name="phone" inputMode="tel" maxLength={50} pattern="[+0-9 ()-]{5,50}" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input id="email" name="email" type="email" maxLength={200} />
            </div>
            <div className="space-y-1.5">
              <Label>المحافظة</Label>
              <Select value={governorate} onValueChange={setGovernorate}>
                <SelectTrigger>
                  <SelectValue placeholder="اختر المحافظة" />
                </SelectTrigger>
                <SelectContent>
                  {GOVERNORATES.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="message">
              {kind === "شكوى" ? "تفاصيل الشكوى" : "رسالتك"}
            </Label>
            <Textarea id="message" name="message" rows={5} maxLength={5000} />
          </div>

          <div className="space-y-2">
            <Label>صورة توضح المشكلة (اختياري)</Label>
            <div className="flex items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => onPickImage(e.target.files?.[0])}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <CircleNotch className="size-4 animate-spin" />
                ) : (
                  <UploadSimple className="size-4" />
                )}
                رفع صورة
              </Button>
              {imagePath ? (
                <>
                  <div className="size-16 overflow-hidden rounded-md border border-border">
                    <MediaImage
                      src={imagePreview}
                      alt="صورة المشكلة"
                      className="size-full object-cover"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="حذف الصورة"
                    onClick={() => setImagePath(null)}
                  >
                    <Trash className="size-4" />
                  </Button>
                </>
              ) : null}
            </div>
          </div>

          <Button type="submit" disabled={busy || uploading}>
            {busy ? <CircleNotch className="size-4 animate-spin" /> : null}
            أرسل الرسالة
          </Button>
        </form>

        {(settings?.phone || settings?.email || settings?.address) && (
        <aside className="space-y-4 self-start surface-card p-6 text-sm">
          <h2 className="text-base font-bold text-foreground">بيانات التواصل</h2>
          {settings?.phone ? (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Phone className="size-4 text-primary" />
              {settings.phone}
            </p>
          ) : null}
          {settings?.email ? (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Envelope className="size-4 text-primary" />
              {settings.email}
            </p>
          ) : null}
          {settings?.address ? (
            <p className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="size-4 text-primary" />
              {settings.address}
            </p>
          ) : null}
        </aside>
        )}
      </div>
    </SiteShell>
  );
}
