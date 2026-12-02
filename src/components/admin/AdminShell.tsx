import type { ReactNode } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowSquareOut,
  Bell,
  ChatText,
  Gear,
  GridFour,
  Package,
  SignOut,
  SquaresFour,
} from "@phosphor-icons/react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { MediaImage } from "@/components/site/MediaImage";
import { useSettings } from "@/hooks/useSite";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/admin", label: "نظرة عامة", short: "الرئيسية", icon: SquaresFour, exact: true },
  { to: "/admin/products", label: "المنتجات", short: "المنتجات", icon: Package, exact: false },
  { to: "/admin/categories", label: "الأقسام", short: "الأقسام", icon: GridFour, exact: false },
  { to: "/admin/inquiries", label: "الاستفسارات", short: "الرسائل", icon: ChatText, exact: false },
  { to: "/admin/notifications", label: "الإشعارات", short: "إشعارات", icon: Bell, exact: false },
  { to: "/admin/settings", label: "الإعدادات", short: "إعدادات", icon: Gear, exact: false },
] as const;

export function AdminShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: settings } = useSettings();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="admin-ui min-h-dvh bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-card pt-[env(safe-area-inset-top)]">
        <div className="container-page grid h-14 grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {settings?.logo_url ? (
              <MediaImage
                src={settings.logo_url}
                alt=""
                className="size-9 shrink-0 rounded-md object-contain"
              />
            ) : (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
                م
              </span>
            )}
            <span className="truncate text-sm font-bold text-foreground">لوحة التحكم</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/">
                <ArrowSquareOut />
                <span className="max-[359px]:sr-only">الموقع</span>
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={signOut}>
              <SignOut />
              <span className="max-[359px]:sr-only">خروج</span>
            </Button>
          </div>
        </div>
      </header>

      <div
        className={cn(
          "container-page grid gap-6 pt-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:py-6",
          actions ? "pb-40 sm:pb-28" : "pb-28",
        )}
      >
        <aside className="hidden self-start rounded-xl bg-card p-2 lg:sticky lg:top-20 lg:block">
          <nav aria-label="أقسام لوحة التحكم" className="flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.exact }}
                activeProps={{ className: "bg-secondary text-primary" }}
                className="flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors duration-300 ease-brand hover:bg-secondary hover:text-foreground"
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 space-y-5">
          <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-foreground sm:text-2xl">{title}</h1>
              {description ? (
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
              ) : null}
            </div>
            {actions ? (
              <div className="fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-30 flex gap-2 border-t border-border bg-card px-4 py-2 *:flex-1 sm:static sm:z-auto sm:border-0 sm:bg-transparent sm:p-0 sm:*:flex-none">
                {actions}
              </div>
            ) : null}
          </div>
          {children}
        </main>
      </div>

      <nav
        aria-label="التنقل في لوحة التحكم"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="mx-auto grid h-15 max-w-xl grid-cols-6">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              activeProps={{ className: "text-primary" }}
              className="flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-muted-foreground transition-colors duration-300 ease-brand"
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      "flex h-7 w-11 items-center justify-center rounded-full transition-colors duration-300 ease-brand",
                      isActive && "bg-accent",
                    )}
                  >
                    <item.icon weight={isActive ? "fill" : "regular"} className="size-5" />
                  </span>
                  <span className="max-w-full truncate">{item.short}</span>
                </>
              )}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
