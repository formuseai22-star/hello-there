import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  ClipboardList,
  Images,
  LayoutDashboard,
  LogOut,
  Package,
  Palette,
  KeyRound,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

import { categoryInUse } from "@/store/admin-validation";
import { formatBDT } from "@/store/order";
import type { Category, HeroSlide, Lang, Product, PromoBanner, StoreData } from "@/store/types";
import {
  BannerEditor,
  BrandEditor,
  CategoryEditor,
  ProductEditor,
  useAdminText,
} from "./AdminEditors";
import { AdminStoreProvider, useAdminStore } from "./AdminStoreProvider";

interface AdminWorkspaceProps {
  mode: "local" | "cloud";
  data: StoreData;
  lang: Lang;
  setLang: (lang: Lang) => void;
  update: (fn: (data: StoreData) => StoreData) => void;
  tab: string | undefined;
  onTabChange: (tab: string) => void;
  onExit: () => void;
  onReset?: () => void;
  saving?: boolean;
  saveError?: string | null;
  onRetry?: () => void;
  accountSettings?: React.ReactNode;
}

export function AdminWorkspace(props: AdminWorkspaceProps) {
  const { data, lang, mode, update, saving = false, saveError = null } = props;
  return (
    <AdminStoreProvider
      value={{
        mode,
        data,
        lang,
        lt: (text) => text[lang] || text.en || text.bn,
        update,
        saving,
        saveError,
      }}
    >
      <AdminWorkspaceInner {...props} />
    </AdminStoreProvider>
  );
}

function AdminWorkspaceInner({
  mode,
  setLang,
  tab,
  onTabChange,
  onExit,
  onReset,
  saving = false,
  saveError = null,
  onRetry,
  accountSettings,
}: AdminWorkspaceProps) {
  const s = useAdminStore();
  const tx = useAdminText();
  const tabs = [
    { id: "brand", name: tx("Brand & Theme", "ব্র্যান্ড ও থিম"), icon: Palette },
    { id: "products", name: tx("Products", "পণ্য"), icon: Package },
    { id: "banners", name: tx("Categories & Banners", "ক্যাটাগরি ও ব্যানার"), icon: Images },
    { id: "orders", name: tx("Recent Orders", "সাম্প্রতিক অর্ডার"), icon: ClipboardList },
    ...(accountSettings
      ? [{ id: "account", name: tx("Login settings", "লগইন সেটিংস"), icon: KeyRound }]
      : []),
  ];
  const active = tabs.some((item) => item.id === tab) ? tab : "brand";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="store-width flex items-center justify-between gap-3 py-5">
          <Link to="/" search={{}} className="flex items-center gap-2 text-sm">
            <ArrowLeft size={17} />
            {tx("Back to shop", "শপে ফিরে যান")}
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <button onClick={() => setLang("bn")} aria-pressed={s.lang === "bn"}>
              BN
            </button>
            <span>|</span>
            <button onClick={() => setLang("en")} aria-pressed={s.lang === "en"}>
              EN
            </button>
            <button
              className="flex items-center gap-2 rounded-lg border px-3 py-2"
              onClick={onExit}
            >
              <LogOut size={15} />
              {mode === "cloud" ? tx("Sign out", "সাইন আউট") : tx("Lock", "লক করুন")}
            </button>
          </div>
        </div>
      </header>
      <main className="store-width py-8">
        <div className="mb-7">
          <span className="eyebrow">{s.lt(s.data.settings.brandName)}</span>
          <h1 className="mt-2 flex items-center gap-3 font-display text-3xl">
            <LayoutDashboard size={26} />
            {tx("Admin Panel", "অ্যাডমিন প্যানেল")}
          </h1>
          <p className="mt-3 rounded-lg border border-primary/20 bg-blush px-4 py-3 text-sm">
            {mode === "cloud"
              ? tx(
                  "Online Admin · Apply edits in each section, then click Save online changes to update the shop.",
                  "অনলাইন অ্যাডমিন · বিভাগে সম্পাদনা প্রয়োগ করুন, তারপর শপ আপডেট করতে অনলাইন পরিবর্তন সংরক্ষণ করুন।",
                )
              : tx(
                  "Local prototype · Changes save in this browser only. Checkout is not connected yet.",
                  "লোকাল প্রোটোটাইপ · পরিবর্তন শুধু এই ব্রাউজারে সংরক্ষিত। চেকআউট এখনও যুক্ত হয়নি।",
                )}
          </p>
          {mode === "cloud" && (
            <p className="mt-3 text-xs text-muted-foreground" role="status">
              {saving
                ? tx("Saving to Cloud…", "Cloud-এ সংরক্ষণ হচ্ছে…")
                : tx(
                    "Signed in with a protected Admin account.",
                    "সুরক্ষিত অ্যাডমিন অ্যাকাউন্টে সাইন ইন করা আছে।",
                  )}
            </p>
          )}
          {saveError && (
            <div className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm">
              <p role="alert">{saveError}</p>
              {onRetry && (
                <button className="mt-2 underline" onClick={onRetry}>
                  {tx("Reload Cloud data", "Cloud ডেটা আবার লোড করুন")}
                </button>
              )}
            </div>
          )}
        </div>
        <div className="mb-7 grid grid-cols-3 gap-3">
          {[
            { label: tx("Products", "পণ্য"), count: s.data.products.length },
            { label: tx("Categories", "ক্যাটাগরি"), count: s.data.categories.length },
            {
              label:
                mode === "cloud"
                  ? tx("Cloud orders", "Cloud অর্ডার")
                  : tx("Local orders", "লোকাল অর্ডার"),
              count: s.data.orders.length,
            },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border bg-card p-4">
              <p className="text-2xl font-semibold">{item.count}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.label}</p>
            </div>
          ))}
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
          <aside className="grid gap-2">
            <nav className="grid gap-2" aria-label={tx("Admin sections", "অ্যাডমিন বিভাগ")}>
              {tabs.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onTabChange(item.id)}
                  aria-current={active === item.id ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-left text-sm ${active === item.id ? "bg-primary text-primary-foreground" : "border bg-card"}`}
                >
                  <item.icon size={17} />
                  {item.name}
                </button>
              ))}
            </nav>
            {onReset && (
              <button
                className="mt-4 rounded-lg border px-4 py-3 text-left text-sm text-destructive"
                onClick={onReset}
              >
                {tx("Reset Demo Data", "ডেমো ডেটা রিসেট করুন")}
              </button>
            )}
          </aside>
          <div className="min-w-0" key={active}>
            {active === "brand" && <BrandEditor />}
            {active === "products" && <Products />}
            {active === "banners" && <CategoriesBanners />}
            {active === "orders" && <Orders />}
            {active === "account" && accountSettings}
          </div>
        </div>
      </main>
    </div>
  );
}

function Products() {
  const s = useAdminStore();
  const tx = useAdminText();
  const [editing, setEditing] = useState<Product | null>(null);
  if (editing)
    return <ProductEditor key={editing.id} product={editing} cancel={() => setEditing(null)} />;
  return (
    <div className="admin-panel">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">{tx("Products", "পণ্য")}</h2>
        <button
          className="shop-button"
          onClick={() =>
            setEditing({
              id: crypto.randomUUID(),
              name: { bn: "", en: "" },
              description: { bn: "", en: "" },
              categoryId: s.data.categories[0]?.id ?? "",
              images: [],
              price: 0,
              comparePrice: 0,
              rating: 0,
              reviews: 0,
              variants: [],
              sizes: [],
              featured: false,
              inStock: true,
            })
          }
        >
          <Plus size={16} />
          {tx("Add product", "পণ্য যোগ করুন")}
        </button>
      </div>
      <div className="grid gap-4">
        {s.data.products.map((product) => (
          <article
            key={product.id}
            className="grid gap-4 rounded-xl border p-4 sm:grid-cols-[64px_minmax(0,1fr)_auto]"
          >
            <img
              src={product.images[0] || "/favicon.svg"}
              alt=""
              width={64}
              height={64}
              loading="lazy"
              className="size-16 rounded-lg object-cover"
              onError={(event) => {
                event.currentTarget.src = "/favicon.svg";
              }}
            />
            <div className="min-w-0">
              <h3 className="font-semibold">{s.lt(product.name)}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatBDT(product.price)} ·{" "}
                {s.lt(
                  s.data.categories.find((c) => c.id === product.categoryId)?.name ?? {
                    bn: "",
                    en: "",
                  },
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <label className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                  <input
                    type="checkbox"
                    checked={product.featured}
                    onChange={(event) =>
                      s.update((data) => ({
                        ...data,
                        products: data.products.map((item) =>
                          item.id === product.id
                            ? { ...item, featured: event.target.checked }
                            : item,
                        ),
                      }))
                    }
                    className="size-4 accent-primary"
                  />
                  {tx("Featured", "ফিচার্ড")}
                </label>
                <label className="flex items-center gap-3 rounded-lg border p-3 text-sm">
                  <input
                    type="checkbox"
                    checked={product.inStock}
                    onChange={(event) =>
                      s.update((data) => ({
                        ...data,
                        products: data.products.map((item) =>
                          item.id === product.id
                            ? { ...item, inStock: event.target.checked }
                            : item,
                        ),
                      }))
                    }
                    className="size-4 accent-primary"
                  />
                  {tx("In stock", "স্টকে আছে")}
                </label>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <button
                className="rounded-lg border px-3 py-2"
                onClick={() => setEditing(product)}
                aria-label={`${tx("Edit", "সম্পাদনা")} ${s.lt(product.name)}`}
              >
                {tx("Edit", "সম্পাদনা")}
              </button>
              <button
                className="px-2 py-2 text-destructive"
                onClick={() => {
                  if (
                    window.confirm(tx(`Delete ${product.name.en}?`, `${product.name.bn} মুছবেন?`))
                  )
                    s.update((data) => ({
                      ...data,
                      products: data.products.filter((item) => item.id !== product.id),
                    }));
                }}
                aria-label={`${tx("Delete", "মুছুন")} ${s.lt(product.name)}`}
              >
                {tx("Delete", "মুছুন")}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function CategoriesBanners() {
  const s = useAdminStore();
  const tx = useAdminText();
  const [category, setCategory] = useState<Category | null>(null);
  const [banner, setBanner] = useState<{
    kind: "hero" | "promo";
    value: HeroSlide | PromoBanner;
  } | null>(null);
  if (category) return <CategoryEditor category={category} cancel={() => setCategory(null)} />;
  if (banner)
    return <BannerEditor banner={banner.value} kind={banner.kind} cancel={() => setBanner(null)} />;
  return (
    <div className="grid gap-6">
      <section className="admin-panel">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">{tx("Categories", "ক্যাটাগরি")}</h2>
          <button
            className="shop-button"
            onClick={() =>
              setCategory({ id: crypto.randomUUID(), name: { bn: "", en: "" }, image: "" })
            }
          >
            {tx("Add category", "ক্যাটাগরি যোগ করুন")}
          </button>
        </div>
        <p className="mb-4 text-xs text-muted-foreground">
          {tx(
            "Move products and promo banners to another category before deleting a used category.",
            "ব্যবহৃত ক্যাটাগরি মুছতে আগে পণ্য ও প্রোমো ব্যানার অন্য ক্যাটাগরিতে সরান।",
          )}
        </p>
        {s.data.categories.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b py-3"
          >
            <span>{s.lt(item.name)}</span>
            <div className="flex gap-4 text-sm">
              <button
                onClick={() => setCategory(item)}
                aria-label={`${tx("Edit category", "ক্যাটাগরি সম্পাদনা")} ${s.lt(item.name)}`}
              >
                {tx("Edit", "সম্পাদনা")}
              </button>
              <button
                className="text-destructive disabled:opacity-40"
                disabled={categoryInUse(s.data, item.id)}
                onClick={() => {
                  if (window.confirm(tx("Delete this category?", "এই ক্যাটাগরি মুছবেন?")))
                    s.update((data) => ({
                      ...data,
                      categories: data.categories.filter((entry) => entry.id !== item.id),
                    }));
                }}
                aria-label={`${tx("Delete category", "ক্যাটাগরি মুছুন")} ${s.lt(item.name)}`}
              >
                {tx("Delete", "মুছুন")}
              </button>
            </div>
          </div>
        ))}
      </section>
      {(["hero", "promo"] as const).map((kind) => (
        <section className="admin-panel" key={kind}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">
              {kind === "hero"
                ? tx("Hero banners", "প্রধান ব্যানার")
                : tx("Promo banners", "প্রোমো ব্যানার")}
            </h2>
            <button
              className="shop-button"
              onClick={() => {
                const common = {
                  id: crypto.randomUUID(),
                  headline: { bn: "", en: "" },
                  sub: { bn: "", en: "" },
                  cta: { bn: "", en: "" },
                  image: "",
                };
                setBanner({
                  kind,
                  value:
                    kind === "hero"
                      ? { ...common, eyebrow: { bn: "", en: "" }, cta2: { bn: "", en: "" } }
                      : { ...common, categoryId: s.data.categories[0]?.id ?? "" },
                });
              }}
            >
              {tx("Add banner", "ব্যানার যোগ করুন")}
            </button>
          </div>
          {(kind === "hero" ? s.data.heroSlides : s.data.promos).map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b py-4"
            >
              <span>{s.lt(item.headline)}</span>
              <div className="flex gap-4 text-sm">
                <button
                  aria-label={`${tx("Edit banner", "ব্যানার সম্পাদনা")} ${s.lt(item.headline)}`}
                  onClick={() => setBanner({ kind, value: item })}
                >
                  {tx("Edit", "সম্পাদনা")}
                </button>
                <button
                  className="text-destructive"
                  onClick={() => {
                    if (window.confirm(tx("Delete this banner?", "এই ব্যানার মুছবেন?")))
                      s.update((data) =>
                        kind === "hero"
                          ? {
                              ...data,
                              heroSlides: data.heroSlides.filter((entry) => entry.id !== item.id),
                            }
                          : {
                              ...data,
                              promos: data.promos.filter((entry) => entry.id !== item.id),
                            },
                      );
                  }}
                  aria-label={`${tx("Delete banner", "ব্যানার মুছুন")} ${s.lt(item.headline)}`}
                >
                  {tx("Delete", "মুছুন")}
                </button>
              </div>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function Orders() {
  const s = useAdminStore();
  const tx = useAdminText();
  const cloud = s.mode === "cloud";
  return (
    <section className="admin-panel">
      <h2 className="text-xl font-semibold">
        {cloud
          ? tx("Recent Orders", "সাম্প্রতিক অর্ডার")
          : tx("Recent Orders (Local Preview)", "সাম্প্রতিক অর্ডার (লোকাল প্রিভিউ)")}
      </h2>
      <p className="mt-3 text-sm text-muted-foreground">
        {cloud
          ? tx(
              "Orders are private and visible only to signed-in Admin accounts. WhatsApp checkout is not connected yet.",
              "অর্ডার ব্যক্তিগত এবং শুধু সাইন-ইন করা অ্যাডমিন অ্যাকাউন্ট দেখতে পারে। হোয়াটসঅ্যাপ চেকআউট এখনও যুক্ত হয়নি।",
            )
          : tx(
              "This is not confirmation that a WhatsApp message was sent or an order was accepted. Checkout will populate this log when connected.",
              "এটি হোয়াটসঅ্যাপ মেসেজ পাঠানো বা অর্ডার গ্রহণের নিশ্চিতকরণ নয়। চেকআউট যুক্ত হলে এখানে অর্ডার দেখা যাবে।",
            )}
      </p>
      {s.data.orders.length === 0 ? (
        <div className="py-14 text-center">
          <ClipboardList size={35} className="mx-auto mb-4 text-primary" />
          <p>
            {cloud
              ? tx("No Cloud orders yet", "এখনও কোনো Cloud অর্ডার নেই")
              : tx("No local orders yet", "এখনও কোনো লোকাল অর্ডার নেই")}
          </p>
        </div>
      ) : (
        s.data.orders.map((order) => (
          <details key={order.id} className="mt-4 rounded-lg border p-4">
            <summary className="cursor-pointer text-sm font-semibold">
              {order.id} · {formatBDT(order.total)}
            </summary>
            <p className="mt-3 text-sm">
              {order.createdAt} · {order.customer.name}
            </p>
            <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-sm">
              {order.message}
            </pre>
          </details>
        ))
      )}
    </section>
  );
}
