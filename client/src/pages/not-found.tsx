import { Link } from "wouter";
import { Sparkle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { tr } = useI18n();
  return (
    <div className="aura flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <Sparkle className="twinkle h-8 w-8 text-[var(--champagne)]" />
      <p className="font-display mt-6 text-7xl italic text-[var(--orchid)]">404</p>
      <h1 className="font-display mt-2 text-3xl text-primary">{tr("This page wandered off.", "هذه الصفحة غير موجودة.")}</h1>
      <Link href="/" className="mt-8 inline-flex h-11 items-center rounded-full bg-primary px-6 text-sm text-primary-foreground" data-testid="link-404-home">{tr("Back home", "العودة للرئيسية")}</Link>
    </div>
  );
}
