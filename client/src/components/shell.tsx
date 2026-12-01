import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import { Menu, LogOut, Settings as SettingsIcon, X, Languages } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/brand";
import { NotificationBell } from "@/components/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export function useNav() {
  const { tr } = useI18n();
  return [
    { href: "/dashboard", label: tr("Overview", "نظرة عامة") },
    { href: "/skin", label: tr("Skin", "البشرة") },
    { href: "/products", label: tr("My shelf", "رفّي") },
    { href: "/routine", label: tr("Routine", "الروتين") },
    { href: "/studio", label: tr("Studio", "الاستوديو") },
    { href: "/plans", label: tr("Plans", "الخطط") },
  ];
}

export function LangToggle({ className }: { className?: string }) {
  const { lang, setLang, tr } = useI18n();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "en" ? "ar" : "en")}
      data-testid="button-toggle-language"
      aria-label={tr("Switch to Arabic", "التبديل إلى الإنجليزية")}
      className={cn("inline-flex h-9 items-center gap-1.5 rounded-full border border-primary/15 px-3 text-xs font-semibold text-primary transition hover:bg-secondary", className)}
    >
      <Languages className="h-3.5 w-3.5" />
      {lang === "en" ? "العربية" : "English"}
    </button>
  );
}

function UserMenu() {
  const { user } = useUser();
  const { signOut } = useClerk();
  const { tr } = useI18n();
  const [, setLocation] = useLocation();
  if (!user) return null;
  const name = user.firstName || user.primaryEmailAddress?.emailAddress || "";
  const initials = (user.firstName?.[0] ?? name[0] ?? "L").toUpperCase() + (user.lastName?.[0] ?? "").toUpperCase();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" data-testid="button-user-menu" className="grid h-9 w-9 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[var(--orchid)] to-[var(--rose)] text-xs font-semibold text-white ring-2 ring-[#eacdd5] dark:ring-border">
          {user.imageUrl && user.hasImage ? <img src={user.imageUrl} alt="" className="h-full w-full object-cover" /> : initials}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-2xl">
        <DropdownMenuLabel className="truncate font-normal text-muted-foreground" data-testid="text-user-email">
          {user.primaryEmailAddress?.emailAddress}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => setLocation("/settings")} data-testid="menu-settings">
          <SettingsIcon className="h-4 w-4" /> {tr("Settings & privacy", "الإعدادات والخصوصية")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => void signOut({ redirectUrl: basePath || "/" })} data-testid="menu-sign-out">
          <LogOut className="h-4 w-4" /> {tr("Sign out", "تسجيل الخروج")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const nav = useNav();
  const [location] = useLocation();
  const { isSignedIn, user } = useUser();
  const { tr } = useI18n();
  const [open, setOpen] = useState(false);
  const isAuthPage = location.startsWith("/sign-in") || location.startsWith("/sign-up");

  return (
    <div className="min-h-[100dvh] bg-background">
      <header className={cn("sticky top-0 z-40", location === "/" ? "landing-nav" : "glass border-b border-border/80")}>
        <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-6 px-5 md:px-8">
          <Link href="/" data-testid="link-home" aria-label="LUMÉRA">
            <Logo />
          </Link>
          {!isAuthPage && (
            <nav className="hidden flex-1 items-center gap-1 lg:flex" aria-label={tr("Main", "الرئيسية")}>
              {nav.map((n) => {
                const active = location === n.href;
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    data-testid={`link-nav-${n.href.slice(1)}`}
                    className={cn("relative rounded-full px-3.5 py-2 text-sm transition", active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-primary")}
                  >
                    {n.label}
                  </Link>
                );
              })}
            </nav>
          )}
          <div className="ms-auto flex items-center gap-2">
            {isSignedIn && user && <NotificationBell key={user.id} userId={user.id} />}
            <ThemeToggle />
            <LangToggle />
            {isSignedIn ? (
              <UserMenu />
            ) : (
              !isAuthPage && (
                <>
                  <Link href="/sign-in" data-testid="link-sign-in" className="hidden px-2 text-sm font-medium text-primary sm:inline">
                    {tr("Log in", "دخول")}
                  </Link>
                  <Link href="/sign-up" data-testid="link-sign-up" className="hidden h-9 items-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:bg-[var(--orchid)] sm:inline-flex">
                    {tr("Get started", "ابدئي الآن")}
                  </Link>
                </>
              )
            )}
            {!isAuthPage && (
              <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-primary/15 text-primary lg:hidden" onClick={() => setOpen((o) => !o)} aria-expanded={open} data-testid="button-mobile-menu">
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                <span className="sr-only">{tr("Menu", "القائمة")}</span>
              </button>
            )}
          </div>
        </div>
        {open && (
          <nav className="rise border-t border-border px-5 pb-5 pt-3 lg:hidden">
            {[...nav, { href: "/settings", label: tr("Settings", "الإعدادات") }].map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className={cn("block rounded-xl px-3 py-3 font-display text-xl", location === n.href ? "bg-secondary text-primary" : "text-primary/80")}>
                {n.label}
              </Link>
            ))}
            {!isSignedIn && (
              <div className="mt-3 flex gap-2">
                <Link href="/sign-in" onClick={() => setOpen(false)} className="flex-1 rounded-full border border-primary/20 py-2.5 text-center text-sm text-primary">{tr("Log in", "دخول")}</Link>
                <Link href="/sign-up" onClick={() => setOpen(false)} className="flex-1 rounded-full bg-primary py-2.5 text-center text-sm text-primary-foreground">{tr("Get started", "ابدئي الآن")}</Link>
              </div>
            )}
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="mt-24 border-t border-border bg-[#f8f0f3]/60 dark:bg-card">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <Logo />
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
              {tr(
                "Cosmetic guidance only, never a medical diagnosis. Photos are not stored. Makeup studio runs on your device.",
                "إرشادات تجميلية فقط، وليست تشخيصًا طبيًا. لا تُحفظ الصور. يعمل استوديو المكياج على جهازك.",
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <Link href="/studio" className="hover:text-primary">{tr("Makeup studio", "استوديو المكياج")}</Link>
            <Link href="/plans" className="hover:text-primary">{tr("Plans", "الخطط")}</Link>
            <Link href="/settings" className="hover:text-primary">{tr("Privacy & data", "الخصوصية والبيانات")}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto max-w-[1280px] px-5 pt-10 md:px-8 md:pt-14", className)}>{children}</div>;
}
