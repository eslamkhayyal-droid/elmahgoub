import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search, Phone, Mail, MapPin, Clock, X, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { useSettings } from "@/hooks/useSite";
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

function Brand() {
  const { data: settings } = useSettings();
  return (
    <Link to="/" className="flex items-center gap-3">
      {settings?.logo_url ? (
        <MediaImage
          src={settings.logo_url}
          alt={settings.company_name}
          className="h-11 w-11 rounded-md object-contain"
          eager
        />
      ) : (
        <span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary text-base font-bold text-primary-foreground">
          م
        </span>
      )}
      <span className="leading-tight">
        <span className="block text-[15px] font-bold text-foreground sm:text-base">
          {settings?.company_name ?? "المحجوب لمنتجات الألبان"}
        </span>
        <span className="block text-[11px] tracking-wide text-muted-foreground">
          {settings?.company_name_en ?? "Al Mahgoub Dairy Products"}
        </span>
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
      <Search className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ابحث عن منتج…"
        className="pe-9 bg-card"
        aria-label="بحث في المنتجات"
      />
    </form>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-20">
        <Brand />

        <nav className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-accent hover:text-primary"
              activeProps={{ className: "text-primary bg-accent/60" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <div className="w-52">
            <SearchBox />
          </div>
          <WhatsAppButton message="مرحبًا، أود الاستفسار عن منتجاتكم." />
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="بحث"
            onClick={() => setShowSearch((s) => !s)}
          >
            {showSearch ? <X className="size-5" /> : <Search className="size-5" />}
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="القائمة">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-xs p-0">
              <div className="border-b border-border p-5">
                <Brand />
              </div>
              <nav className="flex flex-col p-3">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-semibold text-foreground transition-colors hover:bg-accent"
                    activeProps={{ className: "text-primary bg-accent" }}
                    activeOptions={{ exact: item.to === "/" }}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="p-4">
                <WhatsAppButton
                  className="w-full"
                  message="مرحبًا، أود الاستفسار عن منتجاتكم."
                />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {showSearch && (
        <div className="container-page pb-3 lg:hidden">
          <SearchBox onDone={() => setShowSearch(false)} />
        </div>
      )}
    </header>
  );
}

function Footer() {
  const { data: s } = useSettings();
  const social = (s?.social_links ?? {}) as Record<string, string>;
  const socialEntries = Object.entries(social).filter(([, v]) => !!v);

  return (
    <footer className="mt-16 border-t border-border bg-cream">
      <div className="container-page grid gap-10 py-12 md:grid-cols-4">
        <div className="space-y-3 md:col-span-1">
          <Brand />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {s?.about_content ?? ""}
          </p>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">روابط سريعة</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className="transition-colors hover:text-primary">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">بيانات التواصل</h3>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {s?.phone && (
              <li className="flex items-center gap-2">
                <Phone className="size-4 text-primary" />
                <a href={`tel:${s.phone}`} dir="ltr">
                  {s.phone}
                </a>
              </li>
            )}
            {s?.email && (
              <li className="flex items-center gap-2">
                <Mail className="size-4 text-primary" />
                <a href={`mailto:${s.email}`}>{s.email}</a>
              </li>
            )}
            {s?.address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 text-primary" />
                <span>{s.address}</span>
              </li>
            )}
            {s?.working_hours && (
              <li className="flex items-center gap-2">
                <Clock className="size-4 text-primary" />
                <span>{s.working_hours}</span>
              </li>
            )}
            {!s?.phone && !s?.email && !s?.address && (
              <li className="text-xs">
                بيانات التواصل تُضاف من لوحة التحكم.
              </li>
            )}
          </ul>
          {socialEntries.length > 0 && (
            <div className="flex gap-3 pt-1 text-sm">
              {socialEntries.map(([k, v]) => (
                <a
                  key={k}
                  href={v}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary hover:underline"
                >
                  {k}
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-bold text-foreground">تطبيق Android</h3>
          <p className="text-sm text-muted-foreground">
            حمّل تطبيق المحجوب للألبان وتابع أحدث العروض والمنتجات.
          </p>
          <Button asChild size="sm" variant="outline" className="gap-2">
            <Link to="/app">
              <Download className="size-4" />
              حمّل التطبيق
            </Link>
          </Button>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-4 text-xs text-muted-foreground sm:flex-row">
          <span>{s?.footer_text ?? "المحجوب لمنتجات الألبان — جميع الحقوق محفوظة"}</span>
          <Link to="/auth" className="hover:text-primary">
            لوحة التحكم
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppFab />
    </div>
  );
}
