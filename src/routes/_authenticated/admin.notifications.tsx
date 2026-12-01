import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, ClockCounterClockwise, DeviceMobile, PaperPlaneTilt } from "@phosphor-icons/react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  listNotificationLogsFn,
  sendNotificationFn,
} from "@/lib/notifications.functions";
import { useServerFn } from "@tanstack/react-start";

export const Route = createFileRoute("/_authenticated/admin/notifications")({
  head: () => ({
    meta: [
      { title: "الإشعارات | لوحة تحكم المحجوب" },
      { name: "description", content: "إرسال إشعارات تسويقية لتطبيق Android." },
      { property: "og:title", content: "إدارة الإشعارات" },
      { property: "og:description", content: "إرسال إشعارات للعملاء عبر التطبيق." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminNotifications,
});

function AdminNotifications() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");

  const sendFn = useServerFn(sendNotificationFn);
  const logsFn = useServerFn(listNotificationLogsFn);

  const { data: logs, isLoading } = useQuery({
    queryKey: ["notification-logs"],
    queryFn: () => logsFn(),
  });

  const send = useMutation({
    mutationFn: () => sendFn({ data: { title, body, link: link || undefined } }),
    onSuccess: (res) => {
      toast.success(`تم الإرسال: ${res.sent} نجاح / ${res.failed} فشل`);
      setTitle("");
      setBody("");
      setLink("");
      queryClient.invalidateQueries({ queryKey: ["notification-logs"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <AdminShell
      title="الإشعارات"
      description="إرسال إشعارات تسويقية لكل من ثبّت تطبيق Android."
      actions={
        <Button
          onClick={() => send.mutate()}
          disabled={!title.trim() || !body.trim() || send.isPending}
        >
          <PaperPlaneTilt className="size-4" />
          إرسال للكل
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4 rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-primary">
            <Bell className="size-5" />
            <h2 className="font-bold">إشعار جديد</h2>
          </div>

          <div className="space-y-2">
            <Label htmlFor="title">عنوان الإشعار</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: عرض خاص هذا الأسبوع"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="body">نص الإشعار</Label>
            <Textarea
              id="body"
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="اكتب نص الإشعار القصير الذي سيظهر على أجهزة العملاء..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="link">رابط عند الضغط (اختياري)</Label>
            <Input
              id="link"
              dir="ltr"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://elmahgoub.lovable.app/products"
            />
            <p className="text-xs text-muted-foreground">
              يمكن وضع رابط منتج، قسم، أو صفحة عرض. يُفتح داخل التطبيق.
            </p>
          </div>
        </div>

        <div className="space-y-4 rounded-lg border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-primary">
            <DeviceMobile className="size-5" />
            <h2 className="font-bold">تعليمات التطبيق</h2>
          </div>
          <ul className="list-disc space-y-2 pe-4 text-sm text-muted-foreground">
            <li>الإشعارات تصل فقط للأجهزة التي ثبّتت تطبيق Android.</li>
            <li>يجب إضافة ملف Firebase Service Account في الإعدادات.</li>
            <li>يمكن اختبار الإشعار أولًا على جهاز واحد قبل الإرسال للكل.</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 space-y-4">
        <div className="flex items-center gap-2">
          <ClockCounterClockwise className="size-5 text-primary" />
          <h2 className="font-bold">سجل الإشعارات</h2>
        </div>

        {isLoading ? (
          <p className="text-sm text-muted-foreground">جارٍ التحميل…</p>
        ) : !logs?.length ? (
          <p className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
            لم يُرسل أي إشعار بعد.
          </p>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-foreground">{log.title}</p>
                    <p className="text-sm text-muted-foreground">{log.body}</p>
                    {log.link ? (
                      <p className="mt-1 text-xs text-primary" dir="ltr">
                        {log.link}
                      </p>
                    ) : null}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(log.created_at).toLocaleString("ar-EG")}
                  </div>
                </div>
                <div className="mt-3 flex gap-4 text-xs">
                  <span className="text-emerald-600">نجاح: {log.sent_count}</span>
                  <span className="text-destructive">فشل: {log.failed_count}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
