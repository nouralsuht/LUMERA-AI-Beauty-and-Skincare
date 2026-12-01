import { useEffect, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { ArrowUpRight, Check, Sparkle } from "lucide-react";
import { customFetch, useGetBeautySummary } from "@workspace/api-client-react";
import { Container } from "@/components/shell";
import { PageHeader, UsageMeter } from "@/components/brand";
import { useI18n } from "@/lib/i18n";

const actionClass = "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:opacity-60";

function PlanCard({ code, name, limit, description, current, features, children }: {
  code: string;
  name: string;
  limit: number;
  description: string;
  current: boolean;
  features: string[];
  children?: ReactNode;
}) {
  const { tr } = useI18n();
  const premium = code === "premium";

  return (
    <article data-testid={`card-plan-${code}`} className={`flex min-w-0 flex-col overflow-hidden rounded-[1.75rem] border bg-card ${premium ? "border-[var(--orchid)] shadow-lg shadow-primary/10" : ""}`}>
      <div className={`p-6 sm:p-8 ${premium ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-primary"}`}>
        <div className="flex min-h-7 items-center justify-between gap-3">
          <h2 dir="auto" className="min-w-0 break-words font-display text-3xl">{name}</h2>
          {premium && <Sparkle aria-hidden="true" className="size-5 shrink-0 text-[var(--champagne)]" />}
        </div>
        <p className="mt-2 text-sm opacity-85">{description}</p>
        <p className="mt-6 flex flex-wrap items-baseline gap-x-2">
          <span className="font-display text-5xl tabular-nums">{limit}</span>
          <span className="text-sm opacity-85">{tr("AI actions / month", "عملية ذكاء اصطناعي شهريًا")}</span>
        </p>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <ul className="space-y-3 text-sm leading-relaxed">
          {features.map((feature) => (
            <li key={feature} className="flex gap-3">
              <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--rose)]" />
              {feature}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-6">
          {current ? (
            <div className={`${actionClass} bg-secondary text-primary`}><Check aria-hidden="true" className="size-4" />{tr("Your current plan", "خطتك الحالية")}</div>
          ) : children}
        </div>
      </div>
    </article>
  );
}

export default function Plans() {
  const { tr } = useI18n();
  const { isSignedIn } = useUser();
  const { data, refetch } = useGetBeautySummary();
  const [busy, setBusy] = useState(false);
  const [paymentError, setPaymentError] = useState(false);
  const checkoutResult = new URLSearchParams(window.location.search).get("checkout");
  const shouldConfirm = !!isSignedIn && data?.billingAvailable && data.plan !== "premium" && checkoutResult === "success";
  useEffect(() => {
    if (!shouldConfirm) return;
    const controller = new AbortController();
    void customFetch<{ active: boolean }>("/api/billing/stripe/confirm", { method: "POST", signal: controller.signal })
      .then(({ active }) => { if (active && !controller.signal.aborted) void refetch(); })
      .catch(() => {});
    return () => controller.abort();
  }, [shouldConfirm, refetch]);
  const subscribe = async () => {
    setBusy(true);
    setPaymentError(false);
    try {
      const result = await customFetch<{ url: string }>("/api/billing/stripe/checkout", { method: "POST" });
      window.location.assign(result.url);
    } catch {
      setPaymentError(true);
      setBusy(false);
    }
  };

  const sharedFeatures = [
    tr("Skin photo reading, label reading and AI routines", "تحليل صور البشرة وقراءة الملصقات وروتين العناية بالذكاء الاصطناعي"),
    tr("Skin profile, product shelf and saved looks", "ملف البشرة ورف المنتجات والإطلالات المحفوظة"),
    tr("In-app reminders and calendar export", "تذكيرات داخل التطبيق وإمكانية إضافتها للتقويم"),
  ];
  const primaryAction = `${actionClass} bg-primary text-primary-foreground hover:bg-primary/90`;
  const current = (code: string) => !!isSignedIn && data?.plan === code;

  return (
    <Container>
      <PageHeader eyebrow={tr("LUMÉRA membership", "عضوية LUMÉRA")} title={tr("Find your", "اختاري")} em={tr("plan.", "خطتك.")} />
      {isSignedIn && <UsageMeter className="mb-6 max-w-md" />}
      {checkoutResult === "success" && (
        <p role="status" className="mb-6 rounded-xl border bg-secondary px-4 py-3 text-sm text-primary">
          {current("premium") ? tr("Premium is active.", "اشتراك بريميوم مفعّل.") : tr("Waiting for Stripe confirmation. Refresh to check your plan.", "بانتظار تأكيد Stripe. حدّثي الصفحة للتحقق من خطتك.")}
        </p>
      )}
      <div className="grid items-stretch gap-5 md:grid-cols-2">
        <PlanCard code="free" name={tr("Free", "مجاني")} limit={data?.freeAiLimit ?? 5}
          description={tr("For your everyday beauty routine.", "لروتين العناية اليومي.")} current={current("free")}
          features={[...sharedFeatures, tr("Private makeup studio on your device", "استوديو مكياج خاص على جهازك")]}>
          {!isSignedIn && <Link href="/sign-up" className={`${actionClass} border text-primary hover:bg-secondary`}>{tr("Get started free", "ابدئي مجانًا")}<ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" /></Link>}
        </PlanCard>
        <PlanCard code="premium" name={tr("Premium", "بريميوم")} limit={data?.premiumAiLimit ?? 25}
          description={tr("More AI actions for your beauty routine.", "عمليات ذكاء اصطناعي أكثر لروتين جمالك.")} current={current("premium")}
          features={[...sharedFeatures, tr("Private makeup studio on your device", "استوديو مكياج خاص على جهازك")]}>
          {data?.billingAvailable ? (
            <>
              {isSignedIn ? (
                <button type="button" onClick={() => void subscribe()} disabled={busy} className={primaryAction}>
                  {busy ? tr("Opening checkout…", "جاري فتح صفحة الدفع…") : tr("Subscribe to Premium", "اشتركي في بريميوم")}
                  <ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
                </button>
              ) : <Link href="/sign-in" className={primaryAction}>{tr("Sign in to subscribe", "سجّلي الدخول للاشتراك")}</Link>}
              <p className="mt-2 text-center text-xs text-muted-foreground">{tr("Stripe test mode", "الدفع التجريبي عبر Stripe")}</p>
            </>
          ) : data && <p className="text-sm text-muted-foreground">{tr("Activated by an administrator", "التفعيل عن طريق الأدمن")}</p>}
          {paymentError && <p role="alert" className="mt-3 text-sm text-destructive">{tr("Could not open Stripe Checkout.", "تعذّر فتح صفحة الدفع.")}</p>}
        </PlanCard>
        {data?.customPlans?.map((plan) => (
          <PlanCard key={plan.code} code={plan.code} name={plan.name} limit={plan.monthlyLimit}
            description={tr("LUMÉRA membership", "عضوية LUMÉRA")} current={current(plan.code)} features={sharedFeatures}>
            <p className="text-sm text-muted-foreground">{tr("Activated by an administrator", "التفعيل عن طريق الأدمن")}</p>
          </PlanCard>
        ))}
      </div>
    </Container>
  );
}
