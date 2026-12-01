import { useState } from "react";
import { useAuth } from "@clerk/react";
import { customFetch } from "@workspace/api-client-react";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiErrorMessage } from "@/lib/api-helpers";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ExperienceReview({ open, onClose, experience }: {
  open: boolean;
  onClose: () => void;
  experience: "Skin Analyses" | "Saved Products" | "Saved Looks" | "Overall Experience";
}) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      {open && <ReviewContent onClose={onClose} experience={experience} />}
    </Dialog>
  );
}

function ReviewContent({ onClose, experience }: Pick<Parameters<typeof ExperienceReview>[0], "onClose" | "experience">) {
  const { tr } = useI18n();
  const { getToken } = useAuth();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!rating || pending) return;
    setPending(true);
    setError("");
    try {
      const token = await getToken();
      if (!token) {
        setError(tr("Please sign in to rate your experience.", "سجّلي الدخول لتقييم تجربتك."));
        return;
      }
      await customFetch("/api/feedback", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: "review", subject: experience, rating }),
      });
      toast({ title: tr("Thanks for rating your experience", "شكرًا لتقييم تجربتك") });
      onClose();
    } catch (error) {
      setError(apiErrorMessage(error, tr));
    } finally {
      setPending(false);
    }
  };

  return (
    <DialogContent className="gap-5 overflow-hidden rounded-[1.75rem] border-[var(--rose)]/25 bg-card bg-[radial-gradient(ellipse_at_top,#d2a7c82b,transparent_65%)] px-5 py-7 text-center sm:max-w-md sm:px-8">
      <div className="space-y-2">
        <div className="mx-auto flex w-fit items-center gap-2 text-[var(--rose)]">
          <span className="w-5 border-t border-current opacity-40" aria-hidden="true" />
          <span className="font-display text-sm tracking-[.17em]">LUMÉRA</span>
          <span className="w-5 border-t border-current opacity-40" aria-hidden="true" />
        </div>
        <DialogTitle className="font-display text-3xl text-primary">{tr("How was your experience?", "كيف كانت تجربتك؟")}</DialogTitle>
        <DialogDescription>{tr("Choose a rating from 1 to 5.", "اختاري تقييمًا من ١ إلى ٥.")}</DialogDescription>
      </div>
      <fieldset className="group/rating flex justify-center gap-1 sm:gap-2" disabled={pending}>
        <legend className="sr-only">{tr("Rating", "التقييم")}</legend>
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} className="cursor-pointer rounded-xl has-[:disabled]:cursor-wait">
            <input type="radio" name="experience-rating" checked={rating === value}
              onChange={() => setRating(value)} className="peer sr-only"
              aria-label={tr(`${value} out of 5`, `${value} من ٥`)} />
            <span className="block rounded-xl p-2 transition-colors hover:bg-[#e9b953]/10 peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
              <Star aria-hidden="true" className={cn("h-7 w-7 text-[#a2731b] transition-colors dark:text-[#d8a445] sm:h-8 sm:w-8", value <= rating && "fill-[#efbd52] text-[#9b670c] dark:text-[#f5c965]")} />
            </span>
          </label>
        ))}
      </fieldset>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap justify-center gap-2 border-t border-border/70 pt-4">
        <Button type="button" className="rounded-full" disabled={!rating || pending} onClick={() => void submit()}>
          {pending ? tr("Sending…", "جارٍ الإرسال…") : tr("Submit rating", "إرسال التقييم")}
        </Button>
        <Button type="button" variant="outline" className="rounded-full" disabled={pending} onClick={onClose}>
          {tr("Later", "لاحقًا")}
        </Button>
        <Button asChild variant="ghost" className="rounded-full">
          <a href={`${import.meta.env.BASE_URL}settings#feedback`} onClick={onClose}>{tr("Feedback", "ملاحظات")}</a>
        </Button>
      </div>
    </DialogContent>
  );
}
