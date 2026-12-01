import { useEffect, useRef, type ReactNode } from "react";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { ClerkProvider, useClerk } from "@clerk/react";
import { ThemeProvider, useTheme } from "next-themes";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { arSA } from "@clerk/localizations";
import { Route, Switch, useLocation, Router as WouterRouter } from "wouter";
import { ErrorBoundary } from "@/components/error-boundary";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Shell } from "@/components/shell";
import { ReminderRunner } from "@/components/reminder-runner";
import { LanguageProvider, useI18n } from "@/lib/i18n";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import AdminOverview from "@/pages/admin-overview";
import Skin from "@/pages/skin";
import Products from "@/pages/products";
import Routine from "@/pages/routine";
import Studio from "@/pages/studio";
import Settings from "@/pages/settings";
import Plans from "@/pages/plans";
import { SignInPage, SignUpPage } from "@/pages/auth";

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } });

const clerkPubKey = publishableKeyFromHost(
  window.location.hostname,
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY,
);

const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath) ? path.slice(basePath.length) || "/" : path;
}

if (!clerkPubKey) {
  throw new Error("Missing VITE_CLERK_PUBLISHABLE_KEY in .env file");
}

function buildClerkAppearance(dark: boolean) {
  const c = dark
    ? { primary: "#e3c2d6", onPrimary: "#24182a", fg: "#f6eef8", muted: "#c3b4c8", bg: "#221829", input: "#2c2033", border: "#45354d", accent: "#e3a3c3", success: "#7fc3a0", danger: "#ec7a8f", alertBg: "#2c2033" }
    : { primary: "#4b344b", onPrimary: "#fcfaf8", fg: "#31263a", muted: "#6d6172", bg: "#fffafc", input: "#fcfaf8", border: "#eadde5", accent: "#a3527a", success: "#3f7a5d", danger: "#b8344f", alertBg: "#f8f0f3" };
  return {
  cssLayerName: "clerk",
  options: {
    logoPlacement: "inside" as const,
    logoLinkUrl: basePath || "/",
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
    socialButtonsPlacement: "top" as const,
    socialButtonsVariant: "blockButton" as const,
  },
  variables: {
    colorPrimary: c.primary,
    colorForeground: c.fg,
    colorMutedForeground: c.muted,
    colorDanger: c.danger,
    colorBackground: c.bg,
    colorInput: c.input,
    colorInputForeground: c.fg,
    colorNeutral: c.fg,
    fontFamily: "'DM Sans', 'IBM Plex Sans Arabic', sans-serif",
    borderRadius: "0.9rem",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: `bg-[${c.bg}] rounded-[1.8rem] w-[440px] max-w-full overflow-hidden border border-[${c.border}] shadow-[0_30px_80px_-30px_rgba(75,52,75,.35)]`,
    card: "!shadow-none !border-0 !bg-transparent !rounded-none",
    footer: "!shadow-none !border-0 !bg-transparent !rounded-none",
    headerTitle: { fontFamily: "'Playfair Display', 'Noto Naskh Arabic', serif", fontSize: "1.9rem", fontWeight: 500, color: c.primary },
    headerSubtitle: { color: c.muted },
    socialButtonsBlockButtonText: { color: c.fg, fontWeight: 500 },
    formFieldLabel: { color: c.primary, fontWeight: 500 },
    footerActionLink: { color: c.accent, fontWeight: 600 },
    footerActionText: { color: c.muted },
    dividerText: { color: c.muted },
    identityPreviewEditButton: { color: c.accent },
    formFieldSuccessText: { color: c.success },
    alertText: { color: c.fg },
    logoBox: "justify-center",
    logoImage: "h-12 w-12",
    socialButtonsBlockButton: `border border-[${c.border}] bg-[${c.input}] rounded-full`,
    formButtonPrimary: `bg-[${c.primary}] rounded-full h-11 text-[${c.onPrimary}] normal-case`,
    formFieldInput: `rounded-xl border-[${c.border}] bg-[${c.input}] h-11`,
    footerAction: "justify-center",
    dividerLine: `bg-[${c.border}]`,
    alert: `rounded-xl border border-[${c.border}] bg-[${c.alertBg}]`,
    otpCodeFieldInput: `border-[${c.border}]`,
    formFieldRow: "gap-3",
    main: "gap-5",
  },
  };
}

const clerkAppearanceLight = buildClerkAppearance(false);
const clerkAppearanceDark = buildClerkAppearance(true);

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) qc.clear();
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);
  return null;
}


function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Routes() {
  return (
    <Shell>
      <RoutedErrorBoundary>
        <Switch>
          <Route path="/" component={Landing} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/admin" component={AdminOverview} />
          <Route path="/skin" component={Skin} />
          <Route path="/products" component={Products} />
          <Route path="/routine" component={Routine} />
          <Route path="/studio" component={Studio} />
          <Route path="/settings" component={Settings} />
          <Route path="/plans" component={Plans} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route component={NotFound} />
        </Switch>
      </RoutedErrorBoundary>
    </Shell>
  );
}

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  const { lang } = useI18n();
  const base = lang === "ar" ? arSA : {};
  const { resolvedTheme } = useTheme();
  const clerkAppearance = resolvedTheme === "dark" ? clerkAppearanceDark : clerkAppearanceLight;
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      localization={{
        ...base,
        signIn: {
          ...(base as { signIn?: object }).signIn,
          start: lang === "ar" ? { title: "مرحبًا بعودتك", subtitle: "سجّلي الدخول إلى مساحتك في LUMÉRA", actionText: "ليس لديكِ حساب؟", actionLink: "إنشاء حساب" } : { title: "Welcome back", subtitle: "Sign in to your LUMÉRA space" },
        },
        signUp: {
          ...(base as { signUp?: object }).signUp,
          start: lang === "ar" ? { title: "أنشئي مساحتك", subtitle: "ملفك ورفّك وإطلالاتك في مكان واحد", actionText: "لديكِ حساب؟", actionLink: "تسجيل الدخول" } : { title: "Create your space", subtitle: "Your profile, shelf and looks in one place" },
        },
      }}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <ReminderRunner />
        <TooltipProvider>
          <Routes />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <ThemeProvider attribute="class" storageKey="lumera-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
      <LanguageProvider>
        <WouterRouter base={basePath}>
          <ClerkProviderWithRoutes />
        </WouterRouter>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
