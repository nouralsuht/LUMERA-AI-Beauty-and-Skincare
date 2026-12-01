import { ExperienceReview } from "@/components/experience-review";
import { useState } from "react";
import { useUser } from "@clerk/react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, ScanText, Package, ShieldCheck, Search } from "lucide-react";
import {
  useListBeautyProducts,
  getListBeautyProductsQueryKey,
  useAddBeautyProduct,
  useUpdateBeautyProduct,
  useDeleteBeautyProduct,
  useReadProductLabel,
  type BeautyProduct,
  type ProductInput,
} from "@workspace/api-client-react";
import { Container } from "@/components/shell";
import { PageHeader, SignInPrompt, Skel, UsageMeter, EmptyState, ErrorCard } from "@/components/brand";
import { PhotoInput, AiConsent } from "@/components/photo-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { apiErrorMessage, invalidateBeauty } from "@/lib/api-helpers";

const BLANK: ProductInput = { name: "", brand: "", category: "", ingredients: "", instructions: "", confirmed: false };

function ProductForm({ initial, note, onSubmit, pending, submitLabel }: { initial: ProductInput; note?: string; onSubmit: (p: ProductInput) => void; pending: boolean; submitLabel: string }) {
  const { tr } = useI18n();
  const [f, setF] = useState<ProductInput>({ ...initial, confirmed: false });
  const [touched, setTouched] = useState(false);
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setF((o) => ({ ...o, [k]: v }));
  const cats = [tr("Cleanser", "منظف"), tr("Toner", "تونر"), tr("Serum", "سيروم"), tr("Moisturizer", "مرطب"), tr("Sunscreen", "واقي شمس"), tr("Exfoliant", "مقشر"), tr("Mask", "قناع"), tr("Eye care", "عناية العين"), tr("Makeup", "مكياج"), tr("Other", "أخرى")];
  const nameErr = touched && !f.name.trim();
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setTouched(true);
        if (!f.name.trim() || !f.confirmed) return;
        onSubmit({ ...f, name: f.name.trim() });
      }}
    >
      {note && <p className="rounded-2xl bg-[#fbf5ec] p-3 text-xs leading-relaxed text-muted-foreground dark:bg-muted">{note}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-primary">{tr("Product name", "اسم المنتج")} *
          <Input data-testid="input-product-name" maxLength={200} value={f.name} onChange={(e) => set("name", e.target.value)} className="mt-1.5 rounded-xl" aria-invalid={nameErr} />
          {nameErr && <span className="mt-1 block text-xs text-destructive">{tr("Please add the name as written on the label.", "يرجى إضافة الاسم كما هو مكتوب على الملصق.")}</span>}
        </label>
        <label className="text-sm text-primary">{tr("Brand", "العلامة التجارية")}
          <Input data-testid="input-product-brand" maxLength={150} value={f.brand} onChange={(e) => set("brand", e.target.value)} className="mt-1.5 rounded-xl" />
        </label>
      </div>
      <div>
        <p className="text-sm text-primary">{tr("Category", "الفئة")}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <button type="button" key={c} onClick={() => set("category", c)} aria-pressed={f.category === c} className={`rounded-full border px-3 py-1.5 text-xs transition ${f.category === c ? "border-primary bg-primary text-primary-foreground" : "hover:border-[var(--orchid)]"}`}>{c}</button>
          ))}
        </div>
        <Input data-testid="input-product-category" maxLength={100} value={f.category} onChange={(e) => set("category", e.target.value)} className="mt-2 rounded-xl" placeholder={tr("Or type a category", "أو اكتبي فئة")} />
      </div>
      <label className="block text-sm text-primary">{tr("Ingredients", "المكونات")}
        <Textarea data-testid="input-product-ingredients" maxLength={5000} rows={4} value={f.ingredients} onChange={(e) => set("ingredients", e.target.value)} className="mt-1.5 rounded-xl" placeholder={tr("Copy from the label, exactly as written.", "انسخيها من الملصق كما هي.")} />
      </label>
      <label className="block text-sm text-primary">{tr("Directions", "طريقة الاستخدام")}
        <Textarea data-testid="input-product-instructions" maxLength={3000} rows={2} value={f.instructions} onChange={(e) => set("instructions", e.target.value)} className="mt-1.5 rounded-xl" />
      </label>
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[var(--orchid)]/40 bg-[#f8f0f3] p-4 text-sm dark:bg-muted">
        <input type="checkbox" checked={f.confirmed} onChange={(e) => set("confirmed", e.target.checked)} data-testid="checkbox-product-confirmed" className="mt-1 h-4 w-4 accent-[#4b344b]" />
        <span>{tr("I checked these details against the actual label. LUMÉRA does not verify products externally.", "راجعتُ هذه التفاصيل مع الملصق الفعلي. لا تتحقق LUMÉRA من المنتجات خارجيًا.")}</span>
      </label>
      {touched && !f.confirmed && <p className="text-xs text-destructive">{tr("Please confirm the details before saving.", "يرجى تأكيد التفاصيل قبل الحفظ.")}</p>}
      <Button type="submit" className="h-11 w-full rounded-full" disabled={pending} data-testid="button-submit-product">{pending ? tr("Saving…", "جارٍ الحفظ…") : submitLabel}</Button>
    </form>
  );
}

export default function Products() {
  const [reviewOpen, setReviewOpen] = useState(false);
  const { tr, lang } = useI18n();
  const { isSignedIn } = useUser();
  const qc = useQueryClient();
  const { toast } = useToast();
  const list = useListBeautyProducts({ query: { enabled: !!isSignedIn, queryKey: getListBeautyProductsQueryKey() } });
  const add = useAddBeautyProduct();
  const update = useUpdateBeautyProduct();
  const remove = useDeleteBeautyProduct();
  const read = useReadProductLabel();

  const [mode, setMode] = useState<null | "manual" | "scan" | "confirm" | { edit: BeautyProduct }>(null);
  const [front, setFront] = useState<string | null>(null);
  const [back, setBack] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [reading, setReading] = useState<{ p: ProductInput; note: string } | null>(null);
  const [scanErr, setScanErr] = useState("");
  const [q, setQ] = useState("");

  const done = (msg: string) => {
    invalidateBeauty(qc, ["products", "summary", "routine"]);
    toast({ title: msg });
    setMode(null);
    setReading(null);
  };
  const onErr = (e: unknown) => toast({ title: apiErrorMessage(e, tr), variant: "destructive" });

  const startScan = () => {
    setFront(null);
    setBack(null);
    setConsent(false);
    setScanErr("");
    setMode("scan");
  };

  const doRead = () => {
    if (!front || !consent) return;
    setScanErr("");
    read.mutate(
      { data: { image: front, ...(back ? { backImage: back } : {}), consent: true, language: lang } },
      {
        onSuccess: (r) => {
          invalidateBeauty(qc, ["summary"]);
          if (!r.readable) {
            setScanErr(r.note || tr("The label could not be read. Please retake it closer and in focus.", "تعذّرت قراءة الملصق. أعيدي التصوير عن قرب وبوضوح."));
            return;
          }
          setReading({ p: { name: r.name, brand: r.brand, category: r.category, ingredients: r.ingredients, instructions: r.instructions, confirmed: false }, note: r.note });
          setMode("confirm");
        },
        onError: (e) => {
          invalidateBeauty(qc, ["summary"]);
          setScanErr(apiErrorMessage(e, tr));
        },
      },
    );
  };

  const items = (list.data ?? []).filter((p) => !q || `${p.name} ${p.brand} ${p.category}`.toLowerCase().includes(q.toLowerCase()));
  const groups = items.reduce<Record<string, BeautyProduct[]>>((acc, p) => {
    const k = p.category || tr("Uncategorized", "دون فئة");
    (acc[k] ||= []).push(p);
    return acc;
  }, {});

  return (
    <Container>
      <PageHeader eyebrow={tr("Your shelf", "رفّك")} title={tr("Everything you", "كل ما")} em={tr("already own.", "تملكينه بالفعل.")}>
        {isSignedIn && (
          <>
            <Button className="h-11 rounded-full px-5" onClick={startScan} data-testid="button-scan-label"><ScanText /> {tr("Read a label", "اقرئي ملصقًا")}</Button>
            <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => setMode("manual")} data-testid="button-add-product"><Plus /> {tr("Add manually", "إضافة يدوية")}</Button>
          </>
        )}
      </PageHeader>

      {!isSignedIn ? (
        <SignInPrompt body={tr("Sign in to build your shelf. Your routine is created from the products you add here.", "سجّلي الدخول لبناء رفّك. يُنشأ روتينك من المنتجات التي تضيفينها هنا.")} />
      ) : (
        <>
          <UsageMeter className="mb-6 max-w-md" />
          {list.isLoading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <Skel key={i} className="h-44" />)}</div>}
          {list.error && <ErrorCard message={apiErrorMessage(list.error, tr)} onRetry={() => void list.refetch()} />}
          {list.data && list.data.length === 0 && (
            <EmptyState icon={<Package className="h-5 w-5" />} title={tr("Your shelf is empty", "رفّك فارغ")} body={tr("Photograph a label or type in a product. Even two or three items make your routine more personal.", "صوّري ملصقًا أو اكتبي منتجًا. حتى منتجان أو ثلاثة تجعل روتينك أكثر خصوصية.")}
              action={<Button className="rounded-full" onClick={startScan}><ScanText /> {tr("Read my first label", "اقرئي أول ملصق")}</Button>} />
          )}
          {list.data && list.data.length > 0 && (
            <>
              <div className="relative mb-8 max-w-sm">
                <Search className="absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tr("Search your shelf", "ابحثي في رفّك")} className="h-11 rounded-full ps-11" data-testid="input-search-products" />
              </div>
              <div className="space-y-10">
                {Object.entries(groups).map(([cat, ps]) => (
                  <section key={cat}>
                    <h2 className="font-display flex items-baseline gap-3 text-2xl text-primary">{cat}<span className="text-sm text-muted-foreground">{ps.length}</span></h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {ps.map((p) => (
                        <article key={p.id} className="lift group flex flex-col rounded-[1.4rem] border bg-card p-5" data-testid={`card-product-${p.id}`}>
                          <div className="flex items-start gap-4">
                            <div className="grid h-14 w-11 shrink-0 place-items-center rounded-t-full rounded-b-lg bg-gradient-to-b from-[#eacdd5] to-[#a373a3] font-display text-lg text-white">{(p.name[0] ?? "L").toUpperCase()}</div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs uppercase tracking-[.15em] text-[var(--rose)]">{p.brand || tr("No brand", "دون علامة")}</p>
                              <h3 className="font-display text-xl leading-tight text-primary">{p.name}</h3>
                            </div>
                          </div>
                          {p.ingredients && <p className="mt-4 line-clamp-2 text-xs text-muted-foreground">{p.ingredients}</p>}
                          <div className="mt-auto flex items-center justify-between pt-4">
                            {p.confirmed ? <span className="flex items-center gap-1 text-[11px] text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5 text-[var(--orchid)]" />{tr("Confirmed by you", "أكدتِه بنفسك")}</span> : <span className="text-[11px] text-muted-foreground">{tr("Not confirmed", "غير مؤكد")}</span>}
                            <div className="flex gap-1">
                              <button type="button" className="rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-primary" onClick={() => setMode({ edit: p })} aria-label={tr("Edit", "تعديل")} data-testid={`button-edit-product-${p.id}`}><Pencil className="h-4 w-4" /></button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <button type="button" className="rounded-full p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label={tr("Delete", "حذف")} data-testid={`button-delete-product-${p.id}`}><Trash2 className="h-4 w-4" /></button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-3xl">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="font-display text-2xl">{tr("Remove from your shelf?", "إزالة من رفّك؟")}</AlertDialogTitle>
                                    <AlertDialogDescription>{p.name}</AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel className="rounded-full">{tr("Keep", "إبقاء")}</AlertDialogCancel>
                                    <AlertDialogAction className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90" data-testid={`button-confirm-delete-product-${p.id}`}
                                      onClick={() => remove.mutate({ id: p.id }, { onSuccess: () => done(tr("Removed from shelf", "أُزيل من الرف")), onError: onErr })}>
                                      {tr("Remove", "إزالة")}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            </>
          )}
        </>
      )}

      <Dialog open={mode !== null} onOpenChange={(o) => { if (!o) { setMode(null); setReading(null); } }}>
        <DialogContent className="max-h-[92dvh] overflow-y-auto rounded-3xl sm:max-w-xl">
          {mode === "scan" && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-3xl text-primary">{tr("Read a label", "اقرئي ملصقًا")}</DialogTitle>
                <DialogDescription>{tr("Front is required, back is optional but helps with ingredients. You will review everything before saving.", "الواجهة مطلوبة، والخلف اختياري لكنه يساعد في المكونات. ستراجعين كل شيء قبل الحفظ.")}</DialogDescription>
              </DialogHeader>
              <div className="space-y-5">
                <PhotoInput value={front} onChange={setFront} label={tr("Front of the product", "واجهة المنتج")} testId="label-front" facing="environment" />
                <PhotoInput value={back} onChange={setBack} label={tr("Back label (optional)", "الملصق الخلفي (اختياري)")} testId="label-back" facing="environment" />
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-[#f8f0f3]/70 p-4 text-sm dark:bg-muted">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} data-testid="checkbox-consent-label" className="mt-1 h-4 w-4 accent-[#4b344b]" />
                  <span className="text-muted-foreground">{tr("I agree to send these label photos to OpenAI for one reading. Photos are not saved. This uses one monthly AI action.", "أوافق على إرسال صور الملصق إلى OpenAI لقراءة واحدة. لا تُحفظ الصور. يستخدم ذلك إجراءً شهريًا واحدًا.")}</span>
                </label>
                {scanErr && <ErrorCard message={scanErr} />}
                <Button className="h-11 w-full rounded-full" disabled={!front || !consent || read.isPending} onClick={doRead} data-testid="button-read-label">
                  <ScanText /> {read.isPending ? tr("Reading the label…", "جارٍ قراءة الملصق…") : tr("Read label", "اقرئي الملصق")}
                </Button>
              </div>
            </>
          )}
          {mode === "confirm" && reading && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-3xl text-primary">{tr("Check every detail", "راجعي كل التفاصيل")}</DialogTitle>
                <DialogDescription>{tr("This is a draft from your photo and may contain mistakes. Correct anything that doesn't match the label.", "هذه مسودة من صورتك وقد تحتوي أخطاء. صححي أي شيء لا يطابق الملصق.")}</DialogDescription>
              </DialogHeader>
              <ProductForm initial={reading.p} note={reading.note} pending={add.isPending} submitLabel={tr("Save to shelf", "حفظ في الرف")} onSubmit={(p) => add.mutate({ data: p }, { onSuccess: () => { setReviewOpen(true); done(tr("Added to your shelf", "أُضيف إلى رفّك")); }, onError: onErr })} />
            </>
          )}
          {mode === "manual" && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-3xl text-primary">{tr("Add a product", "أضيفي منتجًا")}</DialogTitle>
                <DialogDescription>{tr("Type what is on the label.", "اكتبي ما على الملصق.")}</DialogDescription>
              </DialogHeader>
              <ProductForm initial={BLANK} pending={add.isPending} submitLabel={tr("Save to shelf", "حفظ في الرف")} onSubmit={(p) => add.mutate({ data: p }, { onSuccess: () => { setReviewOpen(true); done(tr("Added to your shelf", "أُضيف إلى رفّك")); }, onError: onErr })} />
            </>
          )}
          {mode && typeof mode === "object" && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-3xl text-primary">{tr("Edit product", "تعديل المنتج")}</DialogTitle>
                <DialogDescription>{mode.edit.name}</DialogDescription>
              </DialogHeader>
              <ProductForm initial={mode.edit} pending={update.isPending} submitLabel={tr("Save changes", "حفظ التغييرات")} onSubmit={(p) => update.mutate({ id: mode.edit.id, data: p }, { onSuccess: () => done(tr("Product updated", "تم تحديث المنتج")), onError: onErr })} />
            </>
          )}
        </DialogContent>
      </Dialog>
      <ExperienceReview open={reviewOpen} onClose={() => setReviewOpen(false)} experience="Saved Products" />
    </Container>
  );
}
