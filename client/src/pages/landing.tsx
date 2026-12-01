import { useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, Bell, CalendarDays, Sparkle, Sun, Moon, ShieldCheck, Camera, ScanLine, Layers } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const img = (n: string) => `${import.meta.env.BASE_URL}images/${n}.webp`;

function Compare({ before, after, beforeAlt, afterAlt, note }: { before: string; after: string; beforeAlt: string; afterAlt: string; note: string }) {
  const [v, setV] = useState(50);
  const { tr } = useI18n();
  return (
    <figure>
      <div className="relative isolate aspect-[4/5] overflow-hidden rounded-[1.35rem] bg-[#e6ccbd] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-[#694760]" dir="ltr">
        <img src={before} alt={beforeAlt} width={880} height={1100} fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
        <img src={after} alt={afterAlt} width={880} height={1100} className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 0 0 ${v}%)` }} />
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#fcfaf8]" style={{ left: `${v}%` }} />
        <div className="pointer-events-none absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#fcfaf8] text-primary shadow-lg" style={{ left: `${v}%` }}>
          <span className="text-xs font-semibold">&#8596;</span>
        </div>
        <span className="absolute left-4 top-4 rounded-full bg-[#fcfaf8]/85 px-3 py-1 text-[10px] font-semibold tracking-[.2em] text-primary">{tr("BEFORE", "قبل")}</span>
        <span className="absolute right-4 top-4 rounded-full bg-[var(--plum)]/85 px-3 py-1 text-[10px] font-semibold tracking-[.2em] text-[#fcfaf8]">{tr("AFTER", "بعد")}</span>
        <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label={tr("Compare before and after", "قارني قبل وبعد")} data-testid="slider-compare" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 select-none" />
      </div>
      <figcaption className="mt-3 text-xs text-[#624755]">{note}</figcaption>
    </figure>
  );
}

export default function Landing() {
  const { tr } = useI18n();
  const [look, setLook] = useState<"natural" | "rose" | "bold" | "smokey">("rose");
  const looks = [
    { id: "natural" as const, n: "01", name: tr("Natural Glow", "إشراقة طبيعية"), tags: tr("Fresh · Everyday · Radiant", "منعشة · يومية · مشرقة") },
    { id: "rose" as const, n: "02", name: tr("Soft Rose Glam", "وردي ناعم"), tags: tr("Romantic · Pink · Elegant", "رومانسية · وردية · أنيقة") },
    { id: "bold" as const, n: "03", name: tr("Bold Glam", "جرأة لافتة"), tags: tr("Defined · Evening · Statement", "محددة · مسائية · لافتة") },
    { id: "smokey" as const, n: "04", name: tr("Smokey Eyes", "عيون دخانية"), tags: tr("Smokey · Dramatic · Evening", "دخانية · درامية · مسائية") },
  ];
  const strip = [tr("BEAUTY MEETS TECHNOLOGY", "╪º┘ä╪¼┘à╪º┘ä ┘è┘ä╪¬┘é┘è ╪¿╪º┘ä╪¬┘é┘å┘è╪⌐"), tr("YOUR FACE ┬╖ YOUR SHADES", "┘ê╪¼┘ç┘â ┬╖ ╪ú┘ä┘ê╪º┘å┘â"), tr("SKINCARE MADE PERSONAL", "╪╣┘å╪º┘è╪⌐ ╪┤╪«╪╡┘è╪⌐ ╪¿╪º┘ä╪¿╪┤╪▒╪⌐"), tr("USE WHAT YOU ALREADY OWN", "╪º╪│╪¬╪«╪»┘à┘è ┘à╪º ╪¬┘à┘ä┘â┘è┘å┘ç")];

  return (
    <div className="overflow-x-clip">
      <section aria-labelledby="landing-title" className="landing-masthead">
        <div className="mx-auto grid max-w-[1440px] items-center gap-7 px-5 pb-8 pt-3 text-[#392637] sm:gap-10 sm:px-10 sm:pb-12 sm:pt-5 lg:grid-cols-[.86fr_1.14fr] lg:gap-12 xl:px-16">
          <div className="flex min-w-0 flex-col items-start justify-center px-1 pt-5 sm:px-2 sm:pt-0">
            <h1 id="landing-title" className="landing-headline text-balance text-[clamp(2.65rem,5.6vw,5.35rem)] font-semibold leading-[1.02] tracking-[-.045em]">
              {tr("Know your skin.", "تعرّفي على بشرتك.")}
              <em className="font-display mt-1 block font-medium tracking-normal text-[#75485d]">
                {tr("Make it your look.", "واختاري إطلالتك.")}
              </em>
            </h1>
            <p className="landing-summary mt-6 max-w-[34rem] text-base leading-relaxed text-[#624755] sm:text-lg">
              {tr(
                "Explore visible skin details and try makeup on your own photo or live camera.",
                "استكشفي التفاصيل الظاهرة على بشرتك وجرّبي المكياج على صورتك أو مباشرة بالكاميرا.",
              )}
            </p>
            <div className="landing-actions mt-8 flex flex-wrap items-center gap-3">
              <Link href="/skin" data-testid="link-hero-skin" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#452d45] px-6 font-medium text-white transition hover:bg-[#603b57] motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4">
                {tr("Start skin analysis", "ابدئي تحليل البشرة")}
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
              </Link>
              <Link href="/studio" data-testid="link-hero-studio" className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 font-medium text-[#452d45] transition hover:bg-white/45 focus-visible:outline-2 focus-visible:outline-offset-4">
                {tr("Try makeup", "جرّبي المكياج")}
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 rtl:-scale-x-100" />
              </Link>
            </div>
          </div>
          <div className="landing-portrait mx-auto w-full min-w-0 max-w-[36rem] rounded-[1.65rem] border border-white/80 bg-[#fff9f2]/60 p-3 shadow-[0_24px_60px_-45px_#67445c] lg:ms-auto lg:me-0">
          <Compare
            before={img("hero-before-bare-wide")}
            after={img("hero-after-wide")}
            beforeAlt={tr("Styling portrait before makeup", "صورة توضيحية قبل المكياج")}
            afterAlt={tr("Styling portrait after makeup", "صورة توضيحية بعد المكياج")}
            note={tr("Drag to compare two illustrative makeup portraits.", "اسحبي لمقارنة صورتين توضيحيتين للمكياج.")}
          />
          </div>
        </div>
      </section>

      {/* STRIP */}
      <div className="overflow-hidden bg-[var(--plum)] py-4 text-[#eacdd5]" aria-hidden>
        <div className="marquee flex w-max gap-12 whitespace-nowrap font-display text-lg italic" dir="ltr">
          {[...strip, ...strip, ...strip, ...strip].map((s, i) => (
            <span key={i} className="flex items-center gap-12">{s} <Sparkle className="h-3 w-3 text-[var(--champagne)]" /></span>
          ))}
        </div>
      </div>

      {/* DISCOVER */}
      <section id="discover" className="mx-auto max-w-[1280px] px-5 py-24 md:px-8">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="eyebrow">{tr("Explore LUMÉRA", "اكتشفي LUMÉRA")}</p>
            <h2 className="font-display mt-4 text-5xl leading-[1.02] text-primary">{tr("Your beauty.", "جمالك.")}<br /><em className="display-em">{tr("Your experience.", "تجربتك.")}</em></h2>
            <p className="mt-5 max-w-sm text-muted-foreground">{tr("Four quiet tools that work together, so the advice comes from your answers, your skin and your shelf.", "أربع أدوات هادئة تعمل معًا، لتأتي النصيحة من إجاباتك وبشرتك ورفّك.")}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: <Layers className="h-5 w-5" />, n: "01", t: tr("Private makeup studio", "استوديو مكياج خاص"), d: tr("Lipstick, blush and eyeshadow follow 478 landmarks of your face, live or on a photo. Nothing is uploaded.", "أحمر الشفاه والبلشر وظلال العيون تتبع 478 نقطة من وجهك، مباشرة أو على صورة. لا يُرفع شيء."), href: "/studio" },
              { icon: <ScanLine className="h-5 w-5" />, n: "02", t: tr("Skin profile & photo read", "ملف البشرة وقراءة الصورة"), d: tr("Five questions, then an optional photo for cosmetic observations, with clear limits.", "خمسة أسئلة ثم صورة اختيارية لملاحظات تجميلية بحدود واضحة."), href: "/skin" },
              { icon: <Camera className="h-5 w-5" />, n: "03", t: tr("Your shelf, read for you", "رفّك يُقرأ لكِ"), d: tr("Photograph a label front and back. You confirm every word before it is saved.", "صوّري الملصق من الأمام والخلف. تؤكدين كل كلمة قبل الحفظ."), href: "/products" },
              { icon: <Sun className="h-5 w-5" />, n: "04", t: tr("A routine that fits", "روتين يناسبك"), d: tr("Morning and evening steps built around what you own, plus gaps worth filling.", "خطوات صباحية ومسائية مبنية على ما تملكين، مع ما قد ينقصك."), href: "/routine" },
            ].map((f, i) => (
              <Link key={f.n} href={f.href} data-testid={`card-feature-${f.n}`} className={`lift group flex flex-col rounded-[1.6rem] border bg-card p-7 ${i % 2 ? "sm:translate-y-8" : ""}`}>
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-secondary text-[var(--rose)]">{f.icon}</span>
                  <span className="text-[11px] font-semibold tracking-[.2em] text-muted-foreground">{f.n}</span>
                </div>
                <h3 className="font-display mt-6 text-2xl text-primary">{f.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
                <ArrowUpRight className="mt-6 h-4 w-4 text-[var(--rose)] transition group-hover:translate-x-1 rtl:-scale-x-100" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* STUDIO LOOKS */}
      <section className="bg-[var(--aubergine)] py-24 text-[#fcfaf8]">
        <div className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 md:px-8 lg:grid-cols-2">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem]">
            {looks.map((l) => (
              <img key={l.id} src={img(l.id)} alt={l.name} className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700" style={{ opacity: look === l.id ? 1 : 0 }} />
            ))}
            <span className="absolute bottom-4 start-4 rounded-full bg-black/40 px-3 py-1 text-[11px] text-[#eacdd5] backdrop-blur">{tr("Prepared inspiration photos", "صور إلهام مُعدة مسبقًا")}</span>
          </div>
          <div>
            <p className="eyebrow !text-[#eacdd5]">{tr("Curated beauty looks", "إطلالات منتقاة")}</p>
            <h2 className="font-display mt-4 text-5xl leading-[1.02]">{tr("Find your", "اعثري على")}<br /><em className="italic text-[#d7a8c6]">{tr("beauty mood.", "مزاجك الجمالي.")}</em></h2>
            <p className="mt-5 max-w-md text-[#eacdd5]/80">{tr("Each mood is a starting palette in the studio. Apply it to your own face, then tune every shade.", "كل مزاج هو لوحة بداية في الاستوديو. طبّقيه على وجهك ثم عدّلي كل لون.")}</p>
            <div className="mt-8 space-y-2">
              {looks.map((l) => (
                <button key={l.id} type="button" onClick={() => setLook(l.id)} data-testid={`button-look-${l.id}`} aria-pressed={look === l.id}
                  className={`flex w-full items-center gap-5 rounded-2xl border px-5 py-4 text-start transition ${look === l.id ? "border-[#eacdd5]/60 bg-white/10" : "border-white/10 hover:bg-white/5"}`}>
                  <span className="text-xs tracking-[.2em] text-[#d7a8c6]">{l.n}</span>
                  <span className="flex-1"><strong className="font-display block text-xl font-medium">{l.name}</strong><small className="text-[#eacdd5]/70">{l.tags}</small></span>
                  <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
                </button>
              ))}
            </div>
            <Link href={`/studio?look=${look}`} data-testid="link-open-studio" className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#eacdd5] px-6 font-medium text-primary transition hover:bg-white">
              {tr("Open the studio", "افتحي الاستوديو")} <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </section>

      {/* SKINCARE */}
      <section className="mx-auto grid max-w-[1280px] items-center gap-14 px-5 py-24 md:px-8 lg:grid-cols-2">
        <div className="relative order-2 lg:order-1">
          <img src={img("skin")} alt={tr("Natural skin portrait", "صورة للبشرة الطبيعية")} className="aspect-[4/5] w-full rounded-[2rem] object-cover" />
        </div>
        <div className="order-1 lg:order-2">
          <p className="eyebrow">{tr("Personalized skincare", "عناية مخصصة")}</p>
          <h2 className="font-display mt-4 text-5xl leading-[1.02] text-primary">{tr("Your skin deserves", "بشرتك تستحق")}<br /><em className="display-em">{tr("its own story.", "قصتها الخاصة.")}</em></h2>
          <ol className="mt-10 space-y-6">
            {[
              [tr("Explore your skin profile", "استكشفي ملف بشرتك"), tr("Five short questions, plus safety notes like pregnancy.", "خمسة أسئلة قصيرة مع ملاحظات السلامة مثل الحمل.")],
              [tr("Organize your products", "نظّمي منتجاتك"), tr("A shelf of what you already own.", "رف لما تملكينه بالفعل.")],
              [tr("Build your routine", "ابني روتينك"), tr("Morning and evening rituals from your shelf.", "طقوس صباحية ومسائية من رفّك.")],
              [tr("Stay on rhythm", "حافظي على الإيقاع"), tr("Reminders in the app, or added to your calendar.", "تذكيرات في التطبيق أو في تقويمك.")],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-5 border-b border-border pb-6">
                <span className="font-display text-3xl italic text-[var(--orchid)]">0{i + 1}</span>
                <div><h3 className="font-medium text-primary">{t}</h3><p className="mt-1 text-sm text-muted-foreground">{d}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-[var(--rose)]" /> {tr("AI cosmetic observations are not a medical diagnosis.", "ملاحظات الذكاء الاصطناعي التجميلية ليست تشخيصًا طبيًا.")}</p>
        </div>
      </section>

      {/* ROUTINE */}
      <section className="bg-[#f8f0f3] py-24 dark:bg-card">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8">
          <div className="text-center">
            <p className="eyebrow">{tr("Your daily beauty ritual", "طقسك الجمالي اليومي")}</p>
            <h2 className="font-display mt-4 text-5xl leading-[1.02] text-primary">{tr("A little routine.", "روتين صغير.")} <em className="display-em">{tr("A lot of care.", "عناية كبيرة.")}</em></h2>
          </div>
          <div className="mx-auto mt-14 grid max-w-4xl gap-5 md:grid-cols-2">
            {[
              { icon: <Sun className="h-5 w-5" />, t: tr("Morning ritual", "طقس الصباح"), s: [tr("Gentle cleanser", "منظف لطيف"), tr("Moisturizer", "مرطب"), tr("Broad-spectrum sunscreen", "واقي شمس واسع الطيف")] },
              { icon: <Moon className="h-5 w-5" />, t: tr("Evening ritual", "طقس المساء"), s: [tr("Makeup removal", "إزالة المكياج"), tr("Gentle cleanser", "منظف لطيف"), tr("Moisturizer", "مرطب")] },
            ].map((r) => (
              <article key={r.t} className="rounded-[1.6rem] border bg-card p-8">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[var(--plum)] text-[#eacdd5]">{r.icon}</span>
                <h3 className="font-display mt-5 text-3xl text-primary">{r.t}</h3>
                <ul className="mt-5 space-y-3">{r.s.map((x, i) => <li key={x} className="flex gap-4 text-sm"><span className="text-[var(--rose)]">0{i + 1}</span>{x}</li>)}</ul>
                <p className="mt-6 text-xs text-muted-foreground">{tr("Example categories. Yours is built from your shelf.", "فئات مثال. روتينك يُبنى من رفّك.")}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="landing-reminders-title" className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24">
        <div className="grid items-center gap-8 rounded-[2rem] border bg-card p-6 sm:p-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <Bell aria-hidden="true" className="size-6 text-[var(--rose)]" />
            <h2 id="landing-reminders-title" className="mt-5 font-display text-4xl leading-tight text-primary sm:text-5xl">
              {tr("Make time for", "خصّصي وقت")} <em className="display-em">{tr("your routine.", "لروتينك.")}</em>
            </h2>
            <p className="mt-4 max-w-md text-muted-foreground">
              {tr("Choose when you want a reminder, or add your routine to your calendar.", "اختاري وقت التذكير اللي بناسبك، أو ضيفي روتينك لتقويمك.")}
            </p>
            <Link href="/settings#reminders" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              {tr("Set up reminders", "اضبطي التذكيرات")}
              <ArrowUpRight aria-hidden="true" className="size-4 rtl:-scale-x-100" />
            </Link>
          </div>
          <div className="rounded-3xl border bg-secondary/40 p-4 sm:p-5">
            <p className="mb-3 px-2 text-sm font-medium text-muted-foreground">{tr("Example schedule", "مثال على المواعيد")}</p>
            <ul className="space-y-2">
              {[
                { Icon: Sun, title: tr("Morning routine", "روتين الصباح"), value: tr("8:00 AM", "٨:٠٠ صباحًا") },
                { Icon: Moon, title: tr("Evening routine", "روتين المساء"), value: tr("9:00 PM", "٩:٠٠ مساءً") },
                { Icon: CalendarDays, title: tr("Calendar export", "إضافة للتقويم"), value: ".ics" },
              ].map(({ Icon, title, value }) => (
                <li key={title} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border bg-card px-4 py-3.5 text-sm">
                  <span className="flex items-center gap-3 font-medium text-primary"><Icon aria-hidden="true" className="size-4 shrink-0 text-[var(--rose)]" />{title}</span>
                  <span className="text-muted-foreground">{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="aura relative overflow-hidden rounded-[2.2rem] border bg-card px-8 py-16 text-center md:py-20">
          <Sparkle className="twinkle mx-auto h-6 w-6 text-[var(--champagne)]" />
          <h2 className="font-display mx-auto mt-5 max-w-2xl text-4xl leading-tight text-primary md:text-6xl">{tr("Begin with five questions.", "ابدئي بخمسة أسئلة.")} <em className="display-em">{tr("Keep what feels like you.", "واحتفظي بما يشبهك.")}</em></h2>
          <p className="mx-auto mt-5 max-w-lg text-muted-foreground">{tr("Free to start, with a monthly AI allowance. The makeup studio is free and works without an account.", "البداية مجانية مع رصيد ذكاء اصطناعي شهريًا. استوديو المكياج مجاني ويعمل دون حساب.")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/sign-up" data-testid="link-cta-sign-up" className="inline-flex h-12 items-center rounded-full bg-primary px-7 font-medium text-primary-foreground transition hover:bg-[var(--orchid)]">{tr("Create your space", "أنشئي مساحتك")}</Link>
            <Link href="/plans" data-testid="link-cta-plans" className="inline-flex h-12 items-center rounded-full border border-primary/25 px-7 font-medium text-primary transition hover:bg-secondary">{tr("See plans", "عرض الخطط")}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
