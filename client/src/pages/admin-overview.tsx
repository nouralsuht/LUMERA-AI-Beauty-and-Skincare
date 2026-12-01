import { useUser } from "@clerk/react";
import { useQuery } from "@tanstack/react-query";
import { Activity, Package, ScanLine, Users } from "lucide-react";
import { ErrorCard, PageHeader, SignInPrompt, Skel } from "@/components/brand";
import { Container } from "@/components/shell";
import { useI18n } from "@/lib/i18n";

const metrics = [
  { key: "profilesCount", en: "Saved profiles", ar: "الملفات المحفوظة", icon: Users },
  { key: "analysesCount", en: "Skin analyses", ar: "تحليلات البشرة", icon: ScanLine },
  { key: "productsCount", en: "Saved products", ar: "المنتجات المحفوظة", icon: Package },
  { key: "aiActionsThisMonth", en: "AI actions this month", ar: "عمليات الذكاء الاصطناعي هذا الشهر", icon: Activity },
] as const;

type Overview = Record<(typeof metrics)[number]["key"], number>;

async function getAdminOverview(signal: AbortSignal): Promise<Overview | null> {
  const response = await fetch("/api/admin/overview", {
    credentials: "same-origin",
    headers: { Accept: "application/json" },
    signal,
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(String(response.status));

  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || !metrics.every(({ key }) => {
    const value = (data as Record<string, unknown>)[key];
    return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
  })) {
    throw new Error("invalid-response");
  }
  return data as Overview;
}

export default function AdminOverview() {
  const { lang, tr } = useI18n();
  const { isLoaded, isSignedIn, user } = useUser();
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["admin", "overview", user?.id],
    queryFn: ({ signal }) => getAdminOverview(signal),
    enabled: isSignedIn === true,
    retry: false,
  });
  const formatNumber = new Intl.NumberFormat(lang);

  return (
    <Container>
      <PageHeader eyebrow={tr("Administration", "الإدارة")} title={tr("Overview", "نظرة عامة")} />

      {!isLoaded || (isSignedIn && isPending) ? (
        <div role="status" aria-label={tr("Loading statistics", "جارٍ تحميل الإحصاءات")} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {metrics.map(({ key }) => <Skel key={key} className="h-36" />)}
        </div>
      ) : !isSignedIn || error?.message === "401" ? (
        <SignInPrompt />
      ) : error ? (
        <ErrorCard
          message={error.message === "403"
            ? tr("This page requires administrator access.", "تتطلب هذه الصفحة صلاحية الإدارة.")
            : tr("Statistics could not be loaded.", "تعذّر تحميل الإحصاءات.")}
          onRetry={error.message === "403" ? undefined : () => void refetch()}
        />
      ) : (
        <>
          {data === null && (
            <p className="mb-5 text-sm text-muted-foreground">
              {tr("Statistics will appear once the admin API is connected.", "ستظهر الإحصاءات بعد ربط واجهة الإدارة بالـAPI.")}
            </p>
          )}
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map(({ key, en, ar, icon: Icon }) => (
              <div key={key} className="rounded-[1.4rem] border bg-card p-5">
                <Icon aria-hidden="true" className="mb-4 h-5 w-5 text-[var(--rose)]" />
                <dt className="text-sm font-medium text-muted-foreground">{tr(en, ar)}</dt>
                <dd className="font-display mt-2 text-4xl tabular-nums text-primary">{data ? formatNumber.format(data[key]) : "—"}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Container>
  );
}
