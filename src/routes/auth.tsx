import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";

import { Button } from "@/components/ui/button";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/store/StoreProvider";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Bankok Mart — Admin Sign In" },
      { name: "description", content: "Sign in to manage the Bankok Mart online shop." },
      { property: "og:title", content: "Bankok Mart — Admin Sign In" },
      { property: "og:description", content: "Secure online shop management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function GoogleMark() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

function AuthPage() {
  const s = useStore();
  const navigate = Route.useNavigate();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const tx = (en: string, bn: string) => (s.lang === "bn" ? bn : en);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  async function submitEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "sign-up") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth` },
        });
        if (signUpError) throw signUpError;
        if (data.session) {
          await navigate({ to: "/admin" });
        } else {
          setMessage(
            tx(
              "Check your email to confirm your account, then sign in. An owner must grant Admin access before you can edit the online shop.",
              "আপনার ইমেইল যাচাই করে অ্যাকাউন্ট নিশ্চিত করুন, তারপর সাইন ইন করুন। অনলাইন শপ সম্পাদনার আগে মালিককে অ্যাডমিন অনুমতি দিতে হবে।",
            ),
          );
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        await navigate({ to: "/admin" });
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : tx("Sign-in failed.", "সাইন ইন ব্যর্থ হয়েছে।"),
      );
    } finally {
      setBusy(false);
    }
  }

  async function signInWithProvider(provider: "google" | "lovable") {
    setBusy(true);
    setError("");
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: `${window.location.origin}/auth`,
      });
      if (result.error) throw result.error;
      if (!result.redirected) await navigate({ to: "/admin" });
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : tx("Sign-in failed.", "সাইন ইন ব্যর্থ হয়েছে।"),
      );
      setBusy(false);
    }
  }

  return (
    <ClientOnly fallback={<div className="store-width py-12">Loading…</div>}>
      <main className="mx-auto max-w-md px-5 py-12">
        <Link to="/" search={{}} className="mb-8 flex items-center gap-2 text-sm">
          <ArrowLeft size={16} />
          {tx("Back to shop", "শপে ফিরে যান")}
        </Link>
        <div className="admin-panel">
          <span className="eyebrow">{tx("SECURE ONLINE ADMIN", "সুরক্ষিত অনলাইন অ্যাডমিন")}</span>
          <h1 className="mt-2 font-display text-3xl">
            {mode === "sign-in"
              ? tx("Welcome back.", "আবার স্বাগতম।")
              : tx("Create your account.", "আপনার অ্যাকাউন্ট তৈরি করুন।")}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {tx(
              "Use your own account. The 1234 passcode is only for the separate local demo and never grants online access.",
              "নিজের অ্যাকাউন্ট ব্যবহার করুন। 1234 পাসকোড শুধু আলাদা লোকাল ডেমোর জন্য এবং অনলাইন অ্যাক্সেস দেয় না।",
            )}
          </p>
          <div className="mt-6 grid grid-cols-2 rounded-lg border p-1 text-sm">
            <button
              className={`rounded-md px-3 py-2 ${mode === "sign-in" ? "bg-primary text-primary-foreground" : ""}`}
              onClick={() => {
                setMode("sign-in");
                setError("");
                setMessage("");
              }}
            >
              {tx("Sign in", "সাইন ইন")}
            </button>
            <button
              className={`rounded-md px-3 py-2 ${mode === "sign-up" ? "bg-primary text-primary-foreground" : ""}`}
              onClick={() => {
                setMode("sign-up");
                setError("");
                setMessage("");
              }}
            >
              {tx("Create account", "অ্যাকাউন্ট তৈরি")}
            </button>
          </div>
          <form className="mt-6 grid gap-4" onSubmit={submitEmail}>
            <label className="grid gap-2 text-sm font-medium">
              {tx("Email", "ইমেইল")}
              <input
                className="admin-input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              {tx("Password", "পাসওয়ার্ড")}
              <input
                className="admin-input"
                type="password"
                autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                minLength={6}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            {message && (
              <p role="status" className="text-sm text-primary">
                {message}
              </p>
            )}
            <button className="shop-button justify-center" type="submit" disabled={busy}>
              <Mail size={16} />
              {busy
                ? tx("Please wait…", "অপেক্ষা করুন…")
                : mode === "sign-in"
                  ? tx("Continue with email", "ইমেইল দিয়ে চালিয়ে যান")
                  : tx("Create account", "অ্যাকাউন্ট তৈরি করুন")}
            </button>
          </form>
          <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {tx("or", "অথবা")}
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="grid gap-3">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void signInWithProvider("google")}
              className="h-11 w-full justify-center gap-3 border-[#747775] bg-white font-medium text-[#1f1f1f]"
            >
              <GoogleMark />
              {tx("Continue with Google", "Google দিয়ে চালিয়ে যান")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => void signInWithProvider("lovable")}
              className="h-11 w-full justify-center gap-3"
            >
              <LovableMark />
              {tx("Continue with Lovable", "Lovable দিয়ে চালিয়ে যান")}
            </Button>
          </div>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link to="/admin-demo" search={{}} className="underline">
              {tx("Open the local 1234 demo", "লোকাল 1234 ডেমো খুলুন")}
            </Link>
          </p>
        </div>
      </main>
    </ClientOnly>
  );
}
