import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { ArrowUpRight, Check, Circle, Package, Palette, ScanFace } from "lucide-react";
import { useGetBeautySummary } from "@workspace/api-client-react";
import { Container } from "@/components/shell";
import { SignInPrompt, Skel, UsageMeter, ErrorCard } from "@/components/brand";
import { CatalogRecommendations } from "@/components/catalog-recommendations";
import { useI18n, formatDate } from "@/lib/i18n";
import { apiErrorMessage } from "@/lib/api-helpers";

export default function Dashboard() {
  const { tr, lang } = useI18n();
  const { user, isSignedIn } = useUser();
  const { data, isLoading, error, refetch } = useGetBeautySummary();

  const hour = new Date().getHours();
  const greet = hour < 12 ? tr("Good morning", "صباح الخير") : hour < 18 ? tr("Good afternoon", "مساء الخير") : tr("Good evening", "مساء الخير");

  const steps = data
    ? [
        { done: !!data.profile, label: tr("Answer your five skin questions", "أجيبي عن أسئلة البشرة الخمسة"), href: "/skin" },
        { done: data.productsCount > 0, label: tr("Add products you already own", "أضيفي المنتجات التي تملكينها"), href: "/products" },
        { done: !!data.routine, label: tr("Generate your routine", "أنشئي روتينك"), href: "/routine" },
        { done: data.looksCount > 0, label: tr("Save a makeup look", "احفظي إطلالة مكياج"), href: "/studio" },
      ]
    : [];

  return (
    <Container>
      <header className="mb-7 grid items-center gap-6 rounded-[2rem] border bg-card p-7 sm:p-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="flex flex-col items-start">
          <h1 className="font-display text-4xl leading-tight text-primary sm:text-5xl">{greet}{user?.firstName ? `, ${user.firstName}` : ""}.</h1>
          <Link href={data?.profile ? "/routine" : "/skin"} className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">
            {data?.profile ? tr("Open your routine", "افتحي روتينك") : tr("Set up your skin profile", "جهّزي ملف بشرتك")}
            <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
          </Link>
        </div>
        <UsageMeter className="w-full max-w-xs lg:justify-self-end" />
      </header>

      {!isSignedIn && <SignInPrompt />}
      {isSignedIn && isLoading && (
        <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <Skel key={i} className="h-36" />)}</div>
      )}
      {isSignedIn && error && <ErrorCard message={apiErrorMessage(error, tr)} onRetry={() => void refetch()} />}

      {isSignedIn && data && (
        <div className="space-y-8">
          <section aria-label={tr("Beauty tools", "أدوات العناية والجمال")} className="grid gap-4 sm:grid-cols-3">
            {[
              { href: "/skin", Icon: ScanFace, title: tr("Skin analysis", "تحليل البشرة"), count: data.analysesCount, label: tr("Saved readings", "التحاليل المحفوظة") },
              { href: "/products", Icon: Package, title: tr("My shelf", "رفّي"), count: data.productsCount, label: tr("Saved products", "المنتجات المحفوظة") },
              { href: "/studio", Icon: Palette, title: tr("Makeup studio", "استوديو المكياج"), count: data.looksCount, label: tr("Saved looks", "الإطلالات المحفوظة") },
            ].map((tool, i) => (
              <Link key={tool.href} href={tool.href} data-testid={`card-stat-${i}`} className="group rounded-[1.5rem] border bg-card transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                <div className="flex items-start justify-between gap-3 p-5">
                  <div>
                    <tool.Icon className="mb-3 h-5 w-5 text-primary" aria-hidden="true" />
                    <h2 className="font-display text-xl text-primary">{tool.title}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">{tool.label} · {tool.count}</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-primary rtl:-scale-x-100" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </section>

          <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
            <section className="rounded-[1.6rem] bg-primary p-7 text-primary-foreground dark:bg-[var(--plum)] dark:text-[#fcfaf8]">
              <p className="text-[11px] font-semibold tracking-[.2em] text-[#eacdd5]">{tr("YOUR NEXT STEPS", "خطواتك التالية")}</p>
              <ul className="mt-5 space-y-2">
                {steps.map((s) => (
                  <li key={s.href}>
                    <Link href={s.href} className="flex items-center gap-3 rounded-xl px-3 py-3 transition hover:bg-white/10">
                      {s.done ? <Check className="h-4 w-4 text-[var(--champagne)]" /> : <Circle className="h-4 w-4 text-[#eacdd5]/50" />}
                      <span className={s.done ? "text-[#eacdd5]/60 line-through" : ""}>{s.label}</span>
                      <ArrowUpRight className="ms-auto h-4 w-4 opacity-60 rtl:-scale-x-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section className="relative isolate overflow-hidden rounded-[1.6rem] border bg-card p-7">
              <div className="flex items-center justify-between">
                <p className="eyebrow">{tr("Today's routine", "روتين اليوم")}</p>
                <Link href="/routine" className="text-sm text-primary underline-offset-4 hover:underline">{tr("Open", "فتح")}</Link>
              </div>
              {data.routine ? (
                <div className="mt-4 grid gap-6 sm:grid-cols-2">
                  {([["morning", tr("Morning", "الصباح")], ["evening", tr("Evening", "المساء")]] as const).map(([k, l]) => (
                    <div key={k}>
                      <h3 className="font-display text-xl text-primary">{l}</h3>
                      <ol className="mt-3 space-y-2 text-sm">
                        {data.routine![k].slice(0, 4).map((s) => (
                          <li key={s.order} className="flex gap-3"><span className="text-[var(--rose)]">{String(s.order).padStart(2, "0")}</span><span>{s.title}</span></li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-sm text-muted-foreground">{tr("No routine yet. Complete your profile, then generate one from your shelf.", "لا يوجد روتين بعد. أكملي ملفك ثم أنشئي روتينًا من رفّك.")}</p>
              )}
            </section>
          </div>

          {data.routine && <CatalogRecommendations routineId={data.routine.id} compact />}

          <section className="rounded-[1.6rem] border bg-card p-7">
            <div className="flex items-center justify-between">
              <p className="eyebrow">{tr("Latest skin reading", "آخر قراءة للبشرة")}</p>
              <Link href="/skin" className="text-sm text-primary underline-offset-4 hover:underline">{tr("View history", "السجل")}</Link>
            </div>
            {data.latestAnalysis ? (
              <div className="mt-3">
                <p className="text-xs text-muted-foreground">{formatDate(data.latestAnalysis.createdAt, lang)} · {data.latestAnalysis.skinType}</p>
                <p className="font-display mt-2 text-xl leading-snug text-primary">{data.latestAnalysis.summary}</p>
              </div>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">{tr("You haven't added a photo reading. It is optional, your answers alone are enough for a routine.", "لم تضيفي قراءة بالصورة. إنها اختيارية، وإجاباتك وحدها تكفي للروتين.")}</p>
            )}
          </section>
        </div>
      )}
    </Container>
  );
}
