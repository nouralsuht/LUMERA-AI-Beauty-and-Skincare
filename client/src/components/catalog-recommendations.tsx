import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { ArrowUpRight, BookOpen, CloudOff, PackageSearch, RefreshCw, ShieldAlert, ShoppingBag } from "lucide-react";
import {
  useGetBeautyRecommendations,
  getGetBeautyRecommendationsQueryKey,
  type CatalogGroup,
  type CatalogProduct,
} from "@workspace/api-client-react";
import { Skel, ErrorCard } from "@/components/brand";
import { useI18n } from "@/lib/i18n";
import { apiErrorMessage } from "@/lib/api-helpers";

function safeHttpUrl(u: string | null | undefined): string | null {
  if (!u) return null;
  try {
    const url = new URL(u);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

function ProductThumb({ product }: { product: CatalogProduct }) {
  const src = safeHttpUrl(product.imageUrl);
  const [broken, setBroken] = useState(false);
  const initials = (product.brand || product.name).trim().slice(0, 2).toUpperCase();
  if (!src || broken) {
    return (
      <div className="grid h-full w-full place-items-center bg-[radial-gradient(circle_at_30%_20%,#eacdd5,transparent_70%)] dark:bg-muted" role="img" aria-label={product.name}>
        <span className="font-display text-2xl italic text-[var(--orchid)]">{initials}</span>
      </div>
    );
  }
  return <img src={src} alt={product.name} loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} className="h-full w-full object-contain mix-blend-multiply" />;
}

function ProductCard({ product, idx }: { product: CatalogProduct; idx: string }) {
  const { tr } = useI18n();
  const href = safeHttpUrl(product.sourceUrl);

  return (
    <article data-testid={`card-catalog-product-${idx}`} className="flex gap-4 rounded-2xl border bg-card p-3">
      <div className="h-24 w-20 shrink-0 isolate overflow-hidden rounded-lg bg-card dark:bg-[#f3e5ed]"><ProductThumb product={product} /></div>
      <div className="min-w-0 flex-1">
        {product.brand && <p className="truncate text-[11px] uppercase tracking-[.14em] text-[var(--rose)]">{product.brand}</p>}
        <h4 dir="auto" className="line-clamp-2 text-sm font-medium text-primary" data-testid={`text-catalog-product-${idx}`}>{product.name}</h4>
        {product.description && <p className="mt-1 text-xs text-muted-foreground">{product.description}</p>}
        {product.instructions && <p className="mt-2 text-xs leading-relaxed text-muted-foreground"><span className="font-semibold text-primary">{tr("How to use", "طريقة الاستخدام")}</span><br />{product.instructions}</p>}
        {href && (
          <a href={href} target="_blank" rel="noopener noreferrer nofollow" data-testid={`link-catalog-product-${idx}`} className="mt-2 inline-flex items-center gap-1 text-xs text-primary underline underline-offset-4">
            {tr("View catalog entry", "عرض صفحة الدليل")}<ArrowUpRight className="h-3 w-3 rtl:-scale-x-100" />
          </a>
        )}
      </div>
    </article>
  );
}

function Group({ g, gi, onRetry, compact }: { g: CatalogGroup; gi: number; onRetry: () => void; compact?: boolean }) {
  const { tr } = useI18n();
  const products = compact ? g.products.slice(0, 2) : g.products;
  return (
    <section data-testid={`group-catalog-${gi}`} className="rounded-2xl border bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary text-[var(--rose)]"><ShoppingBag className="h-4 w-4" /></span>
        <div className="min-w-0">
          <h3 className="font-display text-xl text-primary">{g.category}</h3>
          {g.periods?.length ? <p className="mt-1 text-xs font-medium text-primary">{g.periods.map((period) => period === "morning" ? tr("Morning", "الصبح") : tr("Evening", "المسا")).join(" · ")}</p> : null}
        </div>
      </div>
      {!compact && (g.reason || g.shoppingTip) && (
        <details className="mt-3 text-xs text-muted-foreground">
          <summary className="cursor-pointer text-primary">{tr("About this suggestion", "عن هذا الاقتراح")}</summary>
          {g.reason && <p className="mt-2">{g.reason}</p>}
          {g.shoppingTip && <p className="mt-1">{g.shoppingTip}</p>}
        </details>
      )}
      <div className="mt-4">
        {g.status === "available" && products.length > 0 && (
          <div className="grid gap-3">
            <ProductCard key={products[0].id} product={products[0]} idx={gi + "-0"} />
            {products.length > 1 && (
              <details className="text-sm">
                <summary className="cursor-pointer text-primary">{tr("More options", "خيارات إضافية")}</summary>
                <div className="mt-2 grid gap-3">{products.slice(1).map((product, index) => (
                  <ProductCard key={product.id} product={product} idx={gi + "-" + (index + 1)} />
                ))}</div>
              </details>
            )}
          </div>
        )}
        {(g.status === "empty" || (g.status === "available" && products.length === 0)) && (
          <p className="flex items-center gap-2 rounded-xl border border-dashed p-3 text-xs text-muted-foreground" data-testid={`status-catalog-empty-${gi}`}>
            <PackageSearch className="h-4 w-4 shrink-0" />{tr("No matching catalog entries for this category yet. Use the shopping tip above to compare labels yourself.", "لا توجد إدخالات مطابقة في الدليل لهذه الفئة حاليًا. استعيني بنصيحة التسوق لمقارنة الملصقات بنفسك.")}
          </p>
        )}
        {g.status === "unavailable" && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--champagne)]/50 bg-[#fbf5ec] p-3 text-xs text-primary dark:bg-muted" data-testid={`status-catalog-unavailable-${gi}`}>
            <CloudOff className="h-4 w-4 shrink-0 text-[var(--champagne)]" />
            <span className="flex-1">{tr("The catalog source could not be reached for this category.", "تعذّر الوصول إلى مصدر الدليل لهذه الفئة.")}</span>
            <button type="button" onClick={onRetry} data-testid={`button-retry-catalog-${gi}`} className="inline-flex items-center gap-1 font-medium underline underline-offset-4"><RefreshCw className="h-3 w-3" />{tr("Try again", "إعادة المحاولة")}</button>
          </div>
        )}
        {g.status === "unsupported" && (
          <p className="flex items-center gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground" data-testid={`status-catalog-unsupported-${gi}`}>
            <BookOpen className="h-4 w-4 shrink-0" />{tr("Product matching currently supports cleansers, moisturizers and sunscreen only. Use the shopping criteria for this category.", "مطابقة المنتجات تدعم حاليًا الغسول والمرطب وواقي الشمس فقط. استعيني بمعايير التسوق لهذه الفئة.")}
          </p>
        )}
      </div>
    </section>
  );
}

export function CatalogRecommendations({ routineId, compact, period }: { routineId: number; compact?: boolean; period?: "morning" | "evening" }) {
  const { tr } = useI18n();
  const { isSignedIn } = useUser();
  const enabled = !!isSignedIn && !!routineId;
  const q = useGetBeautyRecommendations({
    query: {
      enabled,
      queryKey: [...getGetBeautyRecommendationsQueryKey(), routineId] as unknown as ReturnType<typeof getGetBeautyRecommendationsQueryKey>,
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  });
  const matches = !!q.data && q.data.routineId === routineId;
  const mismatch = !!q.data && !matches;
  const refetched = useRef<number | null>(null);
  const refetchRef = useRef(q.refetch);
  refetchRef.current = q.refetch;
  useEffect(() => {
    if (mismatch && !q.isFetching && refetched.current !== routineId) {
      refetched.current = routineId;
      void refetchRef.current();
    }
  }, [mismatch, q.isFetching, routineId]);

  if (!enabled) return null;
  const retry = () => void q.refetch();
  const groups = matches ? q.data!.groups.filter((group) => !period || !group.periods?.length || group.periods.includes(period)) : [];

  return (
    <section data-testid="section-catalog-recommendations" className={compact ? "rounded-[1.6rem] border bg-card p-7" : ""}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-primary">{tr("Products for your routine", "منتجات لروتينك")}</h2>
        </div>
        {compact && <Link href="/routine" className="text-sm text-primary underline-offset-4 hover:underline" data-testid="link-catalog-all">{tr("See all", "عرض الكل")}</Link>}
      </div>

      <div className="mt-3 space-y-3">
        {(q.isLoading || (q.isFetching && !matches)) && !q.error && (
          <div className={`grid gap-4 ${compact ? "md:grid-cols-2" : ""}`} data-testid="status-catalog-loading">
            {[0, 1].map((i) => (
              <div key={i} className="rounded-[1.6rem] border p-5">
                <Skel className="h-6 w-40" />
                <div className="mt-4 grid gap-3 sm:grid-cols-2"><Skel className="h-28" /><Skel className="h-28" /></div>
              </div>
            ))}
          </div>
        )}
        {q.error && !matches && <ErrorCard message={apiErrorMessage(q.error, tr)} onRetry={retry} />}
        {mismatch && !q.isFetching && !q.error && refetched.current === routineId && (
          <ErrorCard message={tr("These options belong to an older routine. Refresh to load the current ones.", "هذه الخيارات تخص روتينًا أقدم. حدّثي لتحميل الخيارات الحالية.")} onRetry={retry} />
        )}
        {matches && groups.length === 0 && (
          <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground" data-testid="status-catalog-none">{tr("Your routine did not suggest any extra categories, so there is nothing to compare right now.", "لم يقترح روتينك فئات إضافية، لذلك لا يوجد ما تقارنينه الآن.")}</p>
        )}
        {matches && groups.length > 0 && (
          <div className={`grid gap-4 ${compact ? "md:grid-cols-2" : ""}`}>
            {(compact ? groups.slice(0, 2) : groups).map((g, i) => <Group key={`${g.category}-${i}`} g={g} gi={i} onRetry={retry} compact={compact} />)}
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3 rounded-2xl border border-[var(--champagne)]/40 bg-[#fbf5ec]/70 p-4 dark:bg-muted/50">
        <p className="flex gap-2 text-xs leading-relaxed text-primary">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--champagne)]" />
          <span>{tr("Suitability is not guaranteed and catalog ingredient lists may be incomplete. Always read the exact label, patch test before use, and ask a pharmacist or dermatologist if you are pregnant, on prescriptions or have a skin condition.", "لا نضمن الملاءمة وقد تكون قوائم المكونات في الدليل ناقصة. اقرئي الملصق الفعلي دائمًا، وأجري اختبار حساسية قبل الاستخدام، واستشيري صيدلانيًا أو طبيب جلدية إن كنتِ حاملًا أو تستخدمين أدوية أو لديك حالة جلدية.")}</span>
        </p>
        <p className="text-xs text-muted-foreground">{tr("Product names and images from SweetCare.", "أسماء المنتجات وصورها من SweetCare.")}</p>
      </div>
    </section>
  );
}
