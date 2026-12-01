import type { QueryClient } from "@tanstack/react-query";
import {
  getGetBeautySummaryQueryKey,
  getListSkinAnalysesQueryKey,
  getListBeautyProductsQueryKey,
  getGetBeautyRoutineQueryKey,
  getGetBeautyRemindersQueryKey,
  getListMakeupLooksQueryKey,
  getGetBeautyRecommendationsQueryKey,
} from "@workspace/api-client-react";

type Tr = (en: string, ar: string) => string;

export function apiErrorMessage(e: unknown, tr: Tr): string {
  const err = (e ?? {}) as { status?: number; data?: unknown; message?: string };
  const data = err.data as { error?: unknown; message?: unknown } | null | undefined;
  let server = "";
  if (data && typeof data === "object") {
    if (typeof data.error === "string") server = data.error;
    else if (typeof data.message === "string") server = data.message;
  }
  const code = data && typeof data === "object" ? (data as { code?: unknown }).code : undefined;
  if (code === "RETAKE_PHOTO" || code === "RETAKE_LABEL")
    return server || (code === "RETAKE_PHOTO"
      ? tr("This photo could not be used. Please retake it in soft daylight, facing the camera, without filters.", "تعذّر استخدام هذه الصورة. يرجى إعادة التقاطها في ضوء نهاري هادئ ومواجهة الكاميرا ودون فلاتر.")
      : tr("The label could not be read. Please retake it closer, flat and in focus.", "تعذّرت قراءة الملصق. يرجى إعادة التصوير عن قرب وبوضوح."));
  if (code === "PROFILE_REQUIRED") return tr("Please complete your skin profile first.", "يرجى إكمال ملف بشرتك أولًا.");
  if (code === "CONSENT_REQUIRED") return tr("Please confirm consent before continuing.", "يرجى تأكيد الموافقة قبل المتابعة.");
  if (code === "AI_BUSY") return tr("The AI is busy right now. Nothing was counted, please try again shortly.", "الذكاء الاصطناعي مشغول الآن. لم يُحتسب شيء، حاولي بعد قليل.");
  if (code === "AI_LIMIT_REACHED" || err.status === 429)
    return tr("You have reached your monthly AI limit. They reset at the start of your next cycle.", "لقد استخدمتِ إجراءات الذكاء الاصطناعي لهذا الشهر. تتجدد مع بداية الدورة التالية.");
  if (err.status === 401) return tr("Please sign in to continue.", "يرجى تسجيل الدخول للمتابعة.");
  if (err.status === 429)
    return tr(
      "You have used this month's AI actions. They reset at the start of your next cycle.",
      "لقد استخدمتِ إجراءات الذكاء الاصطناعي لهذا الشهر. تتجدد مع بداية الدورة التالية.",
    );
  if (err.status === 413) return tr("That image is too large. Try a smaller photo.", "الصورة كبيرة جدًا. جرّبي صورة أصغر.");
  if (err.status === 503 || err.status === 502)
    return tr("The AI service is unavailable right now. Your action was not counted.", "خدمة الذكاء الاصطناعي غير متاحة الآن، ولم يُحتسب هذا الإجراء.");
  if (server) return server;
  return tr("Something went wrong. Please try again.", "حدث خطأ ما. يرجى المحاولة مرة أخرى.");
}

export function isRetake(e: unknown) {
  const d = (e as { data?: { code?: unknown } } | null)?.data;
  return !!d && typeof d === "object" && (d.code === "RETAKE_PHOTO" || d.code === "RETAKE_LABEL");
}

export function invalidateBeauty(qc: QueryClient, which: Array<"summary" | "analyses" | "products" | "routine" | "reminders" | "looks" | "recommendations">) {
  const map = {
    summary: getGetBeautySummaryQueryKey(),
    analyses: getListSkinAnalysesQueryKey(),
    products: getListBeautyProductsQueryKey(),
    routine: getGetBeautyRoutineQueryKey(),
    reminders: getGetBeautyRemindersQueryKey(),
    looks: getListMakeupLooksQueryKey(),
    recommendations: getGetBeautyRecommendationsQueryKey(),
  };
  // Catalog options are derived from profile + routine; any routine/summary change must drop them.
  const all = new Set(which);
  if (all.has("routine") || all.has("summary")) all.add("recommendations");
  for (const w of all) void qc.invalidateQueries({ queryKey: map[w] });
}
