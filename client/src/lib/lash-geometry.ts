import type { LookSettings } from "./look-settings";
import { LASH, lashLength } from "./look-styles";

/** Pure lash geometry. No canvas, no randomness: identical input -> identical fibers. */
export type Pt = [number, number];
export type Fiber = {
  rx: number; ry: number;   // root on the smoothed lid curve
  cx: number; cy: number;   // quadratic control (curl)
  tx: number; ty: number;   // fine tip
  w: number;                // root half-width in px (tip width is 0)
  a: number;                // fiber opacity 0..1
};

const hash = (n: number) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const unit = (x: number, y: number): Pt => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Centripetal-free uniform Catmull-Rom along an open polyline; t in [0,1]. Smooth, no corners. */
export function sampleCurve(pts: Pt[], t: number): Pt {
  const n = pts.length - 1;
  const f = clamp(t, 0, 1) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  const u2 = u * u, u3 = u2 * u;
  const k = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
  return [k(p0[0], p1[0], p2[0], p3[0]), k(p0[1], p1[1], p2[1], p3[1])];
}

/** 0 = closed, 1 = comfortably open. Uses real upper/lower lid separation relative to eye width. */
export function eyeOpenness(upper: Pt[], lower: Pt[]): number {
  const w = Math.hypot(upper[0][0] - upper[upper.length - 1][0], upper[0][1] - upper[upper.length - 1][1]) || 1;
  let gap = 0;
  for (const t of [0.35, 0.5, 0.65]) {
    const a = sampleCurve(upper, t), b = sampleCurve(lower, t);
    gap += Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  return clamp((gap / 3 / w - 0.07) / 0.16, 0, 1);
}

/**
 * Builds lash fibers for one eye. upper/lower run outer -> inner corner.
 * up = face-local up unit vector (handles roll); fw = face width px (handles scale).
 */
export function buildLashFibers(
  style: LookSettings["lashesStyle"], upper: Pt[], lower: Pt[], up: Pt, fw: number, side: number,
): Fiber[] {
  const p = LASH[style] ?? LASH.natural;
  const out: Fiber[] = [];
  if (!(fw > 0) || upper.length < 2) return out;
  const open = eyeOpenness(upper, lower);
  const o = upper[0], inn = upper[upper.length - 1];
  const [ex, ey] = unit(o[0] - inn[0], o[1] - inn[1]);
  const [ux, uy] = up;
  // Near-closed: lashes rest outward/down over the lid instead of sticking up.
  const lift = 0.25 + 0.75 * open, lenScale = 0.55 + 0.45 * open;
  const count = Math.round(p.perSeg * 8 * 1.6);
  const seed = side * 977 + 13;
  for (let i = 0; i < count; i++) {
    // Clumped distribution: groups of 3 with a shared center, jittered within the group.
    const g = Math.floor(i / 3), gN = Math.ceil(count / 3);
    const gc = (g + 0.5 + (hash(g + seed) - 0.5) * 0.5) / gN;
    const t = clamp(0.03 + 0.92 * (gc + (hash(i * 1.7 + seed) - 0.5) * 0.9 / gN), 0.02, 0.97);
    if (t > 0.9 && hash(i + seed * 3) < 0.6) continue; // sparse inner corner
    const [rx, ry] = sampleCurve(upper, t);
    const a2 = sampleCurve(upper, Math.min(1, t + 0.01)), a1 = sampleCurve(upper, Math.max(0, t - 0.01));
    const [tgx, tgy] = unit(a1[0] - a2[0], a1[1] - a2[1]); // tangent pointing outward
    const sp = (style === "catEye" ? p.spread * (1 - t) + 0.15 : p.spread * (0.4 + 0.6 * (1 - t)))
      + (hash(i * 3.3 + seed) - 0.5) * 0.35 + (g % 2 ? 0.08 : -0.08);
    const [dx, dy] = unit(ux * 0.85 * lift + tgx * sp + ex * (1 - lift) * 0.6, uy * 0.85 * lift + tgy * sp + ey * (1 - lift) * 0.6);
    const inner = t > 0.78 ? 1 - (t - 0.78) * 2.6 : 1; // shorter inner-corner lashes
    const vary = 0.72 + 0.5 * hash(i * 5.1 + seed);
    const len = fw * p.base * lashLength(style, t, i) * vary * inner * lenScale;
    const curl = p.curl * (0.7 + 0.6 * hash(i * 7.7 + seed)) * lift;
    const tx = rx + dx * len + ux * len * curl * 0.35, ty = ry + dy * len + uy * len * curl * 0.35;
    // Control bows the fiber outward; curl bends the tip back upward.
    const cx = rx + dx * len * 0.55 - ux * len * curl * 0.12 + tgx * len * 0.08;
    const cy = ry + dy * len * 0.55 - uy * len * curl * 0.12 + tgy * len * 0.08;
    out.push({ rx, ry, cx, cy, tx, ty, w: Math.max(0.35, fw * p.thick * 0.42 * (0.7 + 0.5 * hash(i + seed * 2))), a: 0.55 + 0.4 * hash(i * 2.9 + seed) });
  }
  if (p.lower > 0 && lower.length > 1) {
    const lo = open * open; // vanish as the eye closes
    if (lo > 0.05) {
      const m = Math.round(10 * p.lower) + 4;
      for (let i = 0; i < m; i++) {
        const t = clamp(0.05 + 0.7 * (i + hash(i + seed * 5)) / m, 0, 0.8);
        const [rx, ry] = sampleCurve(lower, t);
        const [dx, dy] = unit(-ux * 0.9 + ex * 0.35, -uy * 0.9 + ey * 0.35);
        const len = fw * p.base * p.lower * 0.32 * (1.05 - t * 0.6) * (0.7 + 0.5 * hash(i * 4.1 + seed)) * lo;
        out.push({ rx, ry, cx: rx + dx * len * 0.5 + ex * len * 0.1, cy: ry + dy * len * 0.5 + ey * len * 0.1,
          tx: rx + dx * len, ty: ry + dy * len, w: Math.max(0.3, fw * p.thick * 0.25), a: 0.4 + 0.3 * hash(i + seed * 7) });
      }
    }
  }
  return out;
}

/** Closed tapered outline: root width w -> zero at tip. Returns [x,y,...] polygon via quadratic halves. */
export function fiberOutline(f: Fiber): { l: Pt; lc: Pt; r: Pt; rc: Pt; tip: Pt } {
  const [nx, ny] = unit(-(f.cy - f.ry), f.cx - f.rx);
  const mw = f.w * 0.45;
  return {
    l: [f.rx + nx * f.w, f.ry + ny * f.w], lc: [f.cx + nx * mw, f.cy + ny * mw],
    r: [f.rx - nx * f.w, f.ry - ny * f.w], rc: [f.cx - nx * mw, f.cy - ny * mw],
    tip: [f.tx, f.ty],
  };
}
