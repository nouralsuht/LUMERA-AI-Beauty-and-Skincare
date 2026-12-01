import { useEffect, useRef, useState } from "react";
import { Camera, ImageUp, X, Aperture } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";
import { fileToJpeg, sourceToJpeg } from "@/lib/image";

/** Camera capture that only asks permission on explicit click and always stops tracks. */
export function CameraCapture({ onCapture, onClose, facing = "user" }: { onCapture: (dataUrl: string) => void; onClose: () => void; facing?: "user" | "environment" }) {
  const { tr } = useI18n();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<"idle" | "starting" | "live" | "error">("idle");
  const [error, setError] = useState("");

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };
  useEffect(() => stop, []);

  const start = async () => {
    setState("starting");
    setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setState("live");
    } catch (e) {
      stop();
      setState("error");
      setError(
        (e as Error).name === "NotAllowedError"
          ? tr("Camera permission was declined. You can upload a photo instead.", "تم رفض إذن الكاميرا. يمكنكِ رفع صورة بدلًا من ذلك.")
          : tr("The camera could not be started on this device.", "تعذّر تشغيل الكاميرا على هذا الجهاز."),
      );
    }
  };

  const capture = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const url = sourceToJpeg(v, v.videoWidth, v.videoHeight);
    stop();
    onCapture(url);
  };

  return (
    <div className="rounded-2xl border bg-[var(--aubergine)] p-3 text-[#fcfaf8]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-black/40">
        <video ref={videoRef} playsInline muted className={`h-full w-full object-cover ${facing === "user" ? "-scale-x-100" : ""} ${state === "live" ? "" : "hidden"}`} />
        {state !== "live" && (
          <div className="absolute inset-0 grid place-items-center p-6 text-center text-sm text-[#eacdd5]">
            {state === "error" ? error : tr("Your camera stays off until you press start.", "تبقى الكاميرا مطفأة حتى تضغطي على البدء.")}
          </div>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {state !== "live" ? (
          <Button type="button" size="sm" className="rounded-full bg-[#eacdd5] text-[#4b344b] hover:bg-white" onClick={start} disabled={state === "starting"} data-testid="button-start-camera">
            <Camera /> {state === "starting" ? tr("Starting…", "جارٍ التشغيل…") : tr("Start camera", "تشغيل الكاميرا")}
          </Button>
        ) : (
          <Button type="button" size="sm" className="rounded-full bg-[#eacdd5] text-[#4b344b] hover:bg-white" onClick={capture} data-testid="button-capture">
            <Aperture /> {tr("Capture", "التقاط")}
          </Button>
        )}
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="rounded-full text-[#eacdd5] hover:bg-white/10 hover:text-white"
          onClick={() => {
            stop();
            onClose();
          }}
          data-testid="button-close-camera"
        >
          <X /> {tr("Close camera", "إغلاق الكاميرا")}
        </Button>
      </div>
    </div>
  );
}

export function PhotoInput({ value, onChange, label, testId, facing = "user" }: { value: string | null; onChange: (v: string | null) => void; label: string; testId: string; facing?: "user" | "environment" }) {
  const { tr } = useI18n();
  const [camera, setCamera] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const pick = async (f: File | undefined) => {
    if (!f) return;
    setError("");
    try {
      onChange(await fileToJpeg(f));
    } catch {
      setError(tr("Choose a JPG, PNG or WebP image up to 15 MB.", "اختاري صورة JPG أو PNG أو WebP حتى 15 ميغابايت."));
    }
  };

  if (camera) return <CameraCapture facing={facing} onClose={() => setCamera(false)} onCapture={(u) => { onChange(u); setCamera(false); }} />;

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-primary">{label}</p>
      {value ? (
        <div className="relative overflow-hidden rounded-2xl border">
          <img src={value} alt={label} className="max-h-72 w-full object-cover" data-testid={`img-${testId}`} />
          <button type="button" onClick={() => onChange(null)} data-testid={`button-remove-${testId}`} className="absolute end-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[#fcfaf8]/90 text-primary shadow">
            <X className="h-4 w-4" />
            <span className="sr-only">{tr("Remove photo", "إزالة الصورة")}</span>
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => inputRef.current?.click()} data-testid={`button-upload-${testId}`} className="lift flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#d9bccb] bg-[#f8f0f3]/60 px-4 py-8 text-sm text-primary dark:bg-muted">
            <ImageUp className="h-5 w-5 text-[var(--rose)]" /> {tr("Upload a photo", "رفع صورة")}
          </button>
          <button type="button" onClick={() => setCamera(true)} data-testid={`button-camera-${testId}`} className="lift flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#d9bccb] bg-[#f8f0f3]/60 px-4 py-8 text-sm text-primary dark:bg-muted">
            <Camera className="h-5 w-5 text-[var(--rose)]" /> {tr("Use camera", "استخدام الكاميرا")}
          </button>
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function AiConsent({ checked, onChange, withPhoto = true, savesPhoto = false, testId }: { checked: boolean; onChange: (v: boolean) => void; withPhoto?: boolean; savesPhoto?: boolean; testId: string }) {
  const { tr } = useI18n();
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border bg-[#f8f0f3]/70 p-4 text-sm leading-relaxed dark:bg-muted">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} data-testid={`checkbox-consent-${testId}`} className="mt-1 h-4 w-4 accent-[#4b344b]" />
      <span className="text-muted-foreground">
        {savesPhoto
          ? tr(
              "I agree to send this photo and my answers to the AI provider. LUMERA saves the photo with successful readings in my account. I can delete both from my history. This uses one monthly AI action.",
              "أوافق على إرسال الصورة وإجاباتي إلى مزوّد الذكاء الاصطناعي. يحفظ التطبيق الصورة مع التحليل الناجح في حسابي، ويمكنني حذفهما من السجل. يستخدم التحليل محاولة واحدة من رصيدي الشهري.",
            )
          : withPhoto
          ? tr(
              "I agree to send this photo and my answers to OpenAI for this one request. LUMÉRA does not save the photo. Results are cosmetic observations, not a medical diagnosis, and uses one of my monthly AI actions.",
              "أوافق على إرسال هذه الصورة وإجاباتي إلى OpenAI لهذا الطلب فقط. لا تحفظ LUMÉRA الصورة. النتائج ملاحظات تجميلية وليست تشخيصًا طبيًا، وتستخدم إجراءً واحدًا من إجراءاتي الشهرية.",
            )
          : tr(
              "I agree to send my profile, shelf and latest analysis text to OpenAI to generate this routine. This uses one of my monthly AI actions and is not medical advice.",
              "أوافق على إرسال ملفي ورفّي ونص آخر تحليل إلى OpenAI لإنشاء هذا الروتين. يستخدم ذلك إجراءً واحدًا من إجراءاتي الشهرية وليس نصيحة طبية.",
            )}
      </span>
    </label>
  );
}
