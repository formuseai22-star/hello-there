import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { ArrowLeft, Settings2 } from "lucide-react";
import { toast } from "sonner";

import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import { Field } from "@/components/admin/AdminEditors";
import { useStore } from "@/store/StoreProvider";
import { changeLocalAdmin, localAdminUsername, verifyLocalAdmin } from "@/store/admin-account";
import { AccountSettings } from "@/components/admin/AccountSettings";

export const Route = createFileRoute("/admin-demo")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Bankok Mart — Local Admin Demo" },
      { name: "description", content: "Try the Bankok Mart local shop prototype." },
      { property: "og:title", content: "Bankok Mart — Local Admin Demo" },
      { property: "og:description", content: "Browser-local shop management prototype." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDemoPage,
});

function AdminDemoPage() {
  const s = useStore();
  const navigate = Route.useNavigate();
  const { tab } = Route.useSearch();
  const [unlocked, setUnlocked] = useState(false);
  const [username, setUsername] = useState("admin");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const tx = (en: string, bn: string) => (s.lang === "bn" ? bn : en);

  return (
    <ClientOnly
      fallback={
        <div className="store-width py-12">{tx("Loading admin…", "অ্যাডমিন লোড হচ্ছে…")}</div>
      }
    >
      {!unlocked ? (
        <main className="mx-auto max-w-md px-5 py-16">
          <div className="admin-panel">
            <Settings2 className="mb-5 text-primary" size={32} />
            <span className="eyebrow">{tx("LOCAL PREVIEW", "লোকাল প্রিভিউ")}</span>
            <h1 className="mt-2 font-display text-3xl">
              {tx("Your shop, your way.", "আপনার শপ, আপনার মতো।")}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              {tx(
                "Prototype gate only — not secure authentication. Edits stay in this browser and do not update other visitors. Do not store real customer information here.",
                "শুধু প্রোটোটাইপ গেট — নিরাপদ লগইন নয়। পরিবর্তন শুধু এই ব্রাউজারে থাকবে, অন্য দর্শক দেখবেন না। আসল গ্রাহকের তথ্য এখানে রাখবেন না।",
              )}
            </p>
            <form
              className="mt-6 grid gap-4"
              onSubmit={async (event) => {
                event.preventDefault();
                setBusy(true);
                try {
                  if (await verifyLocalAdmin(username, passcode)) {
                    setUnlocked(true);
                    setError(false);
                  } else setError(true);
                } catch {
                  setError(true);
                } finally {
                  setBusy(false);
                }
              }}
            >
              <Field
                label={tx("Username", "ইউজারনেম")}
                value={username}
                required
                onChange={setUsername}
              />
              <Field
                label={tx("Prototype passcode", "প্রোটোটাইপ পাসকোড")}
                type="password"
                value={passcode}
                required
                onChange={setPasscode}
              />
              <p className="text-xs text-muted-foreground">
                {tx(
                  "First-use demo login: admin / 1234. Use your updated login if changed.",
                  "প্রথমবারের ডেমো লগইন: admin / 1234। পরিবর্তন করলে নতুন লগইন ব্যবহার করুন।",
                )}
              </p>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {tx("Incorrect passcode", "ভুল পাসকোড")}
                </p>
              )}
              <button
                className="shop-button justify-center"
                type="submit"
                disabled={!s.hydrated || busy}
              >
                {tx("Open Local Demo", "লোকাল ডেমো খুলুন")}
              </button>
            </form>
            <div className="mt-6 border-t pt-5 text-sm">
              <Link to="/admin" search={{}} className="text-primary underline">
                {tx("Use secure online Admin instead", "সুরক্ষিত অনলাইন অ্যাডমিন ব্যবহার করুন")}
              </Link>
            </div>
          </div>
          <Link to="/" search={{}} className="mt-6 flex items-center gap-2 text-sm">
            <ArrowLeft size={16} />
            {tx("Back to shop", "শপে ফিরে যান")}
          </Link>
        </main>
      ) : (
        <AdminWorkspace
          accountSettings={
            <AccountSettings
              username={localAdminUsername()}
              onSave={async (input) => {
                await changeLocalAdmin(input);
                setUsername(input.username);
                setPasscode("");
                setUnlocked(false);
                toast.success(
                  tx(
                    "Login updated. Sign in with your new details.",
                    "লগইন আপডেট হয়েছে। নতুন তথ্য দিয়ে লগইন করুন।",
                  ),
                );
              }}
            />
          }
          mode="local"
          data={s.data}
          lang={s.lang}
          setLang={s.setLang}
          update={s.update}
          tab={tab}
          onTabChange={(nextTab) => void navigate({ to: "/admin-demo", search: { tab: nextTab } })}
          onExit={() => {
            setUnlocked(false);
            setPasscode("");
          }}
          onReset={() => {
            if (
              window.confirm(
                tx(
                  "Reset all shop edits, cart, wishlist and local orders to demo data?",
                  "শপের পরিবর্তন, কার্ট, পছন্দ ও লোকাল অর্ডার মুছে ডেমো ডেটা ফিরিয়ে আনবেন?",
                ),
              )
            ) {
              s.resetDemo();
              toast.success(tx("Demo data restored", "ডেমো ডেটা ফিরিয়ে আনা হয়েছে"));
            }
          }}
        />
      )}
    </ClientOnly>
  );
}
