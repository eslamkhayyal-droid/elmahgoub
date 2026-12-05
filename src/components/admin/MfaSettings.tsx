import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ShieldCheck } from "@phosphor-icons/react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function MfaChallenge({ factorId, onVerified }: { factorId: string; onVerified: () => void }) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  return <form className="space-y-4" onSubmit={async e => {
    e.preventDefault(); setBusy(true);
    try {
      const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
      if (error) { toast.error("رمز التحقق غير صحيح أو انتهت صلاحيته"); return; }
      queryClient.clear(); onVerified();
    } finally { setBusy(false); }
  }}>
    <Label htmlFor="mfa-code">رمز تطبيق المصادقة</Label>
    <Input id="mfa-code" dir="ltr" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={e => setCode(e.target.value)} />
    <Button type="submit" disabled={busy || code.length !== 6}><ShieldCheck />تأكيد الرمز</Button>
  </form>;
}

export function MfaSettings() {
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [enrollment, setEnrollment] = useState<{ id: string; qr: string } | null>(null);
  useEffect(() => {
    supabase.auth.mfa.listFactors().then(({ data, error }) => {
      if (error) toast.error("تعذّر تحميل إعدادات حماية الحساب");
      setVerified((data?.totp.length ?? 0) > 0); setLoading(false);
    });
  }, []);
  async function enroll() {
    setBusy(true);
    try {
      const { data: factors } = await supabase.auth.mfa.listFactors();
      for (const factor of factors?.all ?? []) {
        if (factor.status === "unverified") await supabase.auth.mfa.unenroll({ factorId: factor.id });
      }
      const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "حساب إدارة المحجوب" });
      if (error || !data) { toast.error("تعذّر تفعيل التحقق بخطوتين"); return; }
      setEnrollment({ id: data.id, qr: data.totp.qr_code });
    } finally { setBusy(false); }
  }
  return <section className="space-y-4 border-t border-border pt-6">
    <h2 className="flex items-center gap-2 text-lg font-bold"><ShieldCheck className="text-primary" />حماية حسابك</h2>
    {loading ? <p>جارٍ التحقق…</p> : verified ? <p className="text-primary">التحقق بخطوتين مفعّل لهذا الحساب</p> : enrollment ? <>
      <p className="text-sm text-muted-foreground">امسح الرمز بتطبيق المصادقة، ثم أدخل الرمز المكوّن من ٦ أرقام. احتفظ بالتطبيق لاستعادة الدخول.</p>
      <img src={enrollment.qr} alt="رمز إعداد تطبيق المصادقة" className="size-48" />
      <MfaChallenge factorId={enrollment.id} onVerified={() => { setEnrollment(null); setVerified(true); toast.success("تم تفعيل التحقق بخطوتين"); }} />
      <Button variant="outline" onClick={async () => { await supabase.auth.mfa.unenroll({ factorId: enrollment.id }); setEnrollment(null); }}>إلغاء</Button>
    </> : <Button onClick={enroll} disabled={busy}><ShieldCheck />تفعيل التحقق بخطوتين</Button>}
  </section>;
}