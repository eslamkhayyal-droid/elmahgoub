import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Clock,
  DownloadSimple,
  Envelope,
  List,
  MagnifyingGlass,
  MapPin,
  Phone,
  X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/hooks/useSite";
import { cn } from "@/lib/utils";
import { MediaImage } from "./MediaImage";
import { WhatsAppButton, WhatsAppFab } from "./WhatsApp";

const NAV = [
  { to: "/", label: "الرئيسية" },
  { to: "/products", label: "المنتجات" },
  { to: "/categories", label: "الأقسام" },
  { to: "/best-sellers", label: "الأكثر مبيعًا" },
  { to: "/about", label: "من نحن" },
  { to: "/contact", label: "تواصل معنا" },
] as const;

const LEGAL = [
  { to: "/privacy", label: "سياسة الخصوصية" },
  { to: "/terms", label: "شروط الاستخدام" },
] as const;

function Brand({ compact }: { compact?: boolean }) {
  const { data: settings } = useSettings();
  return (
    <Link to="/" className="flex min-w-0 items-center gap-3">
      {settings?.logo_url ? (
        <MediaImage
          src={settings.logo_url}
          alt={settings.company_name}
          className="size-10 shrink-0 rounded-lg object-contain"
          eager
        />
      ) : (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
          م
        </span>
      )}
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-sm font-bold text-foreground sm:text-base">
          {settings?.company_name ?? "المحجوب لمنتجات الألبان"}
        </span>
        {!compact && (
          <span className="block truncate text-xs tracking-wide text-muted-foreground">
            {settings?.company_name_en ?? "Al Mahgoub Dairy Products"}
          </span>
        )}
      </span>
    </Link>
  );
}

function SearchBox({ onDone }: { onDone?: () => void }) {
  const [q, setQ] = useState("");
  return (
    <form
      className="relative w-full"
      onSubmit={(e) => {
        e.preventDefault();
        onDone?.();
        window.location.href = `/products?q=${encodeURIComponent(q.trim())}`;
      }}
    >
      <MagnifyingGlass className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ابحث عن منتج…"
        className="border-transparent bg-secondary pe-9 shadow-none"
        aria-label="بحث في المنتجات"
      />
    </form>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  return (
    <header className="sticky top-2 z-40 px-2 sm:top-3 sm:px-4">
      {/* Floating bar: sits off the top edge on a translucent blurred surface. */}
      <div className="mx-auto max-w-7xl rounded-2xl border border-border/70 bg-card/80 backdrop-blur-md">
        <div className="flex h-16 items-center justify-between gap-4 px-3 sm:px-4">
          <Brand />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="القائمة الرئيسية">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors duration-300 ease-brand hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-secondary text-primary" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <div className="w-48">
              <SearchBox />
            </div>
            <WhatsAppButton size="sm" message="مرحبًا، أود الاستفسار عن منتجاتكم." />
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <Button
              variant="ghost"
              size="icon"
              aria-label={showSearch ? "إغلاق البحث" : "بحث"}
              aria-expanded={showSearch}
              onClick={() => setShowSearch((s) => !s)}
              className="relative"
            >
              <MagnifyingGlass
                className={cn(
                  "absolute size-5 transition-all duration-300 ease-brand",
                  showSearch ? "scale-50 opacity-0" : "scale-100 opacity-100",
                )}
              />
              <X
                className={cn(
                  "absolute size-5 transition-all duration-300 ease-brand",
                  showSearch ? "scale-100 opacity-100" : "scale-50 opacity-0",
                )}
              />
            </Button>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="القائمة">
                  <List className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex h-dvh w-full max-w-none flex-col p-0 sm:max-w-none">
                <SheetTitle className="sr-only">القائمة</SheetTitle>
                <div className="pe-6 ps-14 pt-4">
                  <Brand />
                </div>
                <nav className="flex flex-1 flex-col justify-center gap-1 px-6" aria-label="القائمة">
                  {NAV.map((item, i) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      style={{ animationDelay: `${i * 60}ms` }}
                      className="menu-link-in rounded-lg py-3 text-2xl font-semibold text-foreground transition-colors duration-300 hover:text-primary"
                      activeProps={{ className: "text-primary" }}
                      activeOptions={{ exact: item.to === "/" }}
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="p-6">
                  <WhatsAppButton
                    size="lg"
                    className="w-full"
                    message="مرحبًا، أود الاستفسار عن منتجاتكم."
                  />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        {showSearch && (
          <div className="px-3 pb-3 lg:hidden">
            <SearchBox onDone={() => setShowSearch(false)} />
          </div>
        )}
      </div>
    </header>
  );
}

function Footer() {
  const { data: s } = useSettings();
  const social = (s?.social_links ?? {}) as Record<string, string>;
  const socialEntries = Object.entries(social).filter(([, v]) => !!v);
  const hasContact = !!(s?.phone || s?.email || s?.address || s?.working_hours);

  return (
    <footer className="mt-24 border-t border-border">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Brand />
          {s?.about_content ? (
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {s.about_content}
            </p>
          ) : null}
          <Button asChild size="sm" variant="outline" className="gap-2">
            <Link to="/app">
              <DownloadSimple className="size-4" />
              تطبيق أندرويد
            </Link>
          </Button>
        </div>

        {hasContact && (
          <ul className="space-y-3 text-sm text-muted-foreground">
            {s?.phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-foreground" />
                <a href={`tel:${s.phone}`} dir="ltr" className="hover:text-primary">
                  {s.phone}
                </a>
              </li>
            )}
            {s?.email && (
              <li className="flex items-center gap-2">
                <Envelope className="size-4 shrink-0 text-foreground" />
                <a href={`mailto:${s.email}`} className="hover:text-primary">
                  {s.email}
                </a>
              </li>
            )}
            {s?.address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-foreground" />
                <span>{s.address}</span>
              </li>
            )}
            {s?.working_hours && (
              <li className="flex items-center gap-2">
                <Clock className="size-4 shrink-0 text-foreground" />
                <span>{s.working_hours}</span>
              </li>
            )}
            {socialEntries.length > 0 && (
              <li className="flex flex-wrap gap-4 pt-2">
                {socialEntries.map(([k, v]) => (
                  <a
                    key={k}
                    href={v}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-foreground hover:text-primary"
                  >
                    {k}
                  </a>
                ))}
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-4 pb-24 pt-6 text-sm text-muted-foreground lg:flex-row lg:items-center lg:justify-between lg:pb-6 lg:ps-24">
          <nav className="flex flex-wrap gap-x-6 gap-y-2" aria-label="روابط الموقع">
            {[...NAV, ...LEGAL].map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="transition-colors duration-300 hover:text-primary"
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <span className="text-xs">
            {s?.footer_text ?? "المحجوب لمنتجات الألبان. جميع الحقوق محفوظة"}
          </span>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        تخطَّ إلى المحتوى
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}
