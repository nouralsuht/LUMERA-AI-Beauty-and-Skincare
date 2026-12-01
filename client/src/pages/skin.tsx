import { ExperienceReview } from "@/components/experience-review";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, Trash2, ScanLine, AlertTriangle, RotateCcw } from "lucide-react";
import {
  customFetch,
  useGetBeautySummary,
  useListSkinAnalyses,
  getListSkinAnalysesQueryKey,
  useSaveBeautyProfile,
  useAnalyzeSkin,
  useDeleteSkinAnalysis,
  type BeautyProfile,
  type SkinAnalysis,
  type BeautyProfileSafety,
} from "@workspace/api-client-react";
import { Container } from "@/components/shell";
import { PageHeader, SignInPrompt, Skel, UsageMeter, EmptyState, ErrorCard } from "@/components/brand";
import { PhotoInput, AiConsent } from "@/components/photo-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useI18n, formatDate } from "@/lib/i18n";
import { apiErrorMessage, invalidateBeauty, isRetake } from "@/lib/api-helpers";
import { cn } from "@/lib/utils";

const EMPTY: BeautyProfile = { skinFeel: "", concerns: [], sensitivity: "", currentCare: "", lifestyle: "", safety: "none", language: "en", budget: "", country: "" };

function Chip({ active, onClick, children, testId }: { active: boolean; onClick: () => void; children: string; testId: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} data-testid={testId}
      className={cn("rounded-full border px-4 py-2.5 text-sm transition", active ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card text-primary hover:border-[var(--orchid)]")}>
      {children}
    </button>
  );
}

function AnalysisView({ a }: { a: SkinAnalysis }) {
  const { tr, lang } = useI18n();
  const vis: Record<string, [string, string]> = {
    not_visible: [tr("Not visible", "غير ظاهر"), "bg-muted text-muted-foreground"],
    slight: [tr("Slight", "خفيف"), "bg-[#f4e7ed] text-[var(--rose)] dark:bg-muted"],
    noticeable: [tr("Noticeable", "ملحوظ"), "bg-[#eacdd5] text-primary dark:bg-accent dark:text-accent-foreground"],
    uncertain: [tr("Uncertain", "غير مؤكد"), "border border-dashed text-muted-foreground"],
  };
  if (!a.usable)
    return (
      <div className="rounded-[1.6rem] border border-[var(--champagne)]/50 bg-[#fbf5ec] p-7 dark:bg-card">
        <RotateCcw className="h-5 w-5 text-[var(--champagne)]" />
        <h3 className="font-display mt-3 text-2xl text-primary">{tr("Please retake your photo", "يرجى إعادة التقاط الصورة")}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{a.summary || a.limitations}</p>
      </div>
    );
  return (
    <article className="rise rounded-[1.6rem] border bg-card p-7 md:p-9" data-testid={`card-analysis-${a.id}`}>
      <p className="text-xs text-muted-foreground">{formatDate(a.createdAt, lang)}</p>
      <p className="eyebrow mt-4">{tr("Cosmetic skin type", "نوع البشرة التجميلي")}</p>
      <h3 className="font-display mt-1 text-3xl text-primary">{a.skinType}</h3>
      <p className="mt-4 text-[1.05rem] leading-relaxed">{a.summary}</p>
      {a.observations.length > 0 && (
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          {a.observations.map((o, i) => (
            <div key={i} className="rounded-2xl border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <strong className="text-sm text-primary">{o.name}</strong>
                <span className={cn("rounded-full px-2.5 py-0.5 text-[11px]", vis[o.visibility]?.[1])}>{vis[o.visibility]?.[0]}</span>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">{o.description}</p>
            </div>
          ))}
        </div>
      )}
      {a.suggestions.length > 0 && (
        <div className="mt-7">
          <p className="eyebrow">{tr("Gentle suggestions", "اقتراحات لطيفة")}</p>
          <ul className="mt-3 space-y-2">{a.suggestions.map((s, i) => <li key={i} className="flex gap-3 text-sm"><Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rose)]" />{s}</li>)}</ul>
        </div>
      )}
      <div className="mt-7 grid gap-3 md:grid-cols-2">
        <p className="rounded-2xl bg-muted p-4 text-xs leading-relaxed text-muted-foreground"><strong className="block text-primary">{tr("Limits of this reading", "حدود هذه القراءة")}</strong>{a.limitations}</p>
        <p className="rounded-2xl bg-[#f8f0f3] p-4 text-xs leading-relaxed text-muted-foreground dark:bg-muted"><strong className="block text-primary">{tr("When to see a professional", "متى تراجعين مختصًا")}</strong>{a.seekProfessional}</p>
      </div>
    </article>
  );
}

export default function Skin() {
  const [reviewOpen, setReviewOpen] = useState(false);
  const { tr, lang } = useI18n();
  const { isSignedIn, user } = useUser();
  const qc = useQueryClient();
  const { toast } = useToast();
  const summary = useGetBeautySummary();
  const history = useListSkinAnalyses({ query: { enabled: !!isSignedIn, queryKey: getListSkinAnalysesQueryKey() } });
  const saveProfile = useSaveBeautyProfile();
  const analyze = useAnalyzeSkin();
  const del = useDeleteSkinAnalysis();

  const [p, setP] = useState<BeautyProfile>(EMPTY);
  const [step, setStep] = useState(0);
  const [photo, setPhoto] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [result, setResult] = useState<SkinAnalysis | null>(null);
  const [savedAnalysis, setSavedAnalysis] = useState<SkinAnalysis | null>(null);
  const savedPhoto = useQuery({
    queryKey: ["skin-analysis-photo", user?.id, savedAnalysis?.id],
    queryFn: ({ signal }) => customFetch<{ image: string | null }>(`/api/beauty/analyses/${savedAnalysis?.id}/photo`, { signal }),
    enabled: !!isSignedIn && savedAnalysis !== null,
    gcTime: 0,
  });
  const [err, setErr] = useState("");
  const [retake, setRetake] = useState(false);
  const inited = useRef(false);

  useEffect(() => {
    if (!inited.current && summary.data?.profile) {
      inited.current = true;
      const saved = summary.data.profile;
      setP(saved);
      if ([saved.skinFeel, saved.sensitivity, saved.currentCare, saved.lifestyle].every((v) => v.trim()) && saved.concerns.length > 0) {
        setStep(6);
      }
    }
  }, [summary.data]);

  const set = <K extends keyof BeautyProfile>(k: K, v: BeautyProfile[K]) => setP((o) => ({ ...o, [k]: v }));

  const feels = [tr("Tight or dry", "مشدودة أو جافة"), tr("Comfortable", "مريحة"), tr("Shiny in the T-zone", "لامعة في منطقة T"), tr("Shiny all over", "لامعة بالكامل"), tr("Changes often", "تتغير كثيرًا")];
  const concernsList = [tr("Breakouts", "حبوب"), tr("Dark spots", "بقع داكنة"), tr("Dullness", "بهتان"), tr("Fine lines", "خطوط رفيعة"), tr("Redness", "احمرار"), tr("Visible pores", "مسام ظاهرة"), tr("Dryness", "جفاف"), tr("Uneven texture", "ملمس غير متساوٍ"), tr("Dark circles", "هالات داكنة")];
  const sensList = [tr("Rarely reacts", "نادرًا ما تتحسس"), tr("Sometimes stings", "تلسع أحيانًا"), tr("Reacts easily", "تتحسس بسهولة"), tr("Not sure", "لست متأكدة")];
  const safetyList: Array<[BeautyProfileSafety, string]> = [
    ["none", tr("None of these", "لا شيء مما يلي")],
    ["pregnant", tr("Pregnant", "حامل")],
    ["breastfeeding", tr("Breastfeeding", "مرضعة")],
    ["prescription", tr("Using prescription skincare", "أستخدم علاجًا جلديًا موصوفًا")],
    ["unsure", tr("Unsure / prefer to check", "غير متأكدة")],
  ];

  const questions = [
    { q: tr("How does your skin feel a few hours after cleansing?", "كيف تشعرين ببشرتك بعد ساعات من غسلها؟"), valid: !!p.skinFeel },
    { q: tr("What would you like to focus on?", "على ماذا تودين التركيز؟"), valid: p.concerns.length > 0 },
    { q: tr("How does your skin react to new products?", "كيف تتفاعل بشرتك مع المنتجات الجديدة؟"), valid: !!p.sensitivity },
    { q: tr("What does your routine look like today?", "كيف يبدو روتينك اليوم؟"), valid: p.currentCare.trim().length > 1 },
    { q: tr("Tell us a little about your days.", "أخبرينا قليلًا عن يومك."), valid: p.lifestyle.trim().length > 1 },
    { q: tr("A few optional details, and one safety question.", "بعض التفاصيل الاختيارية وسؤال للسلامة."), valid: true },
  ];

  const finishProfile = () => {
    const body = { ...p, language: lang };
    setErr("");
    if (!isSignedIn) {
      setStep(6);
      return;
    }
    saveProfile.mutate(
      { data: body },
      {
        onSuccess: (saved) => {
          setP(saved);
          invalidateBeauty(qc, ["summary", "routine"]);
          toast({ title: tr("Profile saved", "تم حفظ الملف") });
          setStep(6);
        },
        onError: (e) => setErr(apiErrorMessage(e, tr)),
      },
    );
  };

  const runAnalysis = () => {
    if (!photo || !consent) return;
    setErr("");
    setRetake(false);
    analyze.mutate(
      { data: { image: photo, consent: true, profile: { ...p, language: lang } } },
      {
        onSuccess: (a) => {
          setResult(a);
          if (a.usable) setReviewOpen(true);
          if (!a.usable) setRetake(true);
          setPhoto(null);
          setConsent(false);
          invalidateBeauty(qc, ["summary", "analyses", "routine"]);
        },
        onError: (e) => {
          setRetake(isRetake(e));
          setErr(apiErrorMessage(e, tr));
          invalidateBeauty(qc, ["summary"]);
        },
      },
    );
  };

  return (
    <Container>
      <PageHeader eyebrow={tr("Skin profile", "ملف البشرة")} title={tr("Let's get to know", "دعينا نتعرف على")} em={tr("your skin.", "بشرتك.")}>
        <UsageMeter className="min-w-[280px]" />
      </PageHeader>

      <div className="grid gap-10 lg:grid-cols-[1.25fr_.75fr]">
        <div>
          {step < 6 ? (
            <section className="rounded-[1.8rem] border bg-card p-6 md:p-10">
              <div className="flex items-center gap-2" aria-hidden>
                {questions.map((_, i) => <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-500", i <= step ? "bg-[var(--orchid)]" : "bg-muted")} />)}
              </div>
              <p className="mt-6 text-xs font-semibold tracking-[.2em] text-[var(--rose)]">{step < 5 ? `${tr("QUESTION", "السؤال")} ${step + 1} / 5` : tr("ALMOST DONE", "على وشك الانتهاء")}</p>
              <h2 key={step} className="font-display rise mt-2 text-3xl leading-tight text-primary md:text-4xl">{questions[step].q}</h2>

              {step === 3 && <p className="mt-3 text-sm text-muted-foreground">{tr("List what you already use, or write No routine yet. Your answers are saved at the end.", "اكتبي شو بتستخدمي حالياً، أو اكتبي ما عندي روتين. إجاباتك بتنحفظ بآخر خطوة.")}</p>}
              <div key={`b${step}`} className="rise mt-8">
                {step === 0 && <div className="flex flex-wrap gap-2">{feels.map((f, i) => <Chip key={f} testId={`chip-feel-${i}`} active={p.skinFeel === f} onClick={() => set("skinFeel", f)}>{f}</Chip>)}</div>}
                {step === 1 && (
                  <>
                    <div className="flex flex-wrap gap-2">{concernsList.map((c, i) => <Chip key={c} testId={`chip-concern-${i}`} active={p.concerns.includes(c)} onClick={() => set("concerns", p.concerns.includes(c) ? p.concerns.filter((x) => x !== c) : [...p.concerns, c].slice(0, 10))}>{c}</Chip>)}</div>
                    <p className="mt-3 text-xs text-muted-foreground">{tr("Choose any that apply.", "اختاري ما ينطبق.")}</p>
                  </>
                )}
                {step === 2 && <div className="flex flex-wrap gap-2">{sensList.map((c, i) => <Chip key={c} testId={`chip-sens-${i}`} active={p.sensitivity === c} onClick={() => set("sensitivity", c)}>{c}</Chip>)}</div>}
                {step === 3 && <Textarea data-testid="input-current-care" maxLength={1000} rows={4} value={p.currentCare} onChange={(e) => set("currentCare", e.target.value)} placeholder={tr("For example: cleanser in the morning, moisturizer at night, sunscreen sometimes.", "مثال: منظف صباحًا، مرطب ليلًا، واقي شمس أحيانًا.")} className="rounded-2xl" />}
                {step === 4 && <Textarea data-testid="input-lifestyle" maxLength={1000} rows={4} value={p.lifestyle} onChange={(e) => set("lifestyle", e.target.value)} placeholder={tr("Climate, sleep, time outdoors, how much time you want to spend.", "المناخ، النوم، الوقت في الخارج، والوقت الذي تودين قضاءه.")} className="rounded-2xl" />}
                {step === 5 && (
                  <div className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="text-sm text-primary">{tr("Budget (optional)", "الميزانية (اختياري)")}
                        <Input data-testid="input-budget" maxLength={100} value={p.budget} onChange={(e) => set("budget", e.target.value)} placeholder={tr("e.g. drugstore, mid-range", "مثال: صيدلية، متوسطة")} className="mt-1.5 rounded-xl" />
                      </label>
                      <label className="text-sm text-primary">{tr("Country (optional)", "الدولة (اختياري)")}
                        <Input data-testid="input-country" maxLength={100} value={p.country} onChange={(e) => set("country", e.target.value)} placeholder={tr("Helps with what is easy to find", "تساعد في معرفة المتوفر")} className="mt-1.5 rounded-xl" />
                      </label>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary">{tr("Does any of this apply to you right now?", "هل ينطبق عليكِ أي مما يلي حاليًا؟")}</p>
                      <div className="mt-3 flex flex-wrap gap-2">{safetyList.map(([v, l]) => <Chip key={v} testId={`chip-safety-${v}`} active={p.safety === v} onClick={() => set("safety", v)}>{l}</Chip>)}</div>
                      {p.safety !== "none" && (
                        <p className="mt-3 flex gap-2 rounded-2xl bg-[#fbf5ec] p-3 text-xs text-muted-foreground dark:bg-muted"><AlertTriangle className="h-4 w-4 shrink-0 text-[var(--champagne)]" />{tr("We'll keep suggestions conservative and flag ingredients to check with your doctor or pharmacist.", "سنبقي الاقتراحات حذرة ونشير إلى المكونات التي يجب مراجعتها مع طبيبك أو الصيدلي.")}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {err && <div className="mt-6"><ErrorCard message={err} /></div>}

              <div className="mt-10 flex items-center justify-between">
                <Button variant="ghost" className="rounded-full" disabled={step === 0} onClick={() => setStep((s) => s - 1)} data-testid="button-prev">
                  <ArrowLeft className="rtl:-scale-x-100" /> {tr("Back", "رجوع")}
                </Button>
                {step < 5 ? (
                  <Button className="rounded-full px-6" disabled={!questions[step].valid} onClick={() => setStep((s) => s + 1)} data-testid="button-next">
                    {tr("Continue", "متابعة")} <ArrowRight className="rtl:-scale-x-100" />
                  </Button>
                ) : (
                  <Button className="rounded-full px-6" onClick={finishProfile} disabled={saveProfile.isPending} data-testid="button-save-profile">
                    {saveProfile.isPending ? tr("Saving…", "جارٍ الحفظ…") : isSignedIn ? tr("Save my profile", "احفظي ملفي") : tr("Continue", "متابعة")}
                  </Button>
                )}
              </div>
            </section>
          ) : (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-[#f8f0f3] px-5 py-4 dark:bg-card">
                <span className="flex items-center gap-2 text-sm text-primary"><Check className="h-4 w-4 text-[var(--rose)]" />{isSignedIn ? tr("Your profile is saved.", "تم حفظ ملفك.") : tr("Profile ready. Sign in to save it.", "الملف جاهز. سجّلي الدخول لحفظه.")}</span>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" className="rounded-full" onClick={() => setStep(0)} data-testid="button-edit-profile">{tr("Edit answers", "تعديل الإجابات")}</Button>
                  {isSignedIn && <Link href="/routine" className="inline-flex h-8 items-center rounded-full bg-primary px-4 text-xs font-medium text-primary-foreground">{tr("Build my routine", "ابني روتيني")}</Link>}
                </div>
              </div>

              {!isSignedIn ? (
                <SignInPrompt body={tr("Sign in to save your answers and request an optional photo reading.", "سجّلي الدخول لحفظ إجاباتك وطلب قراءة اختيارية بالصورة.")} />
              ) : (
                <div className="rounded-[1.8rem] border bg-card p-6 md:p-9">
                  <p className="eyebrow">{tr("Optional photo reading", "قراءة اختيارية بالصورة")}</p>
                  <h2 className="font-display mt-2 text-3xl text-primary">{tr("A closer, honest look.", "نظرة أقرب وصادقة.")}</h2>
                  <p className="mt-2 max-w-lg text-sm text-muted-foreground">{tr("Bare face, soft daylight, facing the camera. The image is compressed on your device, sent once for this reading, and never stored.", "وجه دون مكياج، ضوء نهاري هادئ، مواجهة الكاميرا. تُضغط الصورة على جهازك وتُرسل مرة واحدة ولا تُحفظ.")}</p>
                  <div className="mt-6 space-y-5">
                    <PhotoInput value={photo} onChange={setPhoto} label={tr("Your photo", "صورتك")} testId="skin-photo" />
                    <AiConsent checked={consent} onChange={setConsent} testId="skin" savesPhoto />
                    {err && <ErrorCard message={err} />}
                    {retake && <p className="text-sm text-primary">{tr("Choose a new photo above and try again. Nothing was counted.", "اختاري صورة جديدة وحاولي مجددًا. لم يُحتسب شيء.")}</p>}
                    <Button className="h-12 rounded-full px-7" disabled={!photo || !consent || analyze.isPending || (summary.data?.aiRemaining ?? 1) <= 0} onClick={runAnalysis} data-testid="button-analyze">
                      <ScanLine /> {analyze.isPending ? tr("Reading your photo…", "جارٍ قراءة صورتك…") : tr("Read my skin", "اقرئي بشرتي")}
                    </Button>
                    {summary.data && summary.data.aiRemaining <= 0 && <p className="text-sm text-muted-foreground">{tr("No AI actions left this month.", "لا توجد إجراءات متبقية هذا الشهر.")} <Link href="/plans" className="underline">{tr("See plans", "عرض الخطط")}</Link></p>}
                  </div>
                </div>
              )}
              {analyze.isPending && <Skel className="h-64" />}
              {result && <AnalysisView a={result} />}
            </section>
          )}
        </div>

        <aside>
          <p className="eyebrow">{tr("Reading history", "سجل القراءات")}</p>
          <div className="mt-4 space-y-3">
            {!isSignedIn && <p className="text-sm text-muted-foreground">{tr("Your past readings appear here once you sign in.", "تظهر قراءاتك السابقة هنا بعد تسجيل الدخول.")}</p>}
            {isSignedIn && history.isLoading && [0, 1].map((i) => <Skel key={i} className="h-24" />)}
            {isSignedIn && history.error && <ErrorCard message={apiErrorMessage(history.error, tr)} onRetry={() => void history.refetch()} />}
            {isSignedIn && history.data?.length === 0 && <EmptyState icon={<ScanLine className="h-5 w-5" />} title={tr("No readings yet", "لا قراءات بعد")} body={tr("Photo readings are optional. Your answers already shape your routine.", "القراءات بالصورة اختيارية. إجاباتك تشكّل روتينك بالفعل.")} />}
            {history.data?.map((a) => (
              <div key={a.id} className="group rounded-2xl border bg-card p-4" data-testid={`row-analysis-${a.id}`}>
                <div className="flex items-start justify-between gap-3">
                  <button type="button" className="min-w-0 flex-1 cursor-pointer text-start hover:underline focus-visible:outline-primary" aria-haspopup="dialog" onClick={() => setSavedAnalysis(a)} data-testid={`button-view-analysis-${a.id}`}>
                    <p className="text-xs text-muted-foreground">{formatDate(a.createdAt, lang)}</p>
                    <p className="font-display text-lg text-primary">{a.usable ? a.skinType : tr("Retake requested", "طُلبت إعادة التصوير")}</p>
                    <p className="line-clamp-2 text-xs text-muted-foreground">{a.summary}</p>
                  </button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button type="button" className="rounded-full p-2 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive" data-testid={`button-delete-analysis-${a.id}`} aria-label={tr("Delete reading", "حذف القراءة")}><Trash2 className="h-4 w-4" /></button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-3xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="font-display text-2xl">{tr("Delete this reading?", "حذف هذه القراءة؟")}</AlertDialogTitle>
                        <AlertDialogDescription>{tr("This reading and its saved photo will be removed permanently. Your routine may need regenerating.", "سيُحذف نص هذه القراءة نهائيًا وقد تحتاجين لإعادة إنشاء الروتين.")}</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-full">{tr("Keep", "إبقاء")}</AlertDialogCancel>
                        <AlertDialogAction className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90" data-testid={`button-confirm-delete-analysis-${a.id}`}
                          onClick={() => del.mutate({ id: a.id }, {
                            onSuccess: () => { if (result?.id === a.id) setResult(null); invalidateBeauty(qc, ["analyses", "summary", "routine"]); toast({ title: tr("Reading deleted", "تم حذف القراءة") }); },
                            onError: (e) => toast({ title: apiErrorMessage(e, tr), variant: "destructive" }),
                          })}>
                          {tr("Delete", "حذف")}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        </aside>
        <Dialog open={savedAnalysis !== null} onOpenChange={(open) => { if (!open) setSavedAnalysis(null); }}>
          <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-3xl">
            <DialogHeader>
              <DialogTitle>{tr("Saved skin analysis", "تحليل البشرة المحفوظ")}</DialogTitle>
              <DialogDescription>{savedAnalysis && formatDate(savedAnalysis.createdAt, lang)}</DialogDescription>
            </DialogHeader>
            {savedPhoto.isLoading && <Skel className="h-32" />}
            {savedPhoto.isError && <ErrorCard message={apiErrorMessage(savedPhoto.error, tr)} onRetry={() => void savedPhoto.refetch()} />}
            {savedPhoto.data?.image && (
              <img src={savedPhoto.data.image} alt={tr("Saved analysis photo", "صورة التحليل المحفوظة")} className="mx-auto max-h-72 max-w-full rounded-2xl object-contain" />
            )}
            {savedPhoto.data?.image === null && (
              <p className="text-sm text-muted-foreground">{tr("This reading has no saved photo.", "لا توجد صورة محفوظة لهذا التحليل.")}</p>
            )}
            {savedAnalysis && <AnalysisView a={savedAnalysis} />}
          </DialogContent>
        </Dialog>
      </div>
      <ExperienceReview open={reviewOpen} onClose={() => setReviewOpen(false)} experience="Skin Analyses" />
    </Container>
  );
}
