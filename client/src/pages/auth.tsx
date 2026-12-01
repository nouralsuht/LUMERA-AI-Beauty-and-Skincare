import type { ReactNode } from "react";
import { SignIn, SignUp } from "@clerk/react";
import { Sparkle } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function AuthFrame({ children }: { children: ReactNode }) {
  const { tr } = useI18n();
  return (
    <div className="grid min-h-[calc(100dvh-4rem)] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img src={`${import.meta.env.BASE_URL}images/hero-lavender.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#2a1d2c]/85 via-[#2a1d2c]/20 to-transparent" />
        <div className="absolute bottom-12 start-12 max-w-md text-[#fcfaf8]">
          <Sparkle className="twinkle h-6 w-6 text-[var(--champagne)]" />
          <p className="font-display mt-4 text-5xl leading-[1.05]">{tr("Your beauty.", "جمالك.")} <em className="italic text-[#eacdd5]">{tr("Your rules.", "قواعدك.")}</em></p>
          <p className="mt-4 text-sm text-[#eacdd5]">{tr("Skin analysis photos are saved in your account. You can delete them from your history.", "تُحفظ صور تحليل البشرة في حسابك، ويمكنك حذفها من سجل التحليلات.")}</p>
        </div>
      </div>
      <div className="lumera-auth aura flex items-center justify-center px-4 py-12">{children}</div>
    </div>
  );
}

export function SignInPage() {
  return (
    <AuthFrame>
      <SignIn routing="path" path={`${basePath}/sign-in`} signUpUrl={`${basePath}/sign-up`} />
    </AuthFrame>
  );
}

export function SignUpPage() {
  return (
    <AuthFrame>
      <SignUp routing="path" path={`${basePath}/sign-up`} signInUrl={`${basePath}/sign-in`} />
    </AuthFrame>
  );
}
