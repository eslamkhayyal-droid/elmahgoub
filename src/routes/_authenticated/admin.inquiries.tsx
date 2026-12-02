import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Phone, Trash, WhatsappLogo } from "@phosphor-icons/react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaImage, useMediaUrl } from "@/components/site/MediaImage";
import { Badge } from "@/components/ui/badge";
import { deleteInquiry, fetchInquiries, updateInquiryStatus } from "@/lib/admin";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/admin/inquiries")({
  head: () => ({
    meta: [
      { title: "الاستفسارات والشكاوى | لوحة تحكم المحجوب" },
      { name: "description", content: "متابعة استفسارات وشكاوى العملاء الواردة." },
      { property: "og:title", content: "الاستفسارات والشكاوى" },
      { property: "og:description", content: "إدارة استفسارات وشكاوى العملاء ومتابعتها." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminInquiries,
});

const STATUSES = [
  { value: "جديد", label: "جديد" },
  { value: "تمت المتابعة", label: "تمت المتابعة" },
  { value: "مغلق", label: "مغلق" },
];

function AdminInquiries() {
  const queryClient = useQueryClient();
  const { data: inquiries, isLoading } = useQuery({
    queryKey: ["admin-inquiries"],
    queryFn: fetchInquiries,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });

  const setStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateInquiryStatus(id, status),
    onSuccess: () => {
      toast.success("تم تحديث الحالة");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: deleteInquiry,
    onSuccess: () => {
      toast.success("تم حذف الاستفسار");
      invalidate();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
      <AdminShell
      title="الاستفسارات والشكاوى"
      description="استفسارات وشكاوى العملاء الواردة من الموقع."
    >
      {isLoading ? (
        <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
      ) : !inquiries?.length ? (
        <p className="surface-card p-6 text-sm text-muted-foreground">
          لا توجد استفسارات حتى الآن.
        </p>
      ) : (
        <div className="space-y-4">
          {inquiries.map((q) => (
            <div key={q.id} className="surface-card p-4 sm:p-5">
              <div className="grid gap-3 sm:flex sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold text-foreground">{q.customer_name}</p>
                    <Badge variant={q.kind === "شكوى" ? "destructive" : "secondary"}>
                      {q.kind ?? "استفسار"}
                    </Badge>
                  </div>
                  <p className="break-all text-end text-sm text-muted-foreground" dir="ltr">
                    {q.phone}
                    {q.email ? ` · ${q.email}` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {[q.company_name, q.governorate].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={q.status}
                    onValueChange={(status) => setStatus.mutate({ id: q.id, status })}
                  >
                    <SelectTrigger aria-label="حالة الاستفسار" className="min-w-0 flex-1 bg-card sm:w-36 sm:flex-none">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button variant="outline" size="icon" className="shrink-0" asChild>
                    <a href={`tel:${q.phone}`} aria-label="اتصال">
                      <Phone className="size-4" />
                    </a>
                  </Button>
                  <Button variant="outline" size="icon" className="shrink-0" asChild>
                    <a
                      href={`https://wa.me/${(q.whatsapp ?? q.phone).replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="واتساب"
                    >
                      <WhatsappLogo className="size-4" />
                    </a>
                  </Button>
                  <ConfirmButton
                    variant="ghost"
                    size="icon"
                    aria-label="حذف"
                    className="shrink-0"
                    title="حذف هذا الاستفسار؟"
                    onConfirm={() => remove.mutate(q.id)}
                  >
                    <Trash className="text-destructive" />
                  </ConfirmButton>
                </div>
              </div>

              {q.message ? (
                <p className="mt-3 whitespace-pre-line text-sm text-foreground">{q.message}</p>
              ) : null}

              {q.image_url ? <InquiryImage path={q.image_url} /> : null}

              {q.inquiry_items?.length ? (
                <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                  {q.inquiry_items.map((item) => (
                    <li key={item.id}>
                      • {item.product_label ?? "منتج"} × {item.quantity}
                    </li>
                  ))}
                </ul>
              ) : null}

              <p className="mt-3 text-xs text-muted-foreground">
                {new Date(q.created_at).toLocaleString("ar-EG")}
              </p>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}

function InquiryImage({ path }: { path: string }) {
  const { data: url } = useMediaUrl(path);
  return (
    <a
      href={url ?? undefined}
      target="_blank"
      rel="noreferrer"
      className="mt-3 block size-28 overflow-hidden rounded-md border border-border"
      aria-label="فتح صورة المشكلة"
    >
      <MediaImage src={path} alt="صورة المشكلة" className="size-full object-cover" />
    </a>
  );
}
