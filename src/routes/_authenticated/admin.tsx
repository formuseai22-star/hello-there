import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

import { AccountSettings } from "@/components/admin/AccountSettings";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { changeAdminAccount, getAdminStore, saveAdminStore } from "@/lib/cloud-store.functions";
import { diffStoreData, type CatalogChange } from "@/store/cloud";
import { useStore } from "@/store/StoreProvider";
import type { StoreData } from "@/store/types";

const adminStoreQuery = queryOptions({
  queryKey: ["admin-store"],
  queryFn: () => getAdminStore(),
});

export const Route = createFileRoute("/_authenticated/admin")({
  validateSearch: z.object({ tab: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminStoreQuery),
  errorComponent: AdminError,
  notFoundComponent: () => <main>Admin not found / অ্যাডমিন পাওয়া যায়নি</main>,
  head: () => ({
    meta: [
      { title: "Bankok Mart — Online Admin" },
      { name: "description", content: "Manage the Bankok Mart catalog in Lovable Cloud." },
      { property: "og:title", content: "Bankok Mart — Online Admin" },
      { property: "og:description", content: "Secure online shop management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: CloudAdminPage,
});

function CloudAdminPage() {
  const s = useStore();
  const navigate = Route.useNavigate();
  const { tab } = Route.useSearch();
  const queryClient = useQueryClient();
  const { data: store } = useSuspenseQuery(adminStoreQuery);
  const save = useServerFn(saveAdminStore);
  const changeAccount = useServerFn(changeAdminAccount);
  const accountMutation = useMutation({ mutationFn: changeAccount });
  const [draft, setDraft] = useState<StoreData | null>(null);
  const tx = (en: string, bn: string) => (s.lang === "bn" ? bn : en);
  const mutation = useMutation({
    mutationFn: async (input: { changes: CatalogChange[]; next: StoreData }) => {
      await save({ data: { changes: input.changes } });
    },
    onError: () => {
      toast.error(
        tx(
          "Cloud save failed. Your draft is still here.",
          "Cloud-এ সংরক্ষণ ব্যর্থ হয়েছে। খসড়া এখানে আছে।",
        ),
      );
    },
    onSuccess: () => {
      setDraft(null);
      toast.success(tx("Saved to Cloud", "Cloud-এ সংরক্ষিত"));
      void queryClient.invalidateQueries({ queryKey: ["admin-store"] });
      void queryClient.invalidateQueries({ queryKey: ["public-store"] });
    },
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  if (!store) {
    return (
      <main className="mx-auto max-w-md px-5 py-16">
        <div className="admin-panel">
          <h1 className="font-display text-3xl">
            {tx("Admin access needed", "অ্যাডমিন অনুমতি প্রয়োজন")}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            {tx(
              "Your account is signed in, but it has no Admin role. Ask the shop owner to grant Admin access in Lovable Cloud. The local 1234 passcode cannot unlock online editing.",
              "আপনার অ্যাকাউন্ট সাইন ইন করা আছে, কিন্তু অ্যাডমিন অনুমতি নেই। Lovable Cloud-এ শপের মালিককে অ্যাডমিন অনুমতি দিতে বলুন। লোকাল 1234 পাসকোড অনলাইন সম্পাদনা খুলবে না।",
            )}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="shop-button" onClick={() => void signOut()}>
              <LogOut size={16} />
              {tx("Sign out", "সাইন আউট")}
            </button>
            <Link to="/admin-demo" search={{}} className="rounded-lg border px-4 py-3 text-sm">
              {tx("Open local demo", "লোকাল ডেমো খুলুন")}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const update = (fn: (data: StoreData) => StoreData) =>
    setDraft((current) => fn(current ?? store));
  const changes = diffStoreData(store, draft ?? store);

  return (
    <>
      <div className="store-width flex flex-wrap items-center justify-between gap-3 py-4">
        <p className="text-sm" role="status">
          {changes.length
            ? tx("Unsaved online changes", "অনলাইন পরিবর্তন সংরক্ষিত নয়")
            : tx("Cloud data is up to date", "Cloud ডেটা হালনাগাদ আছে")}
        </p>
        <button
          className="shop-button"
          disabled={!changes.length || mutation.isPending}
          onClick={() => mutation.mutate({ changes, next: draft ?? store })}
        >
          {tx("Save online changes", "অনলাইন পরিবর্তন সংরক্ষণ করুন")}
        </button>
      </div>
      <fieldset disabled={mutation.isPending} className="min-w-0">
        <AdminWorkspace
          accountSettings={
            <AccountSettings
              username={store.adminUsername}
              onSave={async (input) => {
                if (changes.length) throw new Error("Save catalog changes before updating login");
                await accountMutation.mutateAsync({ data: input });
                toast.success(
                  tx(
                    "Login updated. Sign in with your new details.",
                    "লগইন আপডেট হয়েছে। নতুন তথ্য দিয়ে লগইন করুন।",
                  ),
                );
                await signOut();
              }}
            />
          }
          mode="cloud"
          data={draft ?? store}
          lang={s.lang}
          setLang={s.setLang}
          update={update}
          tab={tab}
          onTabChange={(nextTab) => void navigate({ to: "/admin", search: { tab: nextTab } })}
          onExit={() => void signOut()}
          saving={mutation.isPending}
          saveError={
            mutation.isError
              ? tx(
                  "Cloud save failed. Reload before trying again.",
                  "Cloud-এ সংরক্ষণ ব্যর্থ হয়েছে। আবার চেষ্টার আগে ডেটা লোড করুন।",
                )
              : null
          }
          onRetry={() => {
            setDraft(null);
            void queryClient.invalidateQueries({ queryKey: ["admin-store"] });
          }}
        />
      </fieldset>
    </>
  );
}

function AdminError({ reset }: { reset: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  return (
    <main className="store-width py-16">
      <h1>Admin could not load / অ্যাডমিন লোড হয়নি</h1>
      <button
        className="shop-button mt-4"
        onClick={async () => {
          await queryClient.resetQueries({ queryKey: ["admin-store"] });
          await router.invalidate();
          reset();
        }}
      >
        Try again / আবার চেষ্টা করুন
      </button>
    </main>
  );
}
