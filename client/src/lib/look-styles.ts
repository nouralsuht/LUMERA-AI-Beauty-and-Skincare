import type { LookSettings } from "./look-settings";

/** Pure, testable style parameters. All lengths are fractions of face width. */
export type CoverageParams = { alpha: number; blur: number; feather: number; evenPass: number };
export const COVERAGE: Record<LookSettings["foundationCoverage"], CoverageParams> = {
  light: { alpha: 0.18, blur: 0.024, feather: 0.16, evenPass: 0 },
  medium: { alpha: 0.32, blur: 0.018, feather: 0.14, evenPass: 0 },
  // Full adds a second soft evening pass, but stays translucent so skin texture shows through.
  full: { alpha: 0.46, blur: 0.014, feather: 0.12, evenPass: 0.16 },
};

export type LinerParams = {
  width: number; innerTaper: number; wingLen: number; wingLift: number;
  blur: number; lower: number; alpha: number; innerFlick: number;
};
export const LINER: Record<LookSettings["eyelinerStyle"], LinerParams> = {
  thin:    { width: 0.0045, innerTaper: 0.35, wingLen: 0,     wingLift: 0,     blur: 0.0006, lower: 0,    alpha: 0.85, innerFlick: 0 },
  classic: { width: 0.008,  innerTaper: 0.5,  wingLen: 0.012, wingLift: 0.004, blur: 0.0008, lower: 0,    alpha: 0.9,  innerFlick: 0 },
  winged:  { width: 0.01,   innerTaper: 0.45, wingLen: 0.05,  wingLift: 0.028, blur: 0.0007, lower: 0,    alpha: 0.92, innerFlick: 0 },
  catEye:  { width: 0.012,  innerTaper: 0.4,  wingLen: 0.068, wingLift: 0.042, blur: 0.0007, lower: 0.5,  alpha: 0.94, innerFlick: 0.012 },
  smoky:   { width: 0.02,   innerTaper: 0.7,  wingLen: 0.02,  wingLift: 0.01,  blur: 0.009,  lower: 0.9,  alpha: 0.62, innerFlick: 0 },
  graphic: { width: 0.017,  innerTaper: 0.8,  wingLen: 0.085, wingLift: 0.03,  blur: 0.0004, lower: 0.35, alpha: 0.97, innerFlick: 0.018 },
};

export type LashParams = { perSeg: number; base: number; thick: number; curl: number; lower: number; spread: number };
export const LASH: Record<LookSettings["lashesStyle"], LashParams> = {
  natural: { perSeg: 2, base: 0.022, thick: 0.0035, curl: 0.35, lower: 0,   spread: 0.48 },
  wispy:   { perSeg: 3, base: 0.028, thick: 0.003,  curl: 0.45, lower: 0,   spread: 0.6 },
  volume:  { perSeg: 5, base: 0.03,  thick: 0.0048, curl: 0.4,  lower: 0.4, spread: 0.45 },
  catEye:  { perSeg: 3, base: 0.026, thick: 0.004,  curl: 0.3,  lower: 0,   spread: 0.95 },
  doll:    { perSeg: 4, base: 0.032, thick: 0.004,  curl: 0.55, lower: 0.6, spread: 0.15 },
};

/** Lash length multiplier along the lid. t = 0 at outer corner, 1 at inner corner; i = hair index. */
export function lashLength(style: LookSettings["lashesStyle"], t: number, i: number): number {
  switch (style) {
    case "natural": return 0.75 + 0.45 * (1 - t);
    case "wispy": return (0.7 + 0.45 * (1 - t)) * (i % 3 === 0 ? 1.35 : i % 3 === 1 ? 0.7 : 0.95);
    case "volume": return 0.95 + 0.35 * (1 - t);
    case "catEye": return 0.45 + 1.25 * (1 - t) * (1 - t);
    case "doll": return 0.6 + 0.85 * Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
  }
}

export type BrowParams = { fill: number; hairs: number; hairAlpha: number; blur: number; outline: number; lift: number };
export const BROW: Record<LookSettings["browsStyle"], BrowParams> = {
  natural:   { fill: 0.42, hairs: 0.6, hairAlpha: 0.35, blur: 0.008, outline: 0,    lift: 0 },
  defined:   { fill: 0.72, hairs: 0.3, hairAlpha: 0.3,  blur: 0.0025, outline: 0.55, lift: 0 },
  feathered: { fill: 0.22, hairs: 1.6, hairAlpha: 0.6,  blur: 0.004, outline: 0,    lift: 0.35 },
};
