import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import { supabase } from "@/integrations/supabase/client";
import { getAdminStore, saveAdminStore } from "@/lib/cloud-store.functions";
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
  const tx = (en: string, bn: string) => (s.lang === "bn" ? bn : en);
  const mutation = useMutation({
    mutationFn: async (input: { changes: CatalogChange[]; next: StoreData }) => {
      await save({ data: { changes: input.changes } });
    },
    onMutate: async ({ next }) => {
      await queryClient.cancelQueries({ queryKey: ["admin-store"] });
      const previous = queryClient.getQueryData<StoreData | null>(["admin-store"]);
      queryClient.setQueryData(["admin-store"], next);
      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context) queryClient.setQueryData(["admin-store"], context.previous);
      toast.error(
        tx(
          "Could not save to Cloud. Your change was rolled back.",
          "Cloud-এ সংরক্ষণ করা যায়নি। পরিবর্তন ফিরিয়ে নেওয়া হয়েছে।",
        ),
      );
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["admin-store"] });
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

  const update = (fn: (data: StoreData) => StoreData) => {
    const current = queryClient.getQueryData<StoreData | null>(["admin-store"]) ?? store;
    if (!current) return;
    const next = fn(current);
    const changes = diffStoreData(current, next);
    if (changes.length === 0) return;
    mutation.mutate({ changes, next });
  };

  return (
    <AdminWorkspace
      mode="cloud"
      data={store}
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
      onRetry={() => void queryClient.invalidateQueries({ queryKey: ["admin-store"] })}
    />
  );
}
