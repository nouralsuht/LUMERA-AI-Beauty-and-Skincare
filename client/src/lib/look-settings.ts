import type { LookInput } from "@workspace/api-client-react";

export const FOUNDATION_COVERAGES = ["light", "medium", "full"] as const;
export const EYELINER_STYLES = ["thin", "classic", "winged", "catEye", "smoky", "graphic"] as const;
export const LASHES_STYLES = ["natural", "wispy", "volume", "catEye", "doll"] as const;
export const BROWS_STYLES = ["natural", "defined", "feathered"] as const;

export const EXTRA_DEFAULTS = {
  teethWhitening: 0,
  foundationColor: "#c99b78", foundationEnabled: false, foundationCoverage: "medium" as (typeof FOUNDATION_COVERAGES)[number],
  concealerColor: "#dcb591", concealerEnabled: false,
  contourColor: "#79533f", contourEnabled: false,
  highlighterColor: "#f3d4aa", highlighterEnabled: false,
  eyelinerColor: "#20191b", eyelinerEnabled: false, eyelinerStyle: "classic" as (typeof EYELINER_STYLES)[number],
  lashesColor: "#20191b", lashesEnabled: false, lashesStyle: "natural" as (typeof LASHES_STYLES)[number],
  browsEnabled: false, browsColor: "#5e4034", browsStyle: "natural" as (typeof BROWS_STYLES)[number], browsIntensity: 0.5,
};

export type LookSettings = Required<Omit<LookInput, "name">>;

/** Every toggleable effect and the key holding its own 0..1 strength. */
export const EFFECT_INTENSITY = {
  lipEnabled: "lipIntensity", blushEnabled: "blushIntensity", eyeEnabled: "eyeIntensity",
  foundationEnabled: "foundationIntensity", concealerEnabled: "concealerIntensity", contourEnabled: "contourIntensity",
  highlighterEnabled: "highlighterIntensity", eyelinerEnabled: "eyelinerIntensity", lashesEnabled: "lashesIntensity",
  browsEnabled: "browsIntensity",
} as const satisfies Record<string, keyof LookSettings>;
export type EffectEnabledKey = keyof typeof EFFECT_INTENSITY;
export type EffectIntensityKey = (typeof EFFECT_INTENSITY)[EffectEnabledKey];
/** The nine strengths that inherit the legacy global intensity when absent (brows were always separate). */
export const INHERITED_INTENSITY_KEYS = [
  "lipIntensity", "blushIntensity", "eyeIntensity", "foundationIntensity", "concealerIntensity",
  "contourIntensity", "highlighterIntensity", "eyelinerIntensity", "lashesIntensity",
] as const satisfies readonly EffectIntensityKey[];
export const DEFAULT_EFFECT_INTENSITY = 0.65;

/** Consistent per-effect strengths applied whenever a preset is chosen. */
export function presetIntensities(): Pick<LookSettings, EffectIntensityKey> {
  const out = { browsIntensity: EXTRA_DEFAULTS.browsIntensity } as Pick<LookSettings, EffectIntensityKey>;
  for (const k of INHERITED_INTENSITY_KEYS) out[k] = DEFAULT_EFFECT_INTENSITY;
  return out;
}

const HEX = /^#[0-9a-fA-F]{6}$/;
const oneOf = <T extends string>(list: readonly T[], v: unknown, d: T): T => (list as readonly unknown[]).includes(v) ? (v as T) : d;
const clamp01 = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : d);

/** Replace, never merge with the active look: legacy looks must clear new effects. */
export function normalizeLook(input: Omit<LookInput, "name">): LookSettings {
  const src = input as Record<string, unknown>;
  const D = EXTRA_DEFAULTS as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(D)) {
    const d = D[key], v = src[key];
    if (key.endsWith("Color")) out[key] = typeof v === "string" && HEX.test(v) ? v.toLowerCase() : d;
    else if (key.endsWith("Enabled")) out[key] = typeof v === "boolean" ? v : d;
    else out[key] = v;
  }
  out.foundationCoverage = oneOf(FOUNDATION_COVERAGES, src.foundationCoverage, EXTRA_DEFAULTS.foundationCoverage);
  out.eyelinerStyle = oneOf(EYELINER_STYLES, src.eyelinerStyle, EXTRA_DEFAULTS.eyelinerStyle);
  out.lashesStyle = oneOf(LASHES_STYLES, src.lashesStyle, EXTRA_DEFAULTS.lashesStyle);
  out.browsStyle = oneOf(BROWS_STYLES, src.browsStyle, EXTRA_DEFAULTS.browsStyle);
  const legacy = clamp01(src.intensity, DEFAULT_EFFECT_INTENSITY);
  // Explicit values (including 0) win; legacy looks inherit their old global intensity.
  for (const key of INHERITED_INTENSITY_KEYS) out[key] = clamp01(src[key], legacy);
  // Brows were stored separately; a legacy global 0 rendered nothing, so suppress brows then.
  const isLegacy = INHERITED_INTENSITY_KEYS.every((key) => src[key] === undefined);
  out.browsIntensity = isLegacy && src.intensity === 0 ? 0 : clamp01(src.browsIntensity, EXTRA_DEFAULTS.browsIntensity);
  // Deliberately copy settings only, not saved-look metadata or image data.
  for (const key of ["lipColor", "blushColor", "eyeColor", "lipEnabled", "blushEnabled", "eyeEnabled"]) out[key] = src[key];
  // Compatibility metadata only; renderers never read it.
  out.intensity = legacy;
  out.teethWhitening = clamp01(src.teethWhitening, 0);
  return out as LookSettings;
}

const r2 = (v: number) => Math.round(v * 100) / 100;
/** Whole look with every strength rounded; explicit 0 stays 0. */
export function roundedStrengths(look: LookSettings): LookSettings {
  const out = { ...look, intensity: r2(look.intensity), browsIntensity: r2(look.browsIntensity) };
  for (const k of INHERITED_INTENSITY_KEYS) out[k] = r2(look[k]);
  return out;
}


export function lookPreviewKey(userId: string, lookId?: number): string {
  const prefix = `lumera-studio-preview:${userId}:`;
  return lookId === undefined ? prefix : prefix + lookId;
}

export function clearLookPreviews(userId: string): void {
  try {
    const prefix = lookPreviewKey(userId);
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) localStorage.removeItem(key);
    }
  } catch {
    // Storage can be disabled by the browser.
  }
}