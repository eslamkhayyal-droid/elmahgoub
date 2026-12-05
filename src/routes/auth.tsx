import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { CircleNotch, SignIn } from "@phosphor-icons/react";
import { supabase } from "@/integrations/supabase/client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteShell } from "@/components/site/SiteShell";
import { MfaChallenge } from "@/components/admin/MfaSettings";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "دخول المدير | المحجوب لمنتجات الألبان" },
      {
        name: "description",
        content: "تسجيل دخول فريق المحجوب لإدارة المنتجات والأقسام والاستفسارات.",
      },
      { property: "og:title", content: "دخول لوحة تحكم المحجوب" },
      { property: "og:description", content: "لوحة إدارة منتجات المحجوب للألبان." },
      { name: "robots", content: "noindex" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [factorId, setFactorId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) void afterAuth();
    });
  }, [navigate]);

  async function afterAuth() {
    const { data: assurance, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (error) { toast.error("تعذّر التحقق من الحساب"); return; }
    if (assurance.nextLevel === "aal2" && assurance.currentLevel !== "aal2") {
      const { data } = await supabase.auth.mfa.listFactors();
      const factor = data?.totp[0];
      if (factor) { setFactorId(factor.id); return; }
    }
    navigate({ to: "/admin", replace: true });
  }

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      toast.error("تعذّر تسجيل الدخول؛ راجع البريد وكلمة المرور أو حاول بعد قليل");
      return;
    }
    toast.success("تم تسجيل الدخول");
    await afterAuth();
  }

  return (
    <SiteShell>
      <div className="container-page flex justify-center py-14">
        <div className="w-full max-w-md surface-card p-6">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-bold text-foreground">لوحة التحكم</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              الدخول مخصّص لفريق إدارة المحجوب لمنتجات الألبان.
            </p>
          </div>

          {factorId ? <MfaChallenge factorId={factorId} onVerified={() => { navigate({ to: "/admin", replace: true }); }} /> :
              <form className="space-y-4 pt-4" onSubmit={signIn}>
                <Fields
                  email={email}
                  password={password}
                  setEmail={setEmail}
                  setPassword={setPassword}
                />
                <Button type="submit" className="w-full gap-2" disabled={busy}>
                  {busy ? <CircleNotch className="size-4 animate-spin" /> : <SignIn className="size-4" />}
                  دخول
                </Button>
              </form>
          }
        </div>
      </div>
    </SiteShell>
  );
}

function Fields({
  email,
  password,
  setEmail,
  setPassword,
}: {
  email: string;
  password: string;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
}) {
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <Input
          id="email"
          type="email"
          required
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@example.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">كلمة المرور</Label>
        <Input
          id="password"
          type="password"
          required
          minLength={6}
          dir="ltr"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </div>
    </>
  );
}
