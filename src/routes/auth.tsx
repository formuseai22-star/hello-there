import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, KeyRound } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { useStore } from "@/store/StoreProvider";
import { adminPasswordSchema, usernameEmail, usernameSchema } from "@/store/username";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Bankok Mart — Admin Sign In" },
      { name: "description", content: "Sign in to manage the Bankok Mart online shop." },
      { property: "og:title", content: "Bankok Mart — Admin Sign In" },
      { property: "og:description", content: "Username-only online shop management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const s = useStore();
  const navigate = Route.useNavigate();
  const [creating, setCreating] = useState(false);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const tx = (en: string, bn: string) => (s.lang === "bn" ? bn : en);

  useEffect(() => {
    void supabase.auth.getUser().then(({ data }) => {
      if (data.user) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = usernameSchema.safeParse(username);
    if (!name.success || !adminPasswordSchema.safeParse(password).success) {
      setError(
        tx(
          "Use a valid username and a password of at least 12 characters.",
          "সঠিক ইউজারনেম এবং অন্তত ১২ অক্ষরের পাসওয়ার্ড ব্যবহার করুন।",
        ),
      );
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (creating) {
        const { data, error: signupError } = await supabase.auth.signUp({
          email: usernameEmail(name.data),
          password,
          options: { data: { username: name.data }, emailRedirectTo: window.location.origin },
        });
        if (signupError) throw signupError;
        if (!data.session)
          throw new Error(
            tx(
              "Account created but not signed in. Try signing in.",
              "অ্যাকাউন্ট তৈরি হয়েছে, কিন্তু সাইন ইন হয়নি। সাইন ইন চেষ্টা করুন।",
            ),
          );
      } else {
        const { error: signinError } = await supabase.auth.signInWithPassword({
          email: usernameEmail(name.data),
          password,
        });
        if (signinError) throw signinError;
      }
      await navigate({ to: "/admin" });
    } catch {
      setError(
        tx(
          "Could not sign in or create the account. Check your username and password, or try again later.",
          "সাইন ইন বা অ্যাকাউন্ট তৈরি করা যায়নি। ইউজারনেম ও পাসওয়ার্ড যাচাই করুন অথবা পরে চেষ্টা করুন।",
        ),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <ClientOnly fallback={<div className="store-width py-12">অপেক্ষা করুন… / Loading…</div>}>
      <main className="mx-auto max-w-md px-5 py-12">
        <Link to="/" search={{}} className="mb-8 flex items-center gap-2 text-sm">
          <ArrowLeft size={16} />
          {tx("Back to shop", "শপে ফিরে যান")}
        </Link>
        <div className="admin-panel">
          <span className="eyebrow">{tx("ONLINE ADMIN", "অনলাইন অ্যাডমিন")}</span>
          <h1 className="mt-2 font-display text-3xl">{tx("Admin sign in", "অ্যাডমিন সাইন ইন")}</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {tx(
              "No email is needed. Online Admin needs a password of at least 12 characters. The admin / 1234 login is only for the local demo.",
              "ইমেইল প্রয়োজন নেই। অনলাইন অ্যাডমিনের জন্য অন্তত ১২ অক্ষরের পাসওয়ার্ড প্রয়োজন। admin / 1234 লগইন শুধু লোকাল ডেমোর জন্য।",
            )}
          </p>
          <form className="mt-6 grid gap-4" onSubmit={submit}>
            <label className="grid gap-2 text-sm font-medium">
              {tx("Username", "ইউজারনেম")}
              <input
                className="admin-input"
                autoComplete="username"
                required
                pattern="[A-Za-z0-9_-]{3,40}"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              {tx("Password", "পাসওয়ার্ড")}
              <input
                className="admin-input"
                type="password"
                autoComplete={creating ? "new-password" : "current-password"}
                minLength={12}
                maxLength={128}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <button className="shop-button justify-center" disabled={busy} type="submit">
              <KeyRound size={16} />
              {busy
                ? tx("Please wait…", "অপেক্ষা করুন…")
                : creating
                  ? tx("Create username account", "ইউজারনেম অ্যাকাউন্ট তৈরি করুন")
                  : tx("Sign in", "সাইন ইন")}
            </button>
          </form>
          <button
            className="mt-5 text-sm underline"
            onClick={() => {
              setCreating(!creating);
              setError("");
            }}
          >
            {creating
              ? tx("Already have an account? Sign in", "অ্যাকাউন্ট আছে? সাইন ইন করুন")
              : tx("Create a username account", "ইউজারনেম অ্যাকাউন্ট তৈরি করুন")}
          </button>
          <p className="mt-4 text-xs text-muted-foreground">
            {tx(
              "Creating an account does not grant Admin access. Email password recovery is unavailable; keep your password safe.",
              "অ্যাকাউন্ট তৈরি করলে অ্যাডমিন অনুমতি পাওয়া যায় না। ইমেইল দিয়ে পাসওয়ার্ড পুনরুদ্ধার সম্ভব নয়; পাসওয়ার্ড নিরাপদে রাখুন।",
            )}
          </p>
          <p className="mt-6 border-t pt-5 text-center text-sm">
            <Link to="/admin-demo" search={{}} className="underline">
              {tx("Open the local admin / 1234 demo", "লোকাল admin / 1234 ডেমো খুলুন")}
            </Link>
          </p>
        </div>
      </main>
    </ClientOnly>
  );
}
