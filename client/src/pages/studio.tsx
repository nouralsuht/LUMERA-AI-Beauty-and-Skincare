import { ExperienceReview } from "@/components/experience-review";
import { useCallback, useEffect, useRef, useState } from "react";
import { useUser } from "@clerk/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, ImageUp, Download, SplitSquareHorizontal, X, Save, Pencil, Eraser, Trash2, Lock, ScanFace, Sparkle, Aperture, RotateCcw } from "lucide-react";
import { customFetch, type LookInput, type MakeupLook, useListMakeupLooks, getListMakeupLooksQueryKey, useSaveMakeupLook, useDeleteMakeupLook } from "@workspace/api-client-react";
import { Container } from "@/components/shell";
import { PageHeader, SignInPrompt, Skel } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { ControlGroup, ShadeRow, StylePicker, EXTRA_SHADES, type Shade } from "@/components/studio-controls";
import { EFFECT_INTENSITY, EXTRA_DEFAULTS, lookPreviewKey, normalizeLook, presetIntensities, roundedStrengths, type LookSettings } from "@/lib/look-settings";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { apiErrorMessage, invalidateBeauty } from "@/lib/api-helpers";
import { ACCEPTED, loadImage, downloadDataUrl, sourceToJpeg } from "@/lib/image";
import { detectImage, drawScene, getLandmarker, FaceError, type BrushEffect, type MakeupBrushes, type Mesh, type FaceErrorCode } from "@/lib/face";
import { cn } from "@/lib/utils";

const PRESETS: Record<string, [string, string, string]> = {
  natural: ["#ac6371", "#d99498", "#9f7d72"],
  rose: ["#be526f", "#dc8295", "#b98095"],
  bold: ["#b82246", "#ca6b82", "#9b527f"],
  smokey: ["#99586a", "#b77e8b", "#51435f"],
};
const SHADES: Record<"lip" | "blush" | "eye", Shade[]> = {
  lip: [{ hex: "#ac6371", en: "Mauve", ar: "موف" }, { hex: "#b82246", en: "Crimson", ar: "قرمزي" }, { hex: "#be526f", en: "Rosewood", ar: "خشب الورد" }, { hex: "#8c3045", en: "Berry", ar: "توتي" }, { hex: "#d67b63", en: "Coral", ar: "مرجاني" }, { hex: "#6c3547", en: "Plum", ar: "برقوقي" }],
  blush: [{ hex: "#d99498", en: "Petal", ar: "بتلة" }, { hex: "#d67686", en: "Pink", ar: "وردي" }, { hex: "#e89b76", en: "Peach", ar: "خوخي" }, { hex: "#c45974", en: "Raspberry", ar: "توت العليق" }, { hex: "#ae5b6b", en: "Dusty Rose", ar: "وردي مغبر" }, { hex: "#c8764b", en: "Terracotta", ar: "تيراكوتا" }],
  eye: [{ hex: "#9f7d72", en: "Taupe", ar: "توبي" }, { hex: "#51435f", en: "Smoke", ar: "دخاني" }, { hex: "#b98095", en: "Lilac Rose", ar: "ليلكي وردي" }, { hex: "#a47743", en: "Bronze", ar: "برونزي" }, { hex: "#527c76", en: "Teal", ar: "أزرق مخضر" }, { hex: "#694b9a", en: "Violet", ar: "بنفسجي" }],
};

type Status = "empty" | "loading" | "detecting" | "ready" | FaceErrorCode | "camera-error";

export default function Studio() {
  const [reviewOpen, setReviewOpen] = useState(false);
  const { tr } = useI18n();
  const { isSignedIn, user } = useUser();
  const qc = useQueryClient();
  const { toast } = useToast();
  const looks = useListMakeupLooks({ query: { enabled: !!isSignedIn, queryKey: getListMakeupLooksQueryKey() } });
  const saveLook = useSaveMakeupLook();
  const delLook = useDeleteMakeupLook();

  const initialPreset = (() => {
    const q = new URLSearchParams(window.location.search).get("look");
    return q && PRESETS[q] ? q : "natural";
  })();
  const [preset, setPreset] = useState<string | null>(initialPreset);
  const [look, setLook] = useState<LookSettings>(() => {
    const [l, b, e] = PRESETS[initialPreset];
    return normalizeLook({ lipColor: l, blushColor: b, eyeColor: e, intensity: 0.65, lipEnabled: true, blushEnabled: true, eyeEnabled: true });
  });
  const [mode, setMode] = useState<"none" | "photo" | "live">("none");
  const [status, setStatus] = useState<Status>("empty");
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [mesh, setMesh] = useState<Mesh | null>(null);
  const [compare, setCompare] = useState(false);
  const [painting, setPainting] = useState<BrushEffect | null>(null);
  const [brushes, setBrushes] = useState<MakeupBrushes>({});
  const [brushSizes, setBrushSizes] = useState({ foundation: 7, blush: 7 });
  const [eraserSizes, setEraserSizes] = useState({ foundation: 7, blush: 7 });
  const [erasing, setErasing] = useState(false);
  const [split, setSplit] = useState(50);
  const [liveFaces, setLiveFaces] = useState<number | null>(null);
  const [lookName, setLookName] = useState("");
  const [editingLookId, setEditingLookId] = useState<number | null>(null);
  const updateLook = useMutation({
    mutationFn: ({ id, data }: { id: number; data: LookInput }) =>
      customFetch<MakeupLook>(`/api/beauty/looks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  });
  const savingLook = saveLook.isPending || updateLook.isPending;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const tokenRef = useRef(0);
  const lookRef = useRef(look);
  lookRef.current = look;
  const splitRef = useRef<number | null>(null);
  // Live canvas is CSS-mirrored, so invert the split: After sits visually left, Before right, divider at slider position.
  splitRef.current = compare ? (mode === "live" ? 1 - split / 100 : split / 100) : null;

  const stopCamera = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);
  useEffect(() => stopCamera, [stopCamera]);

  const [undoHistory, setUndoHistory] = useState<{ look: LookSettings; brushes: MakeupBrushes; preset: string | null }[]>([]);
  const lastAdjustment = useRef<{ key: string; time: number } | null>(null);
  const remember = (adjustment?: string) => {
    const now = performance.now();
    const last = lastAdjustment.current;
    lastAdjustment.current = adjustment ? { key: adjustment, time: now } : null;
    if (adjustment && last?.key === adjustment && now - last.time < 450) return;
    setUndoHistory((history) => [...history, { look, brushes, preset }]);
  };
  const resetUndo = () => {
    lastAdjustment.current = null;
    setUndoHistory([]);
  };
  const undo = () => {
    const previous = undoHistory.at(-1);
    if (!previous) return;
    lastAdjustment.current = null;
    setUndoHistory((history) => history.slice(0, -1));
    setLook(previous.look);
    setBrushes(previous.brushes);
    setPreset(previous.preset);
    if (painting && erasing && !previous.brushes[painting]?.some((stroke) => !stroke.erase)) setPainting(null);
  };

  const applyPreset = (k: string) => {
    if (preset === k) return;
    remember();
    const [l, b, e] = PRESETS[k];
    setPreset(k);
    setPainting(null);
    setBrushes({});
    setLook((o) => ({ ...o, ...EXTRA_DEFAULTS, ...presetIntensities(), intensity: 0.65, lipColor: l, blushColor: b, eyeColor: e, lipEnabled: true, blushEnabled: true, eyeEnabled: true }));
  };
  const patch = (changes: Partial<LookSettings>) => {
    const keys = Object.keys(changes) as (keyof LookSettings)[];
    if (keys.every((key) => look[key] === changes[key])) return;
    remember(keys.find((key) => key.endsWith("Intensity") || key === "teethWhitening"));
    setPreset(null);
    setLook((current) => ({ ...current, ...changes }));
  };

  const effectToggles = Object.keys(EFFECT_INTENSITY) as (keyof typeof EFFECT_INTENSITY)[];
  const hasMakeup = look.teethWhitening > 0 || effectToggles.some((key) => look[key]);
  const clearMakeup = () => {
    remember();
    setPainting(null);
    setBrushes({});
    setPreset(null);
    setLook((current) => {
      const cleared = { ...current, teethWhitening: 0 };
      for (const key of effectToggles) cleared[key] = false;
      return cleared;
    });
  };

  // Photo rendering
  useEffect(() => {
    if (mode !== "photo" || !img || !canvasRef.current) return;
    const c = canvasRef.current;
    const ratio = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * ratio);
    const h = Math.round(img.naturalHeight * ratio);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const ctx = c.getContext("2d");
    if (ctx) drawScene(ctx, img, w, h, mesh, look, compare ? split / 100 : null, brushes);
  }, [mode, img, mesh, look, compare, split, brushes]);

  const openPhoto = async (src: string, savedBrushes: MakeupBrushes = {}) => {
    resetUndo();
    setPainting(null);
    setBrushes(savedBrushes);
    setImg(null);
    stopCamera();
    const token = ++tokenRef.current;
    setMode("photo");
    setMesh(null);
    setStatus("loading");
    try {
      const image = await loadImage(src);
      if (token !== tokenRef.current) return;
      setImg(image);
      setStatus("detecting");
      const m = await detectImage(image);
      if (token !== tokenRef.current) return;
      setMesh(m);
      setStatus("ready");
    } catch (e) {
      if (token !== tokenRef.current) return;
      setStatus(e instanceof FaceError ? e.code : "model");
    }
  };

  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!ACCEPTED.includes(f.type) || f.size > 15 * 1024 * 1024) {
      toast({ title: tr("Choose a JPG, PNG or WebP up to 15 MB.", "اختاري JPG أو PNG أو WebP حتى 15 ميغابايت."), variant: "destructive" });
      return;
    }
    const url = URL.createObjectURL(f);
    void openPhoto(url).finally(() => setTimeout(() => URL.revokeObjectURL(url), 2000));
  };

  const startLive = async () => {
    stopCamera();
    const token = ++tokenRef.current;
    resetUndo();
    setMode("live");
    setPainting(null);
    setBrushes({});
    setMesh(null);
    setImg(null);
    setLiveFaces(null);
    setStatus("loading");
    let lm;
    try {
      lm = await getLandmarker("VIDEO");
    } catch {
      if (token === tokenRef.current) setStatus("model");
      return;
    }
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 960 } }, audio: false });
      if (token !== tokenRef.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      streamRef.current = stream;
      const v = videoRef.current!;
      v.srcObject = stream;
      await v.play();
    } catch {
      if (token === tokenRef.current) { stopCamera(); setStatus("camera-error"); }
      return;
    }
    setStatus("ready");
    let lastTime = -1;
    let lastCount = -1;
    let lastMesh: Mesh | null = null;
    const loop = () => {
      const v = videoRef.current;
      const c = canvasRef.current;
      if (!v || !c || !streamRef.current) return;
      if (v.videoWidth && v.currentTime !== lastTime) {
        lastTime = v.currentTime;
        if (c.width !== v.videoWidth) { c.width = v.videoWidth; c.height = v.videoHeight; }
        try {
          const res = lm.detectForVideo(v, performance.now());
          const n = res.faceLandmarks.length;
          if (n !== lastCount) { lastCount = n; setLiveFaces(n); }
          lastMesh = n === 1 ? res.faceLandmarks[0] : null;
        } catch {
          lastMesh = null;
        }
        const ctx = c.getContext("2d");
        if (ctx) drawScene(ctx, v, c.width, c.height, lastMesh, lookRef.current, splitRef.current);
      }
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
  };

  const captureLive = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d")!;
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0);
    void openPhoto(c.toDataURL("image/jpeg", 0.92));
  };

  const clear = () => {
    tokenRef.current++;
    stopCamera();
    resetUndo();
    setMode("none");
    setPainting(null);
    setBrushes({});
    setImg(null);
    setMesh(null);
    setStatus("empty");
    setCompare(false);
  };

  const canDownload = !!img && (!!mesh || !!brushes.foundation?.length || !!brushes.blush?.length);
  const download = () => {
    if (!img || !canDownload) return;
    const c = document.createElement("canvas");
    const ratio = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
    c.width = Math.round(img.naturalWidth * ratio);
    c.height = Math.round(img.naturalHeight * ratio);
    const ctx = c.getContext("2d")!;
    drawScene(ctx, img, c.width, c.height, mesh, look, null, brushes);
    downloadDataUrl(c.toDataURL("image/png"), "lumera-look.png");
  };

  const previewKey = (id: number) => lookPreviewKey(user?.id ?? "", id);

  const openSavedLook = (saved: MakeupLook) => {
    resetUndo();
    setPreset(null);
    setLook(normalizeLook(saved));
    setLookName(saved.name);
    setEditingLookId(saved.id);
    setPainting(null);
    setBrushes({});
    try {
      const raw = localStorage.getItem(previewKey(saved.id));
      if (raw) {
        const preview = JSON.parse(raw) as { image: string; brushes?: MakeupBrushes; strokes?: [number, number][][] };
        const legacy = preview.strokes?.filter((points) => points.length).map((points) => ({
          points, size: .065, color: saved.foundationColor ?? EXTRA_DEFAULTS.foundationColor,
        }));
        void openPhoto(preview.image, preview.brushes ?? (legacy?.length ? { foundation: legacy } : {}));
        return;
      }
    } catch {
      // Settings can still be applied when the browser denies local storage.
    }
    if (mode === "none") void openPhoto(`${import.meta.env.BASE_URL}images/hero-natural-closeup.webp`);
  };

  const brushControls = (effect: BrushEffect, label: string) => {
    const active = painting === effect;
    const isManual = !!brushes[effect];
    const eraseActive = active && erasing;
    const size = eraseActive ? eraserSizes[effect] : brushSizes[effect];
    const sizeLabel = eraseActive ? tr("Eraser size", "حجم الممحاة") : tr("Brush size", "حجم الفرشاة");
    return (
      <div className="mt-3 space-y-2 border-t pt-3">
        <div className="flex flex-wrap gap-2">
          <Button type="button" size="sm" variant={active && !erasing ? "default" : "outline"} aria-pressed={active && !erasing}
            disabled={mode !== "photo" || !img}
            onClick={() => {
              if (active && !erasing) { setPainting(null); return; }
              setErasing(false);
              setCompare(false);
              setPainting(effect);
            }}>
            <Pencil />{active && !erasing ? tr("Done painting", "إنهاء الرسم") : label}
          </Button>
          <Button type="button" size="sm" variant={eraseActive ? "default" : "outline"} aria-pressed={eraseActive}
            disabled={mode !== "photo" || !img || !brushes[effect]?.some((stroke) => !stroke.erase)}
            onClick={() => {
              if (eraseActive) { setPainting(null); return; }
              setCompare(false);
              setErasing(true);
              setPainting(effect);
            }}>
            <Eraser />{eraseActive ? tr("Done erasing", "إنهاء المسح") : tr("Eraser", "ممحاة")}
          </Button>
          {isManual && <Button type="button" size="sm" variant="ghost" onClick={() => {
            remember();
            if (active) setPainting(null);
            setBrushes((current) => ({ ...current, [effect]: undefined }));
          }}>{tr("Auto apply", "تطبيق تلقائي")}</Button>}
        </div>
        <label className="block text-xs text-muted-foreground">
          {sizeLabel} · {size}%
          <input type="range" min={2} max={20} value={size} className="block w-full accent-primary"
            aria-label={`${label}: ${sizeLabel}`}
            onChange={(event) => {
              const value = Number(event.target.value);
              const updateSize = eraseActive ? setEraserSizes : setBrushSizes;
              updateSize((current) => ({ ...current, [effect]: value }));
            }} />
        </label>
        {active && <p className="text-xs text-muted-foreground">{eraseActive
          ? tr("Drag over the makeup you want to erase.", "اسحبي فوق المكياج اللي بدك تمسحيه.")
          : tr("Choose a shade or Custom, then drag on the photo.", "اختاري لونًا جاهزًا أو مخصصًا واسحبي على الصورة.")}</p>}
      </div>
    );
  };

  const stopEditingLook = () => {
    setEditingLookId(null);
    setLookName("");
  };

  const onSaveLook = async () => {
    const name = lookName.trim();
    if (!name || savingLook) return;

    const data = { name, ...roundedStrengths(look) };
    try {
      const saved = editingLookId === null
        ? await saveLook.mutateAsync({ data })
        : await updateLook.mutateAsync({ id: editingLookId, data });

      if (img && user) {
        try {
          const image = sourceToJpeg(img, img.naturalWidth, img.naturalHeight, 900);
          localStorage.setItem(previewKey(saved.id), JSON.stringify({ image, brushes }));
        } catch {
          toast({ title: tr("Look saved, but the browser could not save its preview.", "تم حفظ اللوك، لكن المتصفح لم يتمكّن من حفظ صورته.") });
        }
      }
      if (editingLookId === null) setReviewOpen(true);
      stopEditingLook();
      invalidateBeauty(qc, ["looks", "summary"]);
      toast({ title: tr("Look saved", "تم حفظ اللوك") });
    } catch (error) {
      toast({ title: apiErrorMessage(error, tr), variant: "destructive" });
    }
  };

  const statusText: Record<Status, string> = {
    empty: tr("Choose a photo or start your camera.", "اختاري صورة أو شغّلي الكاميرا."),
    loading: tr("Loading the face model…", "جارٍ تحميل نموذج الوجه…"),
    detecting: tr("Finding facial landmarks…", "جارٍ تحديد ملامح الوجه…"),
    ready: tr("Face found. Makeup follows 478 landmarks.", "تم العثور على الوجه. يتبع المكياج 478 نقطة."),
    none: tr("No face found. Try a clear, front-facing, well-lit photo.", "لم يُعثر على وجه. جرّبي صورة واضحة ومواجهة وجيدة الإضاءة."),
    multiple: tr("More than one face found. Choose a photo with only you in it.", "تم العثور على أكثر من وجه. اختاري صورة لكِ وحدك."),
    model: tr("The face model could not load. Check your connection and try again.", "تعذّر تحميل نموذج الوجه. تحققي من الاتصال وحاولي مجددًا."),
    "camera-error": tr("The camera could not start or permission was declined. You can upload a photo instead.", "تعذّر تشغيل الكاميرا أو رُفض الإذن. يمكنكِ رفع صورة بدلًا من ذلك."),
  };
  const liveMsg = mode === "live" && status === "ready" && liveFaces !== null && liveFaces !== 1
    ? liveFaces === 0 ? tr("No face in view.", "لا يوجد وجه في الإطار.") : tr("Only one face at a time, please.", "وجه واحد فقط من فضلك.")
    : null;
  const isError = ["none", "multiple", "model", "camera-error"].includes(status);

  return (
    <Container>
      <PageHeader eyebrow={tr("Private makeup studio", "استوديو مكياج خاص")} title={tr("See the difference.", "شاهدي الفرق.")} em={tr("Find your glow.", "اعثري على إشراقتك.")}>
        <span className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-xs text-primary"><Lock className="h-3.5 w-3.5" />{tr("Runs on your device. Nothing is uploaded.", "يعمل على جهازك. لا يُرفع شيء.")}</span>
      </PageHeader>

      <div className="grid items-start gap-8 lg:grid-cols-[1.25fr_.75fr]">
        {/* Mobile: column dissolves so the preview can pin under the header for the whole page. Desktop: whole column sticks. */}
        <div className="max-lg:contents lg:sticky lg:top-20 lg:self-start">
          <div className={cn("relative overflow-hidden rounded-[2rem] bg-[var(--aubergine)]", mode !== "none" && "max-lg:sticky max-lg:top-[4.5rem] max-lg:z-30 max-lg:shadow-[0_18px_40px_-22px_rgba(42,29,44,.6)]")} data-testid="preview-studio" aria-busy={status === "loading" || status === "detecting"}>
            <video ref={videoRef} playsInline muted className="hidden" />
            {mode === "none" ? (
              <div className="aura flex aspect-[4/5] flex-col items-center justify-center gap-6 bg-[#f8f0f3] p-8 text-center sm:aspect-[4/3] dark:bg-card">
                <ScanFace className="h-10 w-10 text-[var(--orchid)]" />
                <div>
                  <h2 className="font-display text-3xl text-primary">{tr("Start with your face", "ابدئي بوجهك")}</h2>
                  <p className="mt-2 max-w-sm text-sm text-muted-foreground">{tr("Upload a front-facing photo, try the live camera, or use our sample portrait.", "ارفعي صورة مواجهة، أو جرّبي الكاميرا المباشرة، أو استخدمي صورتنا النموذجية.")}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-3">
                  <Button className="h-11 rounded-full px-5" onClick={() => fileRef.current?.click()} data-testid="button-studio-upload"><ImageUp />{tr("Upload photo", "رفع صورة")}</Button>
                  <Button variant="outline" className="h-11 rounded-full px-5" onClick={() => void startLive()} data-testid="button-studio-camera"><Camera />{tr("Live camera", "كاميرا مباشرة")}</Button>
                  <Button variant="ghost" className="h-11 rounded-full px-5" onClick={() => void openPhoto(`${import.meta.env.BASE_URL}images/hero-natural-closeup.webp`)} data-testid="button-studio-sample">{tr("Use sample", "استخدام نموذج")}</Button>
                </div>
              </div>
            ) : (
              <div className="relative mx-auto w-fit max-w-full">
                <canvas ref={canvasRef} className={cn("block h-auto max-h-[36dvh] w-auto max-w-full lg:max-h-[calc(100dvh-15rem)]", mode === "live" && "-scale-x-100", painting && "touch-none cursor-crosshair")}
                  onPointerDown={(event) => {
                    if (!painting || !event.isPrimary || event.button !== 0) return;
                    remember();
                    setPreset(null);
                    if (!erasing) setLook((current) => ({ ...current, [`${painting}Enabled`]: true }));
                    event.currentTarget.setPointerCapture(event.pointerId);
                    const rect = event.currentTarget.getBoundingClientRect();
                    const point: [number, number] = [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
                    setBrushes((current) => ({
                      ...current,
                      [painting]: [...(current[painting] ?? []), {
                        points: [point], size: (erasing ? eraserSizes : brushSizes)[painting] / 100, erase: erasing, color: look[`${painting}Color`],
                      }],
                    }));
                  }}
                  onPointerMove={(event) => {
                    if (!painting || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
                    const rect = event.currentTarget.getBoundingClientRect();
                    const point: [number, number] = [
                      Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
                      Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
                    ];
                    setBrushes((current) => {
                      const strokes = current[painting];
                      const last = strokes?.at(-1);
                      if (!strokes || !last) return current;
                      return { ...current, [painting]: [...strokes.slice(0, -1), { ...last, points: [...last.points, point] }] };
                    });
                  }}
                  data-testid="canvas-studio" />
                {(status === "loading" || status === "detecting") && (
                  <div className="absolute inset-0 grid place-items-center bg-[var(--aubergine)]/60 text-sm text-[#eacdd5]"><span className="flex items-center gap-2"><Sparkle className="twinkle h-4 w-4" />{statusText[status]}</span></div>
                )}
                {compare && mesh && mode === "photo" && (
                  <>
                    <span className="absolute left-4 top-4 rounded-full bg-[#fcfaf8]/85 px-3 py-1 text-[10px] font-semibold tracking-[.2em] text-primary">{tr("BEFORE", "قبل")}</span>
                    <span className="absolute right-4 top-4 rounded-full bg-[var(--plum)]/85 px-3 py-1 text-[10px] font-semibold tracking-[.2em] text-[#fcfaf8]">{tr("AFTER", "بعد")}</span>
                    <input type="range" min={0} max={100} value={split} onChange={(e) => setSplit(Number(e.target.value))} aria-label={tr("Compare before and after", "قارني قبل وبعد")} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" dir="ltr" data-testid="slider-studio-compare" />
                  </>
                )}
                {liveMsg && <div className="absolute inset-x-0 bottom-4 mx-auto w-fit rounded-full bg-black/55 px-4 py-2 text-xs text-white backdrop-blur">{liveMsg}</div>}
                <button type="button" onClick={clear} className="absolute end-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-[#fcfaf8]/90 text-primary shadow" style={compare ? { top: "3.25rem" } : undefined} aria-label={tr("Remove photo", "إزالة الصورة")} data-testid="button-studio-clear"><X className="h-4 w-4" /></button>
              </div>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 max-lg:mt-0">
            <p role="status" className={cn("me-auto text-sm", isError ? "text-destructive" : "text-muted-foreground")} data-testid="status-studio">{statusText[status]}</p>
            {isError && mode === "photo" && img && status !== "model" && <Button variant="outline" size="sm" className="rounded-full" onClick={() => fileRef.current?.click()}><ImageUp />{tr("Choose another photo", "اختاري صورة أخرى")}</Button>}
            {status === "model" && <Button variant="outline" size="sm" className="rounded-full" onClick={() => (mode === "live" ? void startLive() : img && void openPhoto(img.src))} data-testid="button-retry-model"><RotateCcw />{tr("Retry", "إعادة المحاولة")}</Button>}
            {mode === "live" && status === "ready" && <Button size="sm" className="rounded-full" onClick={captureLive} data-testid="button-studio-capture"><Aperture />{tr("Capture photo", "التقاط صورة")}</Button>}
            {mode !== "none" && (
              <>
                <Button variant={compare ? "default" : "outline"} size="sm" className="rounded-full" disabled={!mesh && mode === "photo"} onClick={() => { setPainting(null); setCompare((c) => !c); }} aria-pressed={compare} data-testid="button-studio-compare"><SplitSquareHorizontal />{tr("Before / after", "قبل / بعد")}</Button>
                {mode === "photo" && <Button variant="outline" size="sm" className="rounded-full" disabled={!canDownload} onClick={download} data-testid="button-studio-download"><Download />{tr("Download", "تنزيل")}</Button>}
                <Button variant="ghost" size="sm" className="rounded-full" onClick={() => fileRef.current?.click()} data-testid="button-studio-replace"><ImageUp />{tr("New photo", "صورة جديدة")}</Button>
                {mode === "photo" && <Button variant="ghost" size="sm" className="rounded-full" onClick={() => void startLive()}><Camera />{tr("Live", "مباشر")}</Button>}
              </>
            )}
          </div>
          {compare && mode === "live" && (
            <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground" dir="ltr"><span>{tr("After", "بعد")}</span><Slider value={[split]} min={0} max={100} onValueChange={(v) => setSplit(v[0])} className="flex-1" aria-label={tr("Compare before and after", "قارني قبل وبعد")} data-testid="slider-studio-compare-live" /><span>{tr("Before", "قبل")}</span></div>
          )}
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} data-testid="input-studio-file" />
          <p className="mt-3 text-xs text-muted-foreground">{tr("A color simulation for fun and inspiration. Real products look different depending on light and skin.", "محاكاة لونية للمتعة والإلهام. تبدو المنتجات الحقيقية مختلفة حسب الإضاءة والبشرة.")}</p>
        </div>

        <aside className="space-y-5">
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="eyebrow">{tr("Preset looks", "إطلالات جاهزة")}</p>
              <Button type="button" size="sm" variant="outline" className="rounded-full" disabled={!undoHistory.length} onClick={undo} data-testid="button-undo-makeup">
                <RotateCcw aria-hidden="true" />{tr("Undo", "تراجع")}
              </Button>
              <Button type="button" size="sm" variant="outline" className="rounded-full" disabled={!hasMakeup} onClick={clearMakeup} data-testid="button-clear-makeup">
                <X aria-hidden="true" /> {tr("Clear makeup", "إزالة المكياج")}
              </Button>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {Object.entries(PRESETS).map(([k, cols]) => (
                <button key={k} type="button" onClick={() => applyPreset(k)} aria-pressed={preset === k} data-testid={`button-preset-${k}`}
                  className={cn("flex items-center gap-3 rounded-2xl border px-3 py-3 text-start text-sm transition", preset === k ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-[var(--orchid)]")}>
                  <span className="flex -space-x-1.5 rtl:space-x-reverse">{cols.map((c) => <span key={c} className="h-4 w-4 rounded-full ring-2 ring-card" style={{ background: c }} />)}</span>
                  {{ natural: tr("Natural Glow", "إشراقة طبيعية"), rose: tr("Soft Rose", "وردي ناعم"), bold: tr("Bold Glam", "جرأة لافتة"), smokey: tr("Smokey", "دخانية") }[k]}
                </button>
              ))}
            </div>
          </section>
          <ControlGroup id="base" title={tr("Face base", "أساس الوجه")} hint={tr("Even tone, brighten under-eyes", "توحيد اللون وإشراق تحت العينين")} count={[look.foundationEnabled, look.concealerEnabled].filter(Boolean).length} defaultOpen={false}>
            <ShadeRow look={look} onChange={patch} enabledKey="foundationEnabled" colorKey="foundationColor" label={tr("Foundation", "كريم الأساس")} shades={EXTRA_SHADES.foundation} toneGrid>
              <StylePicker label={tr("Coverage", "درجة التغطية")} value={look.foundationCoverage} testid="button-coverage" onChange={(v) => patch({ foundationCoverage: v, foundationEnabled: true })}
                options={[{ value: "light", label: tr("Light", "خفيفة") }, { value: "medium", label: tr("Medium", "متوسطة") }, { value: "full", label: tr("Full", "كاملة") }]} />
              {brushControls("foundation", tr("Foundation brush", "فرشاة الفاونديشن"))}
            </ShadeRow>
            <ShadeRow look={look} onChange={patch} enabledKey="concealerEnabled" colorKey="concealerColor" label={tr("Concealer", "كونسيلر")} shades={EXTRA_SHADES.concealer} toneGrid />
          </ControlGroup>
          <ControlGroup id="touch-up" title={tr("Touch-up", "لمسات نهائية")} hint={tr("Whiten visible teeth", "تبييض الأسنان الظاهرة")} count={look.teethWhitening > 0 ? 1 : 0} defaultOpen>
            <div className="space-y-3 rounded-2xl border bg-card p-4">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor="studio-teeth">{tr("Teeth whitening", "تبييض الأسنان")}</label>
                <span>{Math.round(look.teethWhitening * 100)}%</span>
              </div>
              <input id="studio-teeth" type="range" min={0} max={100} value={Math.round(look.teethWhitening * 100)}
                className="w-full accent-primary" onChange={(e) => patch({ teethWhitening: Number(e.target.value) / 100 })} />
            </div>
          </ControlGroup>

          <ControlGroup id="definition" title={tr("Definition", "التحديد")} hint={tr("Lips, cheeks, sculpt and glow", "الشفاه والخدود والنحت والإشراقة")} count={[look.lipEnabled, look.blushEnabled, look.contourEnabled, look.highlighterEnabled].filter(Boolean).length}>
            <ShadeRow look={look} onChange={patch} enabledKey="lipEnabled" colorKey="lipColor" label={tr("Lipstick", "أحمر الشفاه")} shades={SHADES.lip} />
            <ShadeRow look={look} onChange={patch} enabledKey="blushEnabled" colorKey="blushColor" label={tr("Blush", "بلشر")} shades={SHADES.blush}>
              {brushControls("blush", tr("Blush brush", "فرشاة البلشر"))}
            </ShadeRow>
            <ShadeRow look={look} onChange={patch} enabledKey="contourEnabled" colorKey="contourColor" label={tr("Contour", "كونتور")} shades={EXTRA_SHADES.contour} />
            <ShadeRow look={look} onChange={patch} enabledKey="highlighterEnabled" colorKey="highlighterColor" label={tr("Highlighter", "هايلايتر")} shades={EXTRA_SHADES.highlighter} />
          </ControlGroup>
          <ControlGroup id="eyes" title={tr("Eyes", "العيون")} hint={tr("Shadow, liner and lashes", "ظلال وآيلاينر ورموش")} count={[look.eyeEnabled, look.eyelinerEnabled, look.lashesEnabled].filter(Boolean).length}>
            <ShadeRow look={look} onChange={patch} enabledKey="eyeEnabled" colorKey="eyeColor" label={tr("Eyeshadow", "ظلال العيون")} shades={SHADES.eye} />
            <ShadeRow look={look} onChange={patch} enabledKey="eyelinerEnabled" colorKey="eyelinerColor" label={tr("Eyeliner", "آيلاينر")} shades={EXTRA_SHADES.eyeliner}>
              <StylePicker label={tr("Liner style", "شكل الآيلاينر")} value={look.eyelinerStyle} testid="button-liner" onChange={(v) => patch({ eyelinerStyle: v, eyelinerEnabled: true })}
                options={[{ value: "thin", label: tr("Thin", "رفيع") }, { value: "classic", label: tr("Classic", "كلاسيكي") }, { value: "winged", label: tr("Winged", "مجنّح") }, { value: "catEye", label: tr("Cat eye", "عين القطة") }, { value: "smoky", label: tr("Smoky", "دخاني") }, { value: "graphic", label: tr("Graphic", "جرافيك") }]} />
            </ShadeRow>
            <ShadeRow look={look} onChange={patch} enabledKey="lashesEnabled" colorKey="lashesColor" label={tr("Lashes", "رموش")} shades={EXTRA_SHADES.lashes}>
              <StylePicker label={tr("Lash style", "شكل الرموش")} value={look.lashesStyle} testid="button-lashes" onChange={(v) => patch({ lashesStyle: v, lashesEnabled: true })}
                options={[{ value: "natural", label: tr("Natural", "طبيعية") }, { value: "wispy", label: tr("Wispy", "متفرقة") }, { value: "volume", label: tr("Volume", "كثيفة") }, { value: "catEye", label: tr("Cat eye", "عين القطة") }, { value: "doll", label: tr("Doll", "دمية") }]} />
            </ShadeRow>
          </ControlGroup>
          <ControlGroup id="brows" title={tr("Eyebrows", "الحواجب")} hint={tr("Fill, shape and strength", "التعبئة والشكل والقوة")} count={look.browsEnabled ? 1 : 0}>
            <ShadeRow look={look} onChange={patch} enabledKey="browsEnabled" colorKey="browsColor" label={tr("Brows", "حواجب")} shades={EXTRA_SHADES.brows}>
              <StylePicker label={tr("Brow style", "شكل الحاجب")} value={look.browsStyle} testid="button-brows" onChange={(v) => patch({ browsStyle: v, browsEnabled: true })}
                options={[{ value: "natural", label: tr("Natural", "طبيعي") }, { value: "defined", label: tr("Defined", "محدد") }, { value: "feathered", label: tr("Feathered", "منفوش") }]} />
            </ShadeRow>
          </ControlGroup>

          <section className="rounded-[1.6rem] bg-[#f8f0f3] p-5 dark:bg-card">
            <p className="eyebrow">{tr("Saved looks", "الإطلالات المحفوظة")}</p>
            <p className="mt-1 text-xs text-muted-foreground">{tr("Look settings are saved to your account. Preview photos stay in this browser.", "تُحفظ إعدادات اللوك في حسابك، وتبقى صور المعاينة في هذا المتصفح.")}</p>
            {!isSignedIn ? (
              <div className="mt-4"><SignInPrompt compact title={tr("Keep your favorite shades", "احتفظي بألوانك المفضلة")} body={tr("Sign in to save looks. The studio itself keeps working without an account.", "سجّلي الدخول لحفظ الإطلالات. يستمر الاستوديو بالعمل دون حساب.")} /></div>
            ) : (
              <>
                <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); onSaveLook(); }}>
                  <Input value={lookName} onChange={(e) => setLookName(e.target.value)} maxLength={100} placeholder={tr("Name this look", "سمّي هذه الإطلالة")} className="rounded-full bg-card" data-testid="input-look-name" />
                  <Button type="submit" className="rounded-full" disabled={!lookName.trim() || savingLook} data-testid="button-save-look"><Save />{editingLookId === null ? tr("Save", "حفظ") : tr("Save changes", "حفظ التعديلات")}</Button>
                  {editingLookId !== null && (
                    <Button type="button" variant="ghost" disabled={savingLook} onClick={stopEditingLook}>
                      {tr("Cancel edit", "إلغاء التعديل")}
                    </Button>
                  )}
                </form>
                <div className="mt-4 space-y-2">
                  {looks.isLoading && <Skel className="h-14" />}
                  {looks.data?.length === 0 && <p className="text-sm text-muted-foreground">{tr("No saved looks yet.", "لا توجد إطلالات محفوظة بعد.")}</p>}
                  {looks.data?.map((l) => (
                    <div key={l.id} className="flex items-center gap-3 rounded-2xl bg-card px-3 py-2.5" data-testid={`row-look-${l.id}`}>
                      <button type="button" className="flex flex-1 items-center gap-3 text-start" disabled={savingLook} onClick={() => openSavedLook(l)} data-testid={`button-apply-look-${l.id}`}>
                        <span className="flex -space-x-1.5 rtl:space-x-reverse">{[l.lipColor, l.blushColor, l.eyeColor].map((c, i) => <span key={i} className="h-5 w-5 rounded-full ring-2 ring-card" style={{ background: c }} />)}</span>
                        <span className="truncate text-sm text-primary">{l.name}</span>
                      </button>
                      <Button type="button" size="sm" variant="outline" disabled={savingLook} aria-label={tr("Edit look", "تعديل اللوك")} title={tr("Edit look", "تعديل اللوك")}
                        onClick={() => openSavedLook(l)}>
                        <Pencil />{tr("Edit", "تعديل")}
                      </Button>
                      <button type="button" className="rounded-full p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label={tr("Delete look", "حذف الإطلالة")} data-testid={`button-delete-look-${l.id}`} disabled={savingLook || editingLookId === l.id}
                        onClick={() => { if (window.confirm(tr(`Delete "${l.name}"?`, `حذف "${l.name}"؟`))) delLook.mutate({ id: l.id }, { onSuccess: () => { try { localStorage.removeItem(previewKey(l.id)); } catch {} invalidateBeauty(qc, ["looks", "summary"]); }, onError: (e) => toast({ title: apiErrorMessage(e, tr), variant: "destructive" }) }); }}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>
        </aside>
      </div>
      <ExperienceReview open={reviewOpen} onClose={() => setReviewOpen(false)} experience="Saved Looks" />
    </Container>
  );
}
