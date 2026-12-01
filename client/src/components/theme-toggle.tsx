import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun, Monitor } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function useMounted() {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { tr } = useI18n();
  const mounted = useMounted();
  const isDark = mounted && resolvedTheme === "dark";
  const label = isDark ? tr("Switch to light mode", "التبديل إلى الوضع الفاتح") : tr("Switch to dark mode", "التبديل إلى الوضع الداكن");
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={label}
      title={label}
      data-testid="button-toggle-theme"
      className={cn("grid h-9 w-9 place-items-center rounded-full border border-primary/15 text-primary transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
    >
      {isDark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
    </button>
  );
}

export function ThemeChooser() {
  const { theme, setTheme } = useTheme();
  const { tr } = useI18n();
  const mounted = useMounted();
  const current = mounted ? theme ?? "system" : "system";
  const opts = [
    { v: "light", label: tr("Light", "فاتح"), Icon: Sun },
    { v: "dark", label: tr("Dark", "داكن"), Icon: Moon },
    { v: "system", label: tr("System", "حسب الجهاز"), Icon: Monitor },
  ] as const;
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
    const back = e.key === "ArrowLeft" || e.key === "ArrowUp";
    if (!fwd && !back) return;
    e.preventDefault();
    const rtl = document.documentElement.dir === "rtl" && (e.key === "ArrowRight" || e.key === "ArrowLeft");
    const step = (fwd ? 1 : -1) * (rtl ? -1 : 1);
    const n = (i + step + opts.length) % opts.length;
    setTheme(opts[n].v);
    (e.currentTarget.parentElement?.children[n] as HTMLElement | undefined)?.focus();
  };
  return (
    <div role="radiogroup" aria-label={tr("Appearance", "المظهر")} className="mt-4 inline-flex flex-wrap rounded-full border p-1">
      {opts.map((o, i) => {
        const sel = current === o.v;
        return (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={sel}
            tabIndex={sel ? 0 : -1}
            onClick={() => setTheme(o.v)}
            onKeyDown={(e) => onKey(e, i)}
            data-testid={`button-theme-${o.v}`}
            className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", sel ? "bg-primary text-primary-foreground" : "text-primary hover:bg-secondary")}
          >
            <o.Icon className="h-4 w-4" aria-hidden />
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
