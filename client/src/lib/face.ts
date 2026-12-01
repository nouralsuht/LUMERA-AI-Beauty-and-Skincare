import { FaceLandmarker, FilesetResolver, type NormalizedLandmark } from "@mediapipe/tasks-vision";
import { drawBaseEffects, drawLashEffects } from "./face-effects";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

export type Mesh = NormalizedLandmark[];
export type FaceErrorCode = "none" | "multiple" | "model";

export class FaceError extends Error {
  code: FaceErrorCode;
  constructor(code: FaceErrorCode) {
    super(code);
    this.code = code;
  }
}

const cache: Partial<Record<"IMAGE" | "VIDEO", Promise<FaceLandmarker>>> = {};

async function create(mode: "IMAGE" | "VIDEO") {
  const files = await FilesetResolver.forVisionTasks(WASM);
  const opts = (delegate: "GPU" | "CPU") => ({
    baseOptions: { modelAssetPath: MODEL, delegate },
    runningMode: mode,
    numFaces: 2,
    minFaceDetectionConfidence: 0.5,
    minFacePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
  try {
    return await FaceLandmarker.createFromOptions(files, opts("GPU"));
  } catch {
    return await FaceLandmarker.createFromOptions(files, opts("CPU"));
  }
}

export function getLandmarker(mode: "IMAGE" | "VIDEO"): Promise<FaceLandmarker> {
  if (!cache[mode]) {
    cache[mode] = create(mode).catch(() => {
      delete cache[mode];
      throw new FaceError("model");
    });
  }
  return cache[mode]!;
}

export async function detectImage(img: HTMLImageElement | HTMLCanvasElement): Promise<Mesh> {
  let lm: FaceLandmarker;
  try {
    lm = await getLandmarker("IMAGE");
  } catch {
    throw new FaceError("model");
  }
  const res = lm.detect(img);
  if (res.faceLandmarks.length === 0) throw new FaceError("none");
  if (res.faceLandmarks.length > 1) throw new FaceError("multiple");
  return res.faceLandmarks[0];
}

import type { LookSettings } from "./look-settings";
export type { LookSettings } from "./look-settings";

const LIP_OUTER = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146];
const LIP_INNER = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 324, 318, 402, 317, 14, 87, 178, 88, 95];
const EYES = [
  { lid: [33, 246, 161, 160, 159, 158, 157, 173, 133], brow: [46, 53, 52, 65, 55] },
  { lid: [263, 466, 388, 387, 386, 385, 384, 398, 362], brow: [276, 283, 282, 295, 285] },
];
const CHEEKS = [
  { points: [50, 101, 205, 187], temple: 127, edge: 234 },
  { points: [280, 330, 425, 411], temple: 356, edge: 454 },
];

let layer: HTMLCanvasElement | null = null;

function getLayer(w: number, h: number) {
  if (!layer) layer = document.createElement("canvas");
  if (layer.width !== w || layer.height !== h) {
    layer.width = w;
    layer.height = h;
  }
  const l = layer.getContext("2d")!;
  l.setTransform(1, 0, 0, 1, 0, 0);
  l.filter = "none";
  l.globalAlpha = 1;
  l.globalCompositeOperation = "source-over";
  l.clearRect(0, 0, w, h);
  return l;
}

function composite(ctx: CanvasRenderingContext2D, ops: Array<[GlobalCompositeOperation, number]>) {
  if (!layer) return;
  for (const [op, alpha] of ops) {
    ctx.save();
    ctx.globalCompositeOperation = op;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(layer, 0, 0);
    ctx.restore();
  }
}

export type BrushEffect = "foundation" | "blush";
export type MakeupStroke = { points: [number, number][]; size: number; color: string; erase?: boolean };
export type MakeupBrushes = Partial<Record<BrushEffect, MakeupStroke[]>>;

function drawBrush(ctx: CanvasRenderingContext2D, w: number, h: number, look: LookSettings, effect: BrushEffect, strokes: MakeupStroke[]) {
  const intensity = effect === "foundation" ? look.foundationIntensity : look.blushIntensity;
  if (!look[`${effect}Enabled`] || !intensity || !strokes.length) return;
  const brush = getLayer(w, h);
  brush.lineCap = brush.lineJoin = "round";
  for (const { points, size, color, erase } of strokes) {
    const [[x, y], ...rest] = points;
    const width = Math.min(w, h) * size;
    brush.globalCompositeOperation = erase ? "destination-out" : "source-over";
    brush.filter = `blur(${Math.max(1, width * (erase ? .09 : .25))}px)`;
    brush.fillStyle = brush.strokeStyle = color;
    brush.lineWidth = width;
    brush.beginPath();
    if (!rest.length) {
      brush.arc(x * w, y * h, width / 2, 0, Math.PI * 2);
      brush.fill();
      continue;
    }
    brush.moveTo(x * w, y * h);
    for (const [px, py] of rest) brush.lineTo(px * w, py * h);
    brush.stroke();
  }
  const coverage = effect === "foundation" ? { light: .24, medium: .4, full: .58 }[look.foundationCoverage] : .64;
  composite(ctx, [["color", coverage * intensity], ["source-over", coverage * intensity * .28]]);
}

function whitenTeeth(ctx: CanvasRenderingContext2D, w: number, h: number, mouth: [number, number][], strength: number) {
  const x = Math.max(0, Math.floor(Math.min(...mouth.map(p => p[0]))));
  const y = Math.max(0, Math.floor(Math.min(...mouth.map(p => p[1]))));
  const width = Math.min(w, Math.ceil(Math.max(...mouth.map(p => p[0])))) - x;
  const height = Math.min(h, Math.ceil(Math.max(...mouth.map(p => p[1])))) - y;
  if (width < 2 || height < 2) return;

  const pixels = ctx.getImageData(x, y, width, height);
  const rgba = pixels.data;
  for (let i = 0; i < rgba.length; i += 4) {
    const [r, g, b] = [rgba[i], rgba[i + 1], rgba[i + 2]];
    // Favor light, low-red pixels inside the lips. Preserve shadows, gums and lip color.
    const light = (r + g + b) / 3;
    const amount = strength * Math.max(0, Math.min(1, (light - 85) / 65)) *
      Math.max(0, Math.min(1, (48 - (r - g)) / 26));
    const bright = light + (255 - light) * .32;
    rgba[i] += (bright - r) * amount;
    rgba[i + 1] += (bright - g) * amount;
    rgba[i + 2] += (bright - b) * amount;
  }

  const whitening = getLayer(w, h);
  whitening.putImageData(pixels, x, y);
  ctx.save();
  ctx.beginPath();
  mouth.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
  ctx.closePath();
  ctx.clip();
  composite(ctx, [["source-over", 1]]);
  ctx.restore();
}

/** Renders makeup into ctx following detected landmarks (normalized coords). */
export function drawMakeup(ctx: CanvasRenderingContext2D, w: number, h: number, mesh: Mesh, look: LookSettings, brushes: MakeupBrushes = {}) {
  if (brushes.foundation) drawBrush(ctx, w, h, look, "foundation", brushes.foundation);
  drawBaseEffects(ctx, w, h, mesh, brushes.foundation ? { ...look, foundationEnabled: false } : look);
  const P = (i: number): [number, number] => [mesh[i].x * w, mesh[i].y * h];
  const [ax, ay] = P(234);
  const [bx, by] = P(454);
  const faceW = Math.hypot(bx - ax, by - ay) || w * 0.4;
  if (look.teethWhitening > 0) whitenTeeth(ctx, w, h, LIP_INNER.map(P), look.teethWhitening);

  if (look.eyeEnabled && look.eyeIntensity > 0) {
    const I = look.eyeIntensity;
    const l = getLayer(w, h);
    l.filter = `blur(${Math.max(1, faceW * 0.016)}px)`;
    l.fillStyle = look.eyeColor;
    for (const eye of EYES) {
      const lid = eye.lid.map(P);
      const brow = eye.brow.map(P);
      // upper boundary: interpolate along brow (sampled to lid count) toward lid
      const upper = lid.map((pt, k) => {
        const t = (k / (lid.length - 1)) * (brow.length - 1);
        const i0 = Math.floor(t);
        const i1 = Math.min(brow.length - 1, i0 + 1);
        const f = t - i0;
        const bxp = brow[i0][0] * (1 - f) + brow[i1][0] * f;
        const byp = brow[i0][1] * (1 - f) + brow[i1][1] * f;
        return [pt[0] * 0.45 + bxp * 0.55, pt[1] * 0.45 + byp * 0.55] as [number, number];
      });
      l.beginPath();
      lid.forEach((p, i) => (i ? l.lineTo(p[0], p[1]) : l.moveTo(p[0], p[1])));
      for (let i = upper.length - 1; i >= 0; i--) l.lineTo(upper[i][0], upper[i][1]);
      l.closePath();
      l.fill();
    }
    composite(ctx, [
      ["multiply", 0.55 * I],
      ["source-over", 0.18 * I],
    ]);
  }

  if (brushes.blush) {
    drawBrush(ctx, w, h, look, "blush", brushes.blush);
  } else if (look.blushEnabled && look.blushIntensity > 0) {
    const I = look.blushIntensity;
    const l = getLayer(w, h);
    for (const { points, temple, edge } of CHEEKS) {
      const cheek = points.map(P);
      const cx = cheek.reduce((sum, point) => sum + point[0], 0) / cheek.length;
      const cy = cheek.reduce((sum, point) => sum + point[1], 0) / cheek.length;
      const [tx, ty] = P(temple);
      const [ex, ey] = P(edge);
      const width = Math.max(1, Math.min(faceW * 0.15, Math.hypot(ex - cx, ey - cy) * 0.9));
      const height = width * 0.62;

      l.save();
      l.translate(cx, cy);
      l.rotate(Math.atan2(ty - cy, tx - cx));
      l.scale(width, height);
      const tint = l.createRadialGradient(0, 0, 0, 0, 0, 1);
      tint.addColorStop(0, look.blushColor);
      tint.addColorStop(0.4, look.blushColor + "ad");
      tint.addColorStop(0.75, look.blushColor + "38");
      tint.addColorStop(1, look.blushColor + "00");
      l.fillStyle = tint;
      l.fillRect(-1, -1, 2, 2);
      l.restore();
    }
    composite(ctx, [
      ["color", 0.64 * I],
      ["source-over", 0.16 * I],
    ]);
  }

  if (look.lipEnabled && look.lipIntensity > 0) {
    const I = look.lipIntensity;
    const l = getLayer(w, h);
    l.filter = `blur(${Math.max(0.6, faceW * 0.004)}px)`;
    l.fillStyle = look.lipColor;
    l.beginPath();
    for (const ring of [LIP_OUTER, LIP_INNER]) {
      ring.forEach((i, k) => {
        const [x, y] = P(i);
        if (k) l.lineTo(x, y);
        else l.moveTo(x, y);
      });
      l.closePath();
    }
    l.fill("evenodd");
    composite(ctx, [
      ["multiply", 0.6 * I],
      ["source-over", 0.32 * I],
    ]);
  }
  drawLashEffects(ctx, w, h, mesh, look);
}

/** Draw full scene: source, then makeup (optionally only right of split). */
export function drawScene(
  ctx: CanvasRenderingContext2D,
  source: CanvasImageSource,
  w: number,
  h: number,
  mesh: Mesh | null,
  look: LookSettings,
  split: number | null,
  brushes: MakeupBrushes = {},
) {
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(source, 0, 0, w, h);
  if (!mesh && !brushes.foundation?.length && !brushes.blush?.length) return;
  ctx.save();
  if (split !== null) {
    ctx.beginPath();
    ctx.rect(split * w, 0, w - split * w, h);
    ctx.clip();
  }
  if (mesh) {
    drawMakeup(ctx, w, h, mesh, look, brushes);
  } else {
    if (brushes.foundation) drawBrush(ctx, w, h, look, "foundation", brushes.foundation);
    if (brushes.blush) drawBrush(ctx, w, h, look, "blush", brushes.blush);
  }
  ctx.restore();
  if (split !== null) {
    ctx.save();
    ctx.strokeStyle = "rgba(252,250,248,.95)";
    ctx.lineWidth = Math.max(2, w * 0.004);
    ctx.beginPath();
    ctx.moveTo(split * w, 0);
    ctx.lineTo(split * w, h);
    ctx.stroke();
    ctx.restore();
  }
}
