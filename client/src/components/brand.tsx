import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { LockKeyhole, Sparkle } from "lucide-react";
import { useGetBeautySummary } from "@workspace/api-client-react";
import { useI18n, formatDate } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display text-[1.35rem] font-semibold tracking-[0.08em] text-primary", className)}>
      <svg viewBox="0 0 96 96" className="h-7 w-7" aria-hidden>
        <rect width="96" height="96" rx="28" fill="#4b344b" />
        <path d="M48 16c2.6 17.4 14.6 29.4 32 32-17.4 2.6-29.4 14.6-32 32-2.6-17.4-14.6-29.4-32-32 17.4-2.6 29.4-14.6 32-32z" fill="#eacdd5" />
        <circle cx="71" cy="25" r="4" fill="#c9a26b" />
      </svg>
      LUMÉRA
    </span>
  );
}

export function PageHeader({ eyebrow, title, em, children }: { eyebrow: string; title: string; em?: string; children?: ReactNode }) {
  return (
    <header className="rise mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow flex items-center gap-2">
          <Sparkle className="h-3 w-3" /> {eyebrow}
        </p>
        <h1 className="font-display mt-3 text-4xl leading-[1.05] text-primary md:text-[3.4rem]">
          {title} {em && <em className="display-em">{em}</em>}
        </h1>
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </header>
  );
}

export function SignInPrompt({ title, body, compact }: { title?: string; body?: string; compact?: boolean }) {
  const { tr } = useI18n();
  return (
    <div
      data-testid="prompt-sign-in"
      className={cn(
        "relative overflow-hidden rounded-[1.6rem] border border-[#eacdd5] dark:border-border bg-gradient-to-br from-[#f8f0f3] to-[#fcfaf8] dark:from-card dark:to-card",
        compact ? "p-5" : "p-8 md:p-10",
      )}
    >
      <Sparkle className="twinkle absolute end-6 top-6 h-5 w-5 text-[var(--champagne)]" />
      <LockKeyhole className="h-5 w-5 text-[var(--rose)]" />
      <h3 className="font-display mt-3 text-2xl text-primary">{title ?? tr("This part is kept just for you", "هذا الجزء مخصص لكِ وحدكِ")}</h3>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
        {body ??
          tr(
            "Sign in to save your profile, shelf, routines and looks. You can keep browsing and use the local makeup studio without an account.",
            "سجّلي الدخول لحفظ ملفك ورفّك وروتينك وإطلالاتك. يمكنكِ مواصلة التصفح واستخدام استوديو المكياج المحلي دون حساب.",
          )}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/sign-in" data-testid="link-prompt-sign-in" className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-[var(--orchid)]">
          {tr("Sign in", "تسجيل الدخول")}
        </Link>
        <Link href="/sign-up" data-testid="link-prompt-sign-up" className="inline-flex h-10 items-center rounded-full border border-primary/25 px-5 text-sm font-medium text-primary transition hover:bg-secondary">
          {tr("Create an account", "إنشاء حساب")}
        </Link>
      </div>
    </div>
  );
}

export function UsageMeter({ className }: { className?: string }) {
  const { tr, lang } = useI18n();
  const { isSignedIn } = useUser();
  const { data } = useGetBeautySummary();
  if (!isSignedIn || !data) return null;
  const pct = data.aiLimit ? (data.aiUsed / data.aiLimit) * 100 : 0;
  return (
    <div data-testid="meter-ai-usage" className={cn("rounded-2xl border bg-card px-4 py-3", className)}>
      <div className="flex items-baseline justify-between gap-4 text-xs">
        <span className="font-medium text-primary">{tr("AI actions this month", "إجراءات الذكاء الاصطناعي هذا الشهر")}</span>
        <span className="tabular-nums text-muted-foreground" data-testid="text-ai-remaining">
          {data.aiRemaining} / {data.aiLimit} {tr("left", "متبقية")}
        </span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full origin-left rounded-full bg-gradient-to-r from-[var(--orchid)] to-[var(--rose)] transition-transform duration-700 rtl:origin-right" style={{ transform: `scaleX(${Math.min(1, pct / 100)})` }} />
      </div>
      <p className="mt-1.5 text-[11px] text-muted-foreground">
        {tr("Resets", "تتجدد في")} {formatDate(data.resetAt, lang)} · {tr("Failed AI attempts are refunded.", "المحاولات الفاشلة لا تُحتسب.")}
      </p>
    </div>
  );
}

export function Skel({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-2xl bg-[#f4e7ed] dark:bg-muted", className)} />;
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[1.6rem] border border-dashed border-input bg-card/60 px-6 py-14 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-full bg-secondary text-[var(--rose)]">{icon}</div>
      <h3 className="font-display mt-4 text-2xl text-primary">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorCard({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { tr } = useI18n();
  return (
    <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">
      <p>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} data-testid="button-retry" className="mt-3 font-medium underline underline-offset-4">
          {tr("Try again", "حاولي مرة أخرى")}
        </button>
      )}
    </div>
  );
}
