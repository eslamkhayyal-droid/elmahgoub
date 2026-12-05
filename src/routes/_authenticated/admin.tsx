import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { ShieldWarning } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { fetchIsAdmin } from "@/lib/admin";
import { MfaChallenge } from "@/components/admin/MfaSettings";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminAccessGate,
});

function AdminAccessGate() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: isAdmin, isLoading, isError } = useQuery({
    queryKey: ["admin-access", user.id],
    queryFn: () => fetchIsAdmin(user.id),
    staleTime: 60_000,
  });
  const { data: mfa, isPending: mfaPending } = useQuery({
    queryKey: ["admin-mfa", user.id],
    queryFn: async () => {
      const { data: assurance, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (error) throw new Error("تعذّر التحقق من حماية الحساب");
      const { data: factors } = await supabase.auth.mfa.listFactors();
      return { required: assurance.nextLevel === "aal2" && assurance.currentLevel !== "aal2", factor: factors?.totp[0]?.id };
    },
    staleTime: 0,
  });

  if (isLoading || mfaPending) {
    return <div className="grid min-h-dvh place-items-center bg-background text-muted-foreground">جارٍ التحقق من صلاحية الإدارة…</div>;
  }

  if (isAdmin && mfa?.required && mfa.factor) {
    return <main className="container-page max-w-md space-y-5 py-16"><h1 className="text-xl font-bold">التحقق بخطوتين</h1><MfaChallenge factorId={mfa.factor} onVerified={() => { queryClient.invalidateQueries(); }} /></main>;
  }

  if (isError || !isAdmin) {
    return (
      <main className="grid min-h-dvh place-items-center bg-background p-6" dir="rtl">
        <div className="w-full max-w-md space-y-5 rounded-lg border border-border bg-card p-6 text-center">
          <ShieldWarning className="mx-auto size-10 text-destructive" />
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-foreground">هذا الحساب ليس حساب مدير</h1>
            <p className="text-sm text-muted-foreground">
              سجّل الخروج ثم ادخل بحساب الإدارة حتى تعمل أزرار الإضافة والتعديل والحذف.
            </p>
          </div>
          <Button
            className="w-full"
            onClick={async () => {
              await queryClient.cancelQueries();
              queryClient.clear();
              await supabase.auth.signOut();
              navigate({ to: "/auth", replace: true });
            }}
          >
            تسجيل الخروج والدخول بحساب المدير
          </Button>
        </div>
      </main>
    );
  }

  return <Outlet />;
}