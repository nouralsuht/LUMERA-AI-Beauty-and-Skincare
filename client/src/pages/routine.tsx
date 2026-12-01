import { useEffect, useState } from "react";
import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { Sun, Moon, Sparkles, Bell, Package, RefreshCw } from "lucide-react";
import { useGetBeautyRoutine, getGetBeautyRoutineQueryKey, useGetBeautySummary, useGenerateBeautyRoutine, type RoutineStep } from "@workspace/api-client-react";
import { Container } from "@/components/shell";
import { PageHeader, SignInPrompt, Skel, UsageMeter, EmptyState, ErrorCard } from "@/components/brand";
import { CatalogRecommendations } from "@/components/catalog-recommendations";
import { AiConsent } from "@/components/photo-input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useI18n, formatDate } from "@/lib/i18n";
import { apiErrorMessage, invalidateBeauty } from "@/lib/api-helpers";

function Steps({ id, steps }: { id: "morning" | "evening"; steps: RoutineStep[] }) {
  const { tr } = useI18n();
  return (
    <section id={id} className="scroll-mt-24 border-y">
      <ol className="divide-y divide-border">
        {[...steps].sort((a, b) => a.order - b.order).map((step) => (
          <li key={step.order} className="flex items-start gap-4 py-5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#b1956355] bg-secondary text-xs font-semibold text-primary">{step.order}</span>
            <div className="min-w-0">
              <h3 className="font-medium text-primary">{step.title}</h3>
              {step.product !== step.title && <p className="mt-1 text-sm text-muted-foreground" dir="auto">{step.product}</p>}
              <p className="mt-2 text-sm leading-relaxed text-foreground">{step.instructions}</p>
              <p className="mt-2 text-xs text-muted-foreground">
                {[step.frequency, step.fromShelf ? tr("From your shelf", "من رفّك") : ""].filter(Boolean).join(" · ")}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function Routine() {
  const { tr, lang } = useI18n();
  const { isSignedIn } = useUser();
  const qc = useQueryClient();
  const { toast } = useToast();
  const summary = useGetBeautySummary();
  const routine = useGetBeautyRoutine({ query: { enabled: !!isSignedIn, queryKey: getGetBeautyRoutineQueryKey() } });
  const gen = useGenerateBeautyRoutine();
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState("");

  const hasProfile = !!summary.data?.profile;
  const r = routine.data;
  const [period, setPeriod] = useState<"morning" | "evening">(() => window.location.hash === "#evening" ? "evening" : "morning");

  useEffect(() => {
    if (!r) return;
    const period = window.location.hash.slice(1);
    if (period === "morning" || period === "evening") {
      document.getElementById(period)?.scrollIntoView();
    }
  }, [r]);

  const generate = () => {
    setErr("");
    gen.mutate(
      { data: { language: lang, consent: true } },
      {
        onSuccess: (data) => {
          qc.setQueryData(getGetBeautyRoutineQueryKey(), data);
          invalidateBeauty(qc, ["summary", "recommendations"]);
          setConsent(false);
          toast({ title: tr("Your routine is ready", "روتينك جاهز") });
        },
        onError: (e) => {
          setErr(apiErrorMessage(e, tr));
          invalidateBeauty(qc, ["summary"]);
        },
      },
    );
  };

  const analysis = summary.data?.latestAnalysis;
  const sources = (
    <details className="rounded-2xl border bg-card px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium text-primary">{tr("How your routine is personalized", "كيف بنخصّص روتينك؟")}</summary>
      <ul className="mt-3 space-y-2 text-muted-foreground">
        <li><strong className="text-primary">{tr("Skin questionnaire", "أسئلة البشرة")}</strong> · {tr("Your answers guide the routine.", "إجاباتك بتوجّه الروتين.")}</li>
        <li><strong className="text-primary">{tr("Skin analysis", "تحليل البشرة")}</strong> · {analysis ? formatDate(analysis.createdAt, lang) : tr("No saved analysis yet.", "ما في تحليل محفوظ لسه.")}</li>
        <li><strong className="text-primary">{tr("My shelf", "رفّي")}</strong> · {tr("Confirmed products are considered when available.", "بنراعي المنتجات المؤكّدة لما تكون متوفّرة.")}</li>
      </ul>
    </details>
  );

  const generator = (
    <div className="rounded-[1.6rem] border bg-card p-6">
      <p className="eyebrow">{r ? tr("Refresh routine", "تحديث الروتين") : tr("Create routine", "إنشاء روتين")}</p>
      <p className="mt-2 text-sm text-muted-foreground">
        {tr(`Built from your profile, ${summary.data?.productsCount ?? 0} shelf products and your latest reading, if any.`, `يُبنى من ملفك و${summary.data?.productsCount ?? 0} من منتجات رفّك وآخر قراءة إن وُجدت.`)}
      </p>
      <div className="mt-4 space-y-4">
        <AiConsent checked={consent} onChange={setConsent} withPhoto={false} testId="routine" />
        {err && <ErrorCard message={err} />}
        <Button className="h-11 w-full rounded-full" disabled={!consent || gen.isPending || (summary.data?.aiRemaining ?? 1) <= 0} onClick={generate} data-testid="button-generate-routine">
          {r ? <RefreshCw /> : <Sparkles />} {gen.isPending ? tr("Composing your routine…", "جارٍ تكوين روتينك…") : r ? tr("Regenerate", "إعادة الإنشاء") : tr("Generate my routine", "أنشئي روتيني")}
        </Button>
        <UsageMeter />
      </div>
    </div>
  );

  return (
    <Container className="routine-luxe">
      <PageHeader eyebrow="" title={tr("Your routine", "روتينك")} />

      {!isSignedIn && <SignInPrompt />}
      {isSignedIn && (summary.isLoading || routine.isLoading) && <div className="grid gap-6 lg:grid-cols-2"><Skel className="h-96" /><Skel className="h-96" /></div>}
      {isSignedIn && routine.error && <ErrorCard message={apiErrorMessage(routine.error, tr)} onRetry={() => void routine.refetch()} />}

      {isSignedIn && summary.data && !routine.isLoading && !hasProfile && (
        <EmptyState icon={<Sparkles className="h-5 w-5" />} title={tr("Start with your skin profile", "ابدئي بملف بشرتك")} body={tr("Five short questions are needed before a routine can be made for you.", "نحتاج خمسة أسئلة قصيرة قبل إنشاء روتين لكِ.")}
          action={<Link href="/skin" className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground">{tr("Answer five questions", "أجيبي عن خمسة أسئلة")}</Link>} />
      )}

      {isSignedIn && hasProfile && !routine.isLoading && (
        <div className="mx-auto grid max-w-4xl gap-6">
          <div className="min-w-0 space-y-5">
            {gen.isPending && <Skel className="h-80" />}
            {!r && !gen.isPending && (
              <EmptyState icon={<Sun className="h-5 w-5" />} title={tr("No routine yet", "لا يوجد روتين بعد")} body={tr("Add a few products first for a routine that uses what you own, or generate now with category suggestions.", "أضيفي بعض المنتجات أولًا ليستخدم الروتين ما تملكين، أو أنشئيه الآن مع فئات مقترحة.")}
                action={<Link href="/products" className="inline-flex items-center gap-2 text-sm text-primary underline underline-offset-4"><Package className="h-4 w-4" />{tr("Go to my shelf", "اذهبي إلى رفّي")}</Link>} />
            )}
            {r && !gen.isPending && (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border bg-card p-5 sm:p-7">
                  <div>
                    <h2 className="font-display text-2xl leading-tight text-primary sm:text-3xl" data-testid="text-routine-title">{r.title}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">{tr("Saved to your account", "محفوظ في حسابك")} · {formatDate(r.createdAt, lang)}</p>
                  </div>
                  <Link href="/settings#reminders" className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm font-medium text-primary hover:bg-secondary"><Bell className="h-4 w-4" />{tr("Reminders", "التذكيرات")}</Link>
                </div>
                <div role="group" aria-label={tr("Routine time", "وقت الروتين")} className="grid w-full grid-cols-2 border-b">
                  {(["morning", "evening"] as const).map((value) => {
                    const Icon = value === "morning" ? Sun : Moon;
                    return <Button key={value} type="button" variant="ghost" aria-pressed={period === value} onClick={() => {
                      setPeriod(value);
                      window.history.replaceState(window.history.state, "", "#" + value);
                    }} className={`min-h-12 rounded-none border-b-2 ${period === value ? "border-[#ad8956] font-semibold text-primary" : "border-transparent text-muted-foreground"}`}><Icon aria-hidden="true" />{value === "morning" ? tr("Morning", "الصباح") : tr("Evening", "المساء")}</Button>;
                  })}
                </div>
                <Steps id={period} steps={r[period]} />
                <CatalogRecommendations routineId={r.id} period={period} />
                {r.warnings.length > 0 && (
                  <details className="rounded-2xl border bg-card px-4 py-3 text-sm text-muted-foreground">
                    <summary className="cursor-pointer font-medium text-primary">{tr("Routine notes", "ملاحظات الروتين")}</summary>
                    <ul className="mt-2 list-disc space-y-1 ps-5">{r.warnings.map((warning, i) => <li key={i}>{warning}</li>)}</ul>
                  </details>
                )}
                {sources}
              </>
            )}
          </div>
          {r ? (
            <details className="rounded-2xl border bg-card px-4 py-3">
              <summary className="cursor-pointer text-sm font-medium text-primary">{tr("Refresh routine", "تحديث الروتين")}</summary>
              <div className="mt-3">{generator}</div>
            </details>
          ) : generator}
        </div>
      )}
    </Container>
  );
}
