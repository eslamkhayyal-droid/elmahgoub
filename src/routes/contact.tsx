import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2, Phone, MapPin, Mail } from "lucide-react";
import { SiteShell } from "@/components/site/SiteShell";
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
import { submitInquiry } from "@/lib/admin";
import { useSettings } from "@/hooks/useSite";

type Search = { product?: string | undefined };

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): Search => ({
    product: typeof search["product"] === "string" ? search["product"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "تواصل معنا | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content:
          "اطلب عرض سعر أو تواصل مع فريق المحجوب لمنتجات الألبان للاستفسار عن المنتجات والتوزيع.",
      },
      { property: "og:title", content: "تواصل مع المحجوب لمنتجات الألبان" },
      {
        property: "og:description",
        content: "نموذج طلب عرض سعر وبيانات التواصل المباشر مع فريق المبيعات.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const search = Route.useSearch();
  const { data: settings } = useSettings();
  const [busy, setBusy] = useState(false);
  const [governorate, setGovernorate] = useState("");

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
      await submitInquiry(
        {
          customer_name: name,
          phone,
          email: String(fd.get("email") ?? "") || null,
          governorate: governorate || null,
          message: String(fd.get("message") ?? "") || null,
        },
        search.product
          ? [{ product_label: search.product, quantity: 1 }]
          : [],
      );
      toast.success("تم إرسال طلبك", { description: "سنتواصل معك في أقرب وقت." });
      form.reset();
      setGovernorate("");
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
      <div className="border-b border-border bg-cream">
        <div className="container-page py-8">
          <p className="eyebrow">تواصل</p>
          <h1 className="mt-1 text-3xl font-bold text-foreground">تواصل معنا</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            املأ البيانات وسيتواصل معك فريق المبيعات لتزويدك بعرض السعر المناسب.
          </p>
        </div>
      </div>

      <div className="container-page grid gap-8 py-8 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-lg border border-border bg-card p-6"
        >
          {search.product ? (
            <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
              بخصوص المنتج: <span className="font-semibold">{search.product}</span>
            </p>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">الاسم *</Label>
              <Input id="name" name="name" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">رقم الهاتف *</Label>
              <Input id="phone" name="phone" inputMode="tel" required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input id="email" name="email" type="email" />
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
            <Label htmlFor="message">رسالتك</Label>
            <Textarea id="message" name="message" rows={5} />
          </div>

          <Button type="submit" disabled={busy}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            إرسال الطلب
          </Button>
        </form>

        <aside className="space-y-4 self-start rounded-lg border border-border bg-card p-6 text-sm">
          <h2 className="text-base font-bold text-foreground">بيانات التواصل</h2>
          {settings?.phone ? (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Phone className="size-4 text-primary" />
              {settings.phone}
            </p>
          ) : null}
          {settings?.email ? (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Mail className="size-4 text-primary" />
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
      </div>
    </SiteShell>
  );
}
