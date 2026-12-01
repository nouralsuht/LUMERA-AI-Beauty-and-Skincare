import { ExperienceReview } from "@/components/experience-review";
import { clearLookPreviews } from "@/lib/look-settings";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocation } from "wouter";
import { useAuth, useClerk, useUser  } from "@clerk/react";
import { customFetch } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, CalendarPlus, Palette, Droplets, ShieldCheck, MessageSquare, Trash2, UserX, Languages, Mail, AlarmClock, Sun, Moon, Settings2 } from "lucide-react";
import { useGetBeautyReminders, getGetBeautyRemindersQueryKey, useSaveBeautyReminders, useDeleteBeautyData, type ReminderSettings } from "@workspace/api-client-react";
import { Container } from "@/components/shell";
import { ThemeChooser } from "@/components/theme-toggle";
import { SignInPrompt, Skel, ErrorCard } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { apiErrorMessage, invalidateBeauty } from "@/lib/api-helpers";
import { buildIcs, reminderDays } from "@/lib/reminders";

const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

export default function Settings() {
  const [reviewOpen, setReviewOpen] = useState(false);
  const { tr, lang, setLang } = useI18n();
  const { isSignedIn, user } = useUser();
  const { getToken } = useAuth();
  const { signOut } = useClerk();
  const [, setLocation] = useLocation();
  const qc = useQueryClient();
  const { toast } = useToast();
  const rem = useGetBeautyReminders({ query: { enabled: !!isSignedIn, queryKey: getGetBeautyRemindersQueryKey() } });
  const save = useSaveBeautyReminders();
  const wipe = useDeleteBeautyData();
  const [r, setR] = useState<ReminderSettings>({ enabled: false, morningTime: "07:30", eveningTime: "21:30", waterEnabled: false, waterInterval: 120, timezone: tz() });
  const inited = useRef(false);
  const [perm, setPerm] = useState<string>(typeof Notification !== "undefined" ? Notification.permission : "unsupported");
  const [confirmText, setConfirmText] = useState("");
  const [accountText, setAccountText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (rem.data && !inited.current) {
      inited.current = true;
      setR({ ...rem.data, timezone: rem.data.timezone || tz() });
    }
  }, [rem.data]);

  const set = <K extends keyof ReminderSettings>(k: K, v: ReminderSettings[K]) => setR((o) => ({ ...o, [k]: v }));
  const intervalOk = r.waterInterval >= 30 && r.waterInterval <= 480;

  const onSave = () => {
    if (!intervalOk) return;
    save.mutate({ data: { ...r, timezone: tz() } }, {
      onSuccess: (d) => { qc.setQueryData(getGetBeautyRemindersQueryKey(), d); toast({ title: tr("Reminders saved", "تم حفظ التذكيرات") }); },
      onError: (e) => toast({ title: apiErrorMessage(e, tr), variant: "destructive" }),
    });
  };
  const [sendingFeedback, setSendingFeedback] = useState(false);


  const submitFeedback = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sendingFeedback) return;

    const form = event.currentTarget;
    const fields = new FormData(form);
    const subject = String(fields.get("subject") ?? "").trim();
    const message = String(fields.get("message") ?? "").trim();
    if (!subject || !message) {
      toast({ title: tr("Enter a subject and a message.", "اكتبي عنوانًا ونصًا للملاحظة."), variant: "destructive" });
      return;
    }

    setSendingFeedback(true);
    try {
      const token = await getToken();
      if (!token) {
        toast({ title: tr("Please sign in to send feedback.", "سجّلي الدخول لإرسال الملاحظة.") });
        return;
      }

      await customFetch("/api/feedback", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: fields.get("type"), subject, message }),
      });
      form.reset();

      toast({ title: tr("Feedback sent", "تم إرسال ملاحظتك") });
    } catch (error) {
      toast({ title: apiErrorMessage(error, tr), variant: "destructive" });
    } finally {
      setSendingFeedback(false);
    }
  };

  const askPermission = async () => {
   
    if (typeof Notification === "undefined") return;
    setPerm(await Notification.requestPermission());
  };

  const downloadIcs = () => {
    const ics = buildIcs({ ...r, timezone: tz() }, { morning: tr("LUMÉRA morning routine", "روتين LUMÉRA الصباحي"), evening: tr("LUMÉRA evening routine", "روتين LUMÉRA المسائي"), water: tr("Drink some water", "اشربي بعض الماء") });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "lumera-reminders.ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const confirmWord = tr("DELETE", "حذف");

  const sections = [
    { id: "reminders", label: tr("Reminders", "التذكيرات"), Icon: AlarmClock },
    { id: "appearance", label: tr("Appearance", "المظهر"), Icon: Palette },
    { id: "language", label: tr("Language", "اللغة"), Icon: Languages },
    { id: "feedback", label: tr("Feedback", "الملاحظات"), Icon: MessageSquare },
    { id: "privacy", label: tr("Privacy", "الخصوصية"), Icon: ShieldCheck },
    ...(isSignedIn ? [{ id: "delete-data", label: tr("Delete data", "حذف البيانات"), Icon: Trash2 }] : []),
  ];

  return (
    <Container className="max-w-6xl">
      <header className="mb-6 rounded-[2rem] border border-[var(--rose)]/25 bg-gradient-to-br from-[var(--rose)]/15 via-card to-[var(--orchid)]/15 px-6 py-7 sm:px-9 sm:py-9">
        <div className="flex items-center gap-3">
          <Settings2 className="h-6 w-6 text-[var(--rose)]" aria-hidden="true" />
          <h1 className="font-display text-4xl leading-tight text-primary sm:text-5xl">{tr("Settings", "الإعدادات")}</h1>
        </div>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{tr("Manage your routine, preferences, and account data.", "تحكّمي بروتينك وتفضيلاتك وبيانات حسابك.")}</p>
      </header>
      <div className="grid items-start gap-5 md:grid-cols-[12rem_minmax(0,1fr)] lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label={tr("Settings sections", "أقسام الإعدادات")} className="grid grid-cols-2 gap-1 rounded-2xl border bg-card p-2 sm:grid-cols-3 md:sticky md:top-24 md:grid-cols-1">
          {sections.map(({ id, label, Icon }) => (
            <a key={id} href={"#" + id} className="flex min-h-10 items-center gap-2 rounded-xl px-3 py-2 text-sm text-primary transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary">
              <Icon className="h-4 w-4 shrink-0 text-[var(--rose)]" aria-hidden="true" />{label}
            </a>
          ))}
        </nav>
        <div className="min-w-0 space-y-5">
        <section id="reminders" className="scroll-mt-24 rounded-[1.4rem] border bg-card p-5 sm:p-7 shadow-sm">
          <h2 className="font-display flex items-center gap-3 text-2xl text-primary"><Bell className="h-5 w-5 text-[var(--rose)]" />{tr("Reminders", "التذكيرات")}</h2>
          {!isSignedIn ? <div className="mt-5"><SignInPrompt compact /></div> : rem.isLoading ? <Skel className="mt-5 h-48" /> : rem.error ? <div className="mt-5"><ErrorCard message={apiErrorMessage(rem.error, tr)} onRetry={() => void rem.refetch()} /></div> : (
            <div className="mt-6 space-y-6">
              <div className="overflow-hidden rounded-3xl border bg-background/60">
                <label className="flex items-center justify-between gap-4 border-b px-4 py-4 sm:px-5">
                  <span className="flex items-center gap-3 text-sm font-medium text-primary"><AlarmClock className="h-5 w-5 text-[var(--rose)]" />{tr("Routine alarm", "منبّه الروتين")}</span>
                  <Switch checked={r.enabled} onCheckedChange={(v) => set("enabled", v)} data-testid="switch-reminders" />
                </label>
                <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
                  <label className="min-w-0 rounded-2xl border border-[var(--champagne)]/30 bg-[var(--champagne)]/10 p-3 text-primary sm:p-4">
                    <span className="flex items-center gap-2 text-sm font-medium"><Sun className="h-4 w-4 text-[var(--champagne)]" />{tr("Morning", "الصباح")}</span>
                    <Input type="time" dir="ltr" value={r.morningTime} onChange={(e) => set("morningTime", e.target.value)} className="mt-2 h-auto border-0 bg-transparent px-0 py-1 text-2xl font-medium tabular-nums shadow-none md:text-3xl dark:bg-transparent" data-testid="input-morning-time" />
                  </label>
                  <label className="min-w-0 rounded-2xl border border-[var(--orchid)]/30 bg-[var(--orchid)]/10 p-3 text-primary sm:p-4">
                    <span className="flex items-center gap-2 text-sm font-medium"><Moon className="h-4 w-4 text-[var(--orchid)]" />{tr("Evening", "المساء")}</span>
                    <Input type="time" dir="ltr" value={r.eveningTime} onChange={(e) => set("eveningTime", e.target.value)} className="mt-2 h-auto border-0 bg-transparent px-0 py-1 text-2xl font-medium tabular-nums shadow-none md:text-3xl dark:bg-transparent" data-testid="input-evening-time" />
                  </label>
                </div>
                <fieldset className="min-w-0 px-4 pb-5 sm:px-5">
                  <legend className="mb-2 text-sm font-medium text-primary">{tr("Repeat on", "أيام التكرار")}</legend>
                  <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
                    {[
                      [7, "Sun", "الأحد"], [1, "Mon", "الاثنين"], [2, "Tue", "الثلاثاء"],
                      [3, "Wed", "الأربعاء"], [4, "Thu", "الخميس"], [5, "Fri", "الجمعة"], [6, "Sat", "السبت"],
                    ].map(([day, en, ar]) => {
                      const selected = reminderDays(r).includes(Number(day));
                      return (
                        <button type="button" key={day} aria-pressed={selected}
                          onClick={() => {
                            const days = reminderDays(r);
                            set("days", selected ? days.filter((value) => value !== day) : [...days, Number(day)].sort((a, b) => a - b));
                          }}
                          className="min-h-9 rounded-xl border px-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                          {tr(String(en), String(ar))}
                        </button>
                      );
                    })}
                  </div>
                  {!reminderDays(r).length && <p className="mt-2 text-xs text-destructive" role="status">{tr("Choose at least one day.", "اختاري يومًا واحدًا على الأقل.")}</p>}
                </fieldset>
              </div>
              <div className="rounded-2xl border p-4">
                <label className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-sm text-primary"><Droplets className="h-4 w-4 text-[var(--orchid)]" />{tr("Water reminders between morning and evening", "تذكير بالماء بين الصباح والمساء")}</span>
                  <Switch checked={r.waterEnabled} onCheckedChange={(v) => set("waterEnabled", v)} data-testid="switch-water" />
                </label>
                {r.waterEnabled && (
                  <label className="mt-4 block text-sm text-primary">{tr("Every (minutes, 30 to 480)", "كل (دقائق، من 30 إلى 480)")}
                    <Input type="number" min={30} max={480} step={15} value={r.waterInterval} onChange={(e) => set("waterInterval", Number(e.target.value))} className="mt-1.5 max-w-[160px] rounded-xl" data-testid="input-water-interval" aria-invalid={!intervalOk} />
                    {!intervalOk && <span className="mt-1 block text-xs text-destructive">{tr("Choose between 30 and 480 minutes.", "اختاري بين 30 و480 دقيقة.")}</span>}
                  </label>
                )}
              </div>
              <p className="text-xs text-muted-foreground">{tr("Time zone", "المنطقة الزمنية")}: {tz()}</p>
              <div className="border-t border-border pt-4">
                <label className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2 text-sm text-primary"><Mail className="h-4 w-4 text-[var(--rose)]" aria-hidden />{tr("Email routine reminders", "تذكيرات الروتين بالبريد الإلكتروني")}</span>
                  <Switch checked={r.emailEnabled ?? false} onCheckedChange={(v) => set("emailEnabled", v)} />
                </label>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button className="rounded-full" onClick={onSave} disabled={save.isPending || !intervalOk || !reminderDays(r).length || !r.morningTime || !r.eveningTime} data-testid="button-save-reminders">{save.isPending ? tr("Saving…", "جارٍ الحفظ…") : tr("Save reminders", "حفظ التذكيرات")}</Button>
                <Button variant="outline" className="rounded-full" onClick={downloadIcs} disabled={!reminderDays(r).length || !r.morningTime || !r.eveningTime} data-testid="button-download-ics"><CalendarPlus />{tr("Add to calendar (.ics)", "إضافة للتقويم (.ics)")}</Button>
                {perm === "default" && <Button variant="ghost" className="rounded-full" onClick={() => void askPermission()} data-testid="button-notification-permission"><Bell />{tr("Allow browser notifications", "السماح بإشعارات المتصفح")}</Button>}
              </div>
              {perm === "denied" && <p className="text-xs text-muted-foreground">{tr("Browser notifications are blocked, so reminders will appear inside the app instead.", "إشعارات المتصفح محظورة، لذا ستظهر التذكيرات داخل التطبيق.")}</p>}
              {perm === "granted" && <p className="text-xs text-muted-foreground">{tr("Browser notifications allowed.", "تم السماح بإشعارات المتصفح.")}</p>}
            </div>
          )}
        </section>

        <div className="grid gap-5 lg:grid-cols-2">

        <section id="appearance" className="scroll-mt-24 rounded-[1.4rem] border bg-card p-5 sm:p-7 shadow-sm" data-testid="section-appearance">
          <h2 className="font-display flex items-center gap-3 text-2xl text-primary"><Palette className="h-5 w-5 text-[var(--rose)]" />{tr("Appearance", "المظهر")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{tr("Light, dark, or follow your device. Saved on this browser.", "فاتح أو داكن أو حسب إعداد جهازك. يُحفظ في هذا المتصفح.")}</p>
          <ThemeChooser />
        </section>

        <section id="language" className="scroll-mt-24 rounded-[1.4rem] border bg-card p-5 sm:p-7 shadow-sm">
          <h2 className="font-display flex items-center gap-3 text-2xl text-primary"><Languages className="h-5 w-5 text-[var(--rose)]" />{tr("Language", "اللغة")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{tr("Also used for AI answers you request.", "تُستخدم أيضًا لإجابات الذكاء الاصطناعي.")}</p>
          <div className="mt-4 inline-flex rounded-full border p-1">
            {(["en", "ar"] as const).map((l) => (
              <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l} data-testid={`button-lang-${l}`} className={`rounded-full px-5 py-2 text-sm transition ${lang === l ? "bg-primary text-primary-foreground" : "text-primary"}`}>{l === "en" ? "English" : "العربية"}</button>
            ))}
          </div>
        </section>

        </div>

        <section id="feedback" className="scroll-mt-24 rounded-[1.4rem] border bg-card p-5 sm:p-7 shadow-sm">
          <h2 className="font-display flex items-center gap-3 text-2xl text-primary">
            <MessageSquare className="h-5 w-5 text-[var(--rose)]" aria-hidden="true" />
            {tr("Feedback", "ملاحظاتك")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {tr("Report a problem or suggest an improvement.", "بلّغي عن مشكلة أو اقترحي تحسينًا.")}
          </p>
          {!isSignedIn ? <div className="mt-5"><SignInPrompt compact /></div> : (
            <form className="mt-5" onSubmit={submitFeedback}>
              <fieldset disabled={sendingFeedback} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
                  <label className="block space-y-1 text-sm font-medium text-primary">
                    {tr("Type", "النوع")}
                    <select name="type" className="block h-10 w-full rounded-xl border border-input bg-background px-3">
                      <option value="suggestion">{tr("Suggestion", "اقتراح")}</option>
                      <option value="bug">{tr("Report a problem", "بلاغ عن مشكلة")}</option>
                    </select>
                  </label>
                  <label className="block space-y-1 text-sm font-medium text-primary">
                    {tr("Subject", "العنوان")}
                    <Input name="subject" maxLength={150} required className="rounded-xl bg-background" />
                  </label>
                </div>
                <label className="block space-y-1 text-sm font-medium text-primary">
                  {tr("Message", "التفاصيل")}
                  <Textarea name="message" rows={4} maxLength={3000} required className="rounded-xl bg-background" />
                </label>
                <Button type="submit" className="rounded-full">
                  {sendingFeedback ? tr("Sending…", "جارٍ الإرسال…") : tr("Send feedback", "إرسال الملاحظة")}
                </Button>
                <Button type="button" variant="ghost" className="rounded-full" onClick={() => setReviewOpen(true)}>
                  {tr("Rate your experience", "قيّمي تجربتك")}
                </Button>
              </fieldset>
            </form>
          )}
        </section>

        <section id="privacy" className="scroll-mt-24 rounded-[1.4rem] border bg-card p-5 sm:p-7 shadow-sm">
          <h2 className="font-display flex items-center gap-3 text-2xl text-primary"><ShieldCheck className="h-5 w-5 text-[var(--rose)]" />{tr("Privacy", "الخصوصية")}</h2>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
            <li>{tr("Photos for skin or label readings are compressed on your device, sent to OpenAI only when you consent, and never stored by LUMÉRA.", "تُضغط صور البشرة أو الملصقات على جهازك وتُرسل إلى OpenAI فقط بموافقتك، ولا تحفظها LUMÉRA أبدًا.")}</li>
            <li>{tr("The makeup studio runs fully on your device. Camera frames and photos never leave it. Only the colors of looks you choose to save are stored.", "يعمل استوديو المكياج بالكامل على جهازك. لا تغادره الصور أو إطارات الكاميرا. تُحفظ فقط ألوان الإطلالات التي تختارين حفظها.")}</li>
            <li>{tr("We store your answers, shelf, reading text, routine, reminder settings and saved look colors.", "نحفظ إجاباتك ورفّك ونص القراءات والروتين وإعدادات التذكير وألوان الإطلالات.")}</li>
            <li>{tr("LUMÉRA offers cosmetic guidance, not medical diagnosis.", "تقدم LUMÉRA إرشادات تجميلية وليست تشخيصًا طبيًا.")}</li>
          </ul>
        </section>

        {isSignedIn && (
          <section id="delete-data" className="scroll-mt-24 rounded-[1.4rem] border border-destructive/25 bg-card p-5 sm:p-7">
            <h2 className="font-display text-2xl text-destructive">{tr("Delete data", "حذف البيانات")}</h2>
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              <div className="rounded-2xl border p-5">
                <Trash2 className="h-5 w-5 text-destructive" />
                <h3 className="mt-3 font-medium text-primary">{tr("Delete my beauty data", "حذف بيانات الجمال")}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tr("Removes your profile, readings, shelf, routine, reminders and saved looks. Your account stays, and this month's AI usage is not reset.", "يحذف ملفك وقراءاتك ورفّك وروتينك وتذكيراتك وإطلالاتك. يبقى حسابك، ولا يُعاد ضبط استخدام هذا الشهر.")}</p>
                <AlertDialog onOpenChange={() => setConfirmText("")}>
                  <AlertDialogTrigger asChild><Button variant="outline" className="mt-4 rounded-full border-destructive/40 text-destructive" data-testid="button-delete-data">{tr("Delete beauty data", "حذف بيانات الجمال")}</Button></AlertDialogTrigger>
                  <AlertDialogContent className="rounded-3xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display text-2xl">{tr("Delete all beauty data?", "حذف كل بيانات الجمال؟")}</AlertDialogTitle>
                      <AlertDialogDescription>{tr(`This cannot be undone. AI usage this month is not reset and your sign-in account remains. Type ${confirmWord} to confirm.`, `لا يمكن التراجع. لا يُعاد ضبط الاستخدام ويبقى حسابك. اكتبي ${confirmWord} للتأكيد.`)}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <Input value={confirmText} onChange={(e) => setConfirmText(e.target.value)} className="rounded-xl" data-testid="input-confirm-delete-data" />
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full">{tr("Cancel", "إلغاء")}</AlertDialogCancel>
                      <AlertDialogAction disabled={confirmText.trim() !== confirmWord || wipe.isPending} className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90" data-testid="button-confirm-delete-data"
                        onClick={() => wipe.mutate(undefined, {
                          onSuccess: () => { if (user) clearLookPreviews(user.id); inited.current = false; invalidateBeauty(qc, ["summary", "analyses", "products", "routine", "reminders", "looks"]); toast({ title: tr("Your beauty data was deleted", "تم حذف بيانات الجمال") }); },
                          onError: (e) => toast({ title: apiErrorMessage(e, tr), variant: "destructive" }),
                        })}>
                        {tr("Delete permanently", "حذف نهائي")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
              <div className="rounded-2xl border p-5">
                <UserX className="h-5 w-5 text-destructive" />
                <h3 className="mt-3 font-medium text-primary">{tr("Delete my account", "حذف حسابي")}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{tr("Deletes your beauty data first, then your sign-in account. You will be signed out.", "يحذف بيانات الجمال أولًا ثم حساب الدخول، وسيتم تسجيل خروجك.")}</p>
                <AlertDialog onOpenChange={() => setAccountText("")}>
                  <AlertDialogTrigger asChild><Button variant="outline" className="mt-4 rounded-full border-destructive/40 text-destructive" data-testid="button-delete-account">{tr("Delete account", "حذف الحساب")}</Button></AlertDialogTrigger>
                  <AlertDialogContent className="rounded-3xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle className="font-display text-2xl">{tr("Delete your account?", "حذف حسابك؟")}</AlertDialogTitle>
                      <AlertDialogDescription>{tr(`Everything will be removed and cannot be recovered. Type ${confirmWord} to confirm.`, `سيُحذف كل شيء ولا يمكن استعادته. اكتبي ${confirmWord} للتأكيد.`)}</AlertDialogDescription>
                    </AlertDialogHeader>
                    <Input value={accountText} onChange={(e) => setAccountText(e.target.value)} className="rounded-xl" data-testid="input-confirm-delete-account" />
                    <AlertDialogFooter>
                      <AlertDialogCancel className="rounded-full">{tr("Cancel", "إلغاء")}</AlertDialogCancel>
                      <AlertDialogAction disabled={accountText.trim() !== confirmWord || deletingAccount} className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90" data-testid="button-confirm-delete-account"
                        onClick={async () => {
                          setDeletingAccount(true);
                          try {
                            await wipe.mutateAsync(undefined);
                            await user?.delete();
                            qc.clear();
                            await signOut({ redirectUrl: basePath || "/" });
                            setLocation("/");
                          } catch (e) {
                            toast({ title: apiErrorMessage(e, tr), description: tr("Some services may require you to sign in again before deleting your account.", "قد يُطلب منكِ تسجيل الدخول مجددًا قبل حذف الحساب."), variant: "destructive" });
                          } finally {
                            setDeletingAccount(false);
                          }
                        }}>
                        {tr("Delete account", "حذف الحساب")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </section>
        )}
      </div>
      </div>
      <ExperienceReview open={reviewOpen} onClose={() => setReviewOpen(false)} experience="Overall Experience" />
    </Container>
  );
}
