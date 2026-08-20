import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2, LogIn } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { claimAdmin } from "@/lib/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SiteShell } from "@/components/site/SiteShell";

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
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  async function afterAuth() {
    try {
      await claimAdmin();
    } catch {
      /* ignore — an admin already exists */
    }
    navigate({ to: "/admin", replace: true });
  }

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) {
      toast.error("تعذّر تسجيل الدخول", { description: error.message });
      return;
    }
    toast.success("تم تسجيل الدخول");
    await afterAuth();
  }

  async function signUp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth` },
    });
    setBusy(false);
    if (error) {
      toast.error("تعذّر إنشاء الحساب", { description: error.message });
      return;
    }
    if (!data.session) {
      toast.success("تم إنشاء الحساب", {
        description: "راجع بريدك لتأكيد الحساب ثم سجّل الدخول.",
      });
      return;
    }
    toast.success("تم إنشاء الحساب وتسجيل الدخول");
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

          <Tabs defaultValue="signin">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="signin">تسجيل الدخول</TabsTrigger>
              <TabsTrigger value="signup">إنشاء حساب</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form className="space-y-4 pt-4" onSubmit={signIn}>
                <Fields
                  email={email}
                  password={password}
                  setEmail={setEmail}
                  setPassword={setPassword}
                />
                <Button type="submit" className="w-full gap-2" disabled={busy}>
                  {busy ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />}
                  دخول
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form className="space-y-4 pt-4" onSubmit={signUp}>
                <Fields
                  email={email}
                  password={password}
                  setEmail={setEmail}
                  setPassword={setPassword}
                />
                <Button type="submit" className="w-full" disabled={busy}>
                  {busy ? <Loader2 className="size-4 animate-spin" /> : null}
                  إنشاء حساب
                </Button>
                <p className="text-xs text-muted-foreground">
                  أول حساب يتم إنشاؤه يحصل تلقائيًا على صلاحيات المدير.
                </p>
              </form>
            </TabsContent>
          </Tabs>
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
