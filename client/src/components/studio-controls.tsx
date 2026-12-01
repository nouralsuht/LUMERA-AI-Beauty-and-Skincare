import { useState, type ReactNode } from "react";
import { ChevronDown, Plus } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/lib/i18n";
import { Slider } from "@/components/ui/slider";
import { EFFECT_INTENSITY, type EffectEnabledKey, type LookSettings } from "@/lib/look-settings";
import { cn } from "@/lib/utils";

export type Shade = { hex: string; en: string; ar: string; tone?: "warm" | "neutral" | "cool" };
type ColorKey = { [K in keyof LookSettings]: K extends `${string}Color` ? K : never }[keyof LookSettings];

const base = (en: string, ar: string, hex: string, tone: Shade["tone"]): Shade => ({ en, ar, hex, tone });
const BASE_SHADES: Shade[] = [
  base("Porcelain", "خزفي", "#f1d6c2", "cool"), base("Ivory", "عاجي", "#efd3b4", "neutral"), base("Vanilla", "فانيليا", "#e9c69f", "warm"),
  base("Light Rose", "وردي فاتح", "#dfb39f", "cool"), base("Sand", "رملي", "#d8ae86", "neutral"), base("Honey", "عسلي", "#cf9e6c", "warm"),
  base("Medium Rose", "وردي متوسط", "#bf8a72", "cool"), base("Caramel", "كراميل", "#b98058", "neutral"), base("Amber", "كهرماني", "#ad7342", "warm"),
  base("Mocha", "موكا", "#8e5f4a", "cool"), base("Chestnut", "كستنائي", "#7f5136", "neutral"), base("Sienna", "سيينا", "#7a4a2a", "warm"),
  base("Espresso", "إسبريسو", "#5a3a30", "cool"), base("Ebony", "أبنوسي", "#4a2f24", "neutral"), base("Deep Cocoa", "كاكاو داكن", "#4b2c1b", "warm"),
];
const lighten = (hex: string, amt: number) => "#" + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) + (255 - parseInt(hex.slice(i, i + 2), 16)) * amt)).toString(16).padStart(2, "0")).join("");

export const EXTRA_SHADES: Record<"foundation" | "concealer" | "contour" | "highlighter" | "eyeliner" | "lashes" | "brows", Shade[]> = {
  foundation: BASE_SHADES,
  concealer: BASE_SHADES.map((s) => ({ ...s, hex: lighten(s.hex, 0.12) })),
  contour: [
    { en: "Taupe", ar: "توبي", hex: "#8a6e62" }, { en: "Cocoa", ar: "كاكاو", hex: "#79533f" }, { en: "Bronze", ar: "برونزي", hex: "#8b5a35" },
    { en: "Walnut", ar: "جوزي", hex: "#5e3d2b" }, { en: "Umber", ar: "أومبر", hex: "#43291e" },
  ],
  highlighter: [
    { en: "Pearl", ar: "لؤلؤي", hex: "#f6e7e1" }, { en: "Champagne", ar: "شمبانيا", hex: "#f3d4aa" }, { en: "Rose Gold", ar: "ذهبي وردي", hex: "#e8b4a0" },
    { en: "Gold", ar: "ذهبي", hex: "#e2b56b" }, { en: "Bronze Glow", ar: "توهج برونزي", hex: "#c98d55" },
  ],
  eyeliner: [
    { en: "Black", ar: "أسود", hex: "#20191b" }, { en: "Brown", ar: "بني", hex: "#4a2e22" }, { en: "Plum", ar: "برقوقي", hex: "#4f2340" },
    { en: "Navy", ar: "كحلي", hex: "#1f2a4d" }, { en: "Emerald", ar: "زمردي", hex: "#1f5a4a" }, { en: "Bronze", ar: "برونزي", hex: "#7a5530" },
  ],
  lashes: [
    { en: "Black", ar: "أسود", hex: "#20191b" }, { en: "Soft Black", ar: "أسود ناعم", hex: "#332a2c" }, { en: "Brown", ar: "بني", hex: "#4a2e22" },
    { en: "Plum", ar: "برقوقي", hex: "#3e2236" },
  ],
  brows: [
    { en: "Taupe", ar: "توبي", hex: "#8a6e5c" }, { en: "Soft Brown", ar: "بني ناعم", hex: "#7a5541" }, { en: "Cocoa", ar: "كاكاو", hex: "#5e4034" },
    { en: "Auburn", ar: "كستنائي محمر", hex: "#6e3b2a" }, { en: "Espresso", ar: "إسبريسو", hex: "#3b2a24" }, { en: "Soft Black", ar: "أسود ناعم", hex: "#2a2224" },
  ],
};

export function ShadeRow({ look, onChange, enabledKey, colorKey, label, shades, toneGrid, children }: {
  look: LookSettings; onChange: (patch: Partial<LookSettings>) => void; enabledKey: EffectEnabledKey; colorKey: ColorKey;
  label: string; shades: Shade[]; toneGrid?: boolean; children?: ReactNode;
}) {
  const { tr } = useI18n();
  const on = look[enabledKey];
  const intensityKey = EFFECT_INTENSITY[enabledKey];
  const strength = look[intensityKey];
  const strengthLabel = `${label}: ${tr("Intensity", "الشدة")}`;
  const value = look[colorKey].toLowerCase();
  const current = shades.find((s) => s.hex === value);
  const toneLabel = { warm: tr("Warm", "دافئ"), neutral: tr("Neutral", "محايد"), cool: tr("Cool", "بارد") };
  const pick = (hex: string) => onChange({ [colorKey]: hex, [enabledKey]: true } as Partial<LookSettings>);
  const swatch = (s: Shade) => {
    const name = tr(s.en, s.ar) + (s.tone ? ` · ${toneLabel[s.tone]}` : "");
    const sel = value === s.hex;
    return (
      <button key={s.hex} type="button" onClick={() => pick(s.hex)} aria-pressed={sel} aria-label={name} title={name} data-testid={`shade-${colorKey}-${s.hex.slice(1)}`}
        className={cn("relative h-8 w-8 rounded-full transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
          sel && "ring-2 ring-primary ring-offset-2 ring-offset-card")} style={{ background: s.hex }}>
        {sel && <span className="absolute inset-0 m-auto h-2 w-2 rounded-full bg-[#fcfaf8] shadow" />}
      </button>
    );
  };
  return (
    <div className={cn("rounded-2xl border p-4 transition", on ? "bg-card" : "bg-muted/40")} data-testid={`row-${colorKey}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-primary">
          <span className="h-4 w-4 shrink-0 rounded-full ring-2 ring-white" style={{ background: look[colorKey] }} />
          {label}
          <span className={cn("truncate text-xs font-normal text-muted-foreground", !on && "opacity-70")}>{current ? tr(current.en, current.ar) : tr("Custom", "مخصص")}</span>
        </span>
        <Switch checked={on} onCheckedChange={(v) => onChange({ [enabledKey]: v } as Partial<LookSettings>)} data-testid={`switch-${enabledKey}`} aria-label={label} />
      </div>
      <div className={cn("mt-3", !on && "opacity-60")}>
        {toneGrid ? (
          <div className="space-y-2">
            {(["warm", "neutral", "cool"] as const).map((t) => (
              <div key={t} className="flex items-center gap-2" role="group" aria-label={toneLabel[t]}>
                <span className="w-14 shrink-0 text-[11px] text-muted-foreground">{toneLabel[t]}</span>
                <div className="flex flex-wrap gap-1.5">{shades.filter((s) => s.tone === t).map(swatch)}</div>
              </div>
            ))}
          </div>
        ) : <div className="flex flex-wrap gap-2">{shades.map(swatch)}</div>}
        <div className="mt-3 flex items-center gap-2">
          <label className="relative grid h-8 w-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed text-muted-foreground focus-within:ring-2 focus-within:ring-ring" title={tr("Custom color", "لون مخصص")}>
            <Plus className="h-3.5 w-3.5" />
            <input type="color" value={look[colorKey]} onChange={(e) => pick(e.target.value)} aria-label={`${label}: ${tr("Custom color", "لون مخصص")}`} className="absolute inset-0 cursor-pointer opacity-0" data-testid={`input-color-${colorKey}`} />
          </label>
          <span className="text-xs text-muted-foreground">{tr("Custom", "مخصص")}</span>
          <span className="ms-auto font-mono text-[11px] uppercase text-muted-foreground" dir="ltr">{look[colorKey]}</span>
        </div>
        {children}
        <div className="mt-3">
          <div className="flex justify-between text-[11px] text-muted-foreground"><span>{tr("Intensity", "الشدة")}</span><span className="tabular-nums" dir="ltr" data-testid={`text-${intensityKey}`}>{Math.round(strength * 100)}%</span></div>
          <Slider className="mt-2" value={[Math.round(strength * 100)]} min={0} max={100} step={1} onValueChange={(v) => onChange({ [intensityKey]: v[0] / 100, [enabledKey]: true } as Partial<LookSettings>)} aria-label={strengthLabel} data-testid={`slider-${intensityKey}`} />
        </div>
      </div>
    </div>
  );
}

export function ControlGroup({ title, hint, count, defaultOpen = true, children, id }: { title: string; hint: string; count: number; defaultOpen?: boolean; children: ReactNode; id: string }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-[1.6rem] border bg-[#f8f0f3]/60 p-2 dark:bg-card/50">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={`group-${id}`} data-testid={`button-group-${id}`}
        className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="flex-1">
          <span className="eyebrow block">{title}</span>
          <span className="text-xs text-muted-foreground">{hint}</span>
        </span>
        {count > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold tabular-nums text-primary-foreground">{count}</span>}
        <ChevronDown className={cn("h-4 w-4 text-primary transition-transform", open && "rotate-180")} />
      </button>
      {open && <div id={`group-${id}`} className="space-y-2 p-1 pt-0">{children}</div>}
    </section>
  );
}

export function StylePicker<T extends string>({ label, value, options, onChange, testid }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; testid: string;
}) {
  return (
    <div className="mt-3" role="group" aria-label={label}>
      <span className="mb-1.5 block text-[11px] text-muted-foreground">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button key={o.value} type="button" onClick={() => onChange(o.value)} aria-pressed={value === o.value} data-testid={`${testid}-${o.value}`}
            className={cn("rounded-full border px-3 py-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              value === o.value ? "border-primary bg-primary text-primary-foreground" : "bg-card text-primary hover:border-[var(--orchid)]")}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
