import { createFileRoute, Link, ClientOnly } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import {
  ArrowLeft,
  LayoutDashboard,
  Package,
  Palette,
  Images,
  ClipboardList,
  LogOut,
  Plus,
  Settings2,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/store/StoreProvider";
import { ADMIN_PASSCODE } from "@/store/seed";
import { categoryInUse } from "@/store/admin-validation";
import { formatBDT } from "@/store/order";
import type { Category, Product, HeroSlide, PromoBanner } from "@/store/types";
import {
  BrandEditor,
  ProductEditor,
  CategoryEditor,
  BannerEditor,
  Field,
  Toggle,
  useAdminText,
} from "@/components/admin/AdminEditors";

export const Route = createFileRoute("/admin")({
  validateSearch: z.object({ tab: z.string().optional() }),
  head: () => ({
    meta: [
      { title: "Bankok Mart — Admin Preview" },
      { name: "description", content: "Customize your Bankok Mart local shop prototype." },
      { property: "og:title", content: "Bankok Mart — Admin Preview" },
      { property: "og:description", content: "Local prototype shop management." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});
function AdminPage() {
  const s = useStore();
  const tx = useAdminText();
  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState(false);
  const { tab } = Route.useSearch();
  const tabs = [
    { id: "brand", name: tx("Brand & Theme", "ব্র্যান্ড ও থিম"), icon: Palette },
    { id: "products", name: tx("Products", "পণ্য"), icon: Package },
    { id: "banners", name: tx("Categories & Banners", "ক্যাটাগরি ও ব্যানার"), icon: Images },
    { id: "orders", name: tx("Recent Orders", "সাম্প্রতিক অর্ডার"), icon: ClipboardList },
  ];
  const active = tabs.some((t) => t.id === tab) ? tab : "brand";
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="store-width flex items-center justify-between gap-3 py-5">
          <Link to="/" search={{}} className="flex items-center gap-2 text-sm">
            <ArrowLeft size={17} />
            {tx("Back to shop", "শপে ফিরে যান")}
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <button onClick={() => s.setLang("bn")} aria-pressed={s.lang === "bn"}>
              BN
            </button>
            <span>|</span>
            <button onClick={() => s.setLang("en")} aria-pressed={s.lang === "en"}>
              EN
            </button>
            {unlocked && (
              <button
                className="flex items-center gap-2 rounded-lg border px-3 py-2"
                onClick={() => {
                  setUnlocked(false);
                  setPasscode("");
                }}
              >
                <LogOut size={15} />
                {tx("Lock", "লক করুন")}
              </button>
            )}
          </div>
        </div>
      </header>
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
                onSubmit={(e) => {
                  e.preventDefault();
                  if (passcode === ADMIN_PASSCODE) {
                    setUnlocked(true);
                    setError(false);
                  } else setError(true);
                }}
              >
                <Field
                  label={tx("Prototype passcode", "প্রোটোটাইপ পাসকোড")}
                  type="password"
                  value={passcode}
                  required
                  onChange={setPasscode}
                />
                <p className="text-xs text-muted-foreground">
                  {tx("Demo passcode: 1234", "ডেমো পাসকোড: 1234")}
                </p>
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {tx("Incorrect passcode", "ভুল পাসকোড")}
                  </p>
                )}
                <button className="shop-button justify-center" type="submit" disabled={!s.hydrated}>
                  {tx("Open Admin Panel", "অ্যাডমিন প্যানেল খুলুন")}
                </button>
              </form>
            </div>
          </main>
        ) : (
          <main className="store-width py-8">
            <div className="mb-7">
              <span className="eyebrow">{s.lt(s.data.settings.brandName)}</span>
              <h1 className="mt-2 flex items-center gap-3 font-display text-3xl">
                <LayoutDashboard size={26} />
                {tx("Admin Panel", "অ্যাডমিন প্যানেল")}
              </h1>
              <p className="mt-3 rounded-lg border border-primary/20 bg-blush px-4 py-3 text-sm">
                {tx(
                  "Local prototype · Changes save in this browser only. Checkout is not connected yet.",
                  "লোকাল প্রোটোটাইপ · পরিবর্তন শুধু এই ব্রাউজারে সংরক্ষিত। চেকআউট এখনও যুক্ত হয়নি।",
                )}
              </p>
            </div>
            <div className="mb-7 grid grid-cols-3 gap-3">
              {[
                { label: tx("Products", "পণ্য"), count: s.data.products.length },
                { label: tx("Categories", "ক্যাটাগরি"), count: s.data.categories.length },
                { label: tx("Local orders", "লোকাল অর্ডার"), count: s.data.orders.length },
              ].map((x) => (
                <div key={x.label} className="rounded-xl border bg-card p-4">
                  <p className="text-2xl font-semibold">{x.count}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{x.label}</p>
                </div>
              ))}
            </div>
            <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
              <aside className="grid gap-2">
                <nav className="grid gap-2" aria-label={tx("Admin sections", "অ্যাডমিন বিভাগ")}>
                  {tabs.map((t) => (
                    <Link
                      key={t.id}
                      to="/admin"
                      search={{ tab: t.id }}
                      aria-current={active === t.id ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${active === t.id ? "bg-primary text-primary-foreground" : "border bg-card"}`}
                    >
                      <t.icon size={17} />
                      {t.name}
                    </Link>
                  ))}
                </nav>
                <button
                  className="mt-4 rounded-lg border px-4 py-3 text-left text-sm text-destructive"
                  onClick={() => {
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
                >
                  {tx("Reset Demo Data", "ডেমো ডেটা রিসেট করুন")}
                </button>
              </aside>
              <div className="min-w-0" key={active}>
                {active === "brand" && <BrandEditor />}
                {active === "products" && <Products />}
                {active === "banners" && <CategoriesBanners />}
                {active === "orders" && <Orders />}
              </div>
            </div>
          </main>
        )}
      </ClientOnly>
    </div>
  );
}
function Products() {
  const s = useStore();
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
        {s.data.products.map((p) => (
          <article
            key={p.id}
            className="grid gap-4 rounded-xl border p-4 sm:grid-cols-[64px_minmax(0,1fr)_auto]"
          >
            <img
              src={p.images[0] || "/favicon.svg"}
              alt=""
              width={64}
              height={64}
              loading="lazy"
              className="size-16 rounded-lg object-cover"
              onError={(e) => {
                e.currentTarget.src = "/favicon.svg";
              }}
            />
            <div className="min-w-0">
              <h3 className="font-semibold">{s.lt(p.name)}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatBDT(p.price)} ·{" "}
                {s.lt(
                  s.data.categories.find((c) => c.id === p.categoryId)?.name ?? { bn: "", en: "" },
                )}
              </p>
              <div className="mt-3 flex flex-wrap gap-3">
                <Toggle
                  label={tx("Featured", "ফিচার্ড")}
                  value={p.featured}
                  onChange={(featured) =>
                    s.update((d) => ({
                      ...d,
                      products: d.products.map((x) => (x.id === p.id ? { ...x, featured } : x)),
                    }))
                  }
                />
                <Toggle
                  label={tx("In stock", "স্টকে আছে")}
                  value={p.inStock}
                  onChange={(inStock) =>
                    s.update((d) => ({
                      ...d,
                      products: d.products.map((x) => (x.id === p.id ? { ...x, inStock } : x)),
                    }))
                  }
                />
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <button
                className="rounded-lg border px-3 py-2"
                onClick={() => setEditing(p)}
                aria-label={`${tx("Edit", "সম্পাদনা")} ${s.lt(p.name)}`}
              >
                {tx("Edit", "সম্পাদনা")}
              </button>
              <button
                className="px-2 py-2 text-destructive"
                onClick={() => {
                  if (window.confirm(tx(`Delete ${p.name.en}?`, `${p.name.bn} মুছবেন?`)))
                    s.update((d) => ({ ...d, products: d.products.filter((x) => x.id !== p.id) }));
                }}
                aria-label={`${tx("Delete", "মুছুন")} ${s.lt(p.name)}`}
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
  const s = useStore();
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
        {s.data.categories.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b py-3"
          >
            <span>{s.lt(c.name)}</span>
            <div className="flex gap-4 text-sm">
              <button
                onClick={() => setCategory(c)}
                aria-label={`${tx("Edit category", "ক্যাটাগরি সম্পাদনা")} ${s.lt(c.name)}`}
              >
                {tx("Edit", "সম্পাদনা")}
              </button>
              <button
                className="text-destructive disabled:opacity-40"
                disabled={categoryInUse(s.data, c.id)}
                onClick={() => {
                  if (window.confirm(tx("Delete this category?", "এই ক্যাটাগরি মুছবেন?")))
                    s.update((d) => ({
                      ...d,
                      categories: d.categories.filter((x) => x.id !== c.id),
                    }));
                }}
                aria-label={`${tx("Delete category", "ক্যাটাগরি মুছুন")} ${s.lt(c.name)}`}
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
          {(kind === "hero" ? s.data.heroSlides : s.data.promos).map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b py-4"
            >
              <span>{s.lt(b.headline)}</span>
              <div className="flex gap-4 text-sm">
                <button
                  aria-label={`${tx("Edit banner", "ব্যানার সম্পাদনা")} ${s.lt(b.headline)}`}
                  onClick={() => setBanner({ kind, value: b })}
                >
                  {tx("Edit", "সম্পাদনা")}
                </button>
                <button
                  className="text-destructive"
                  onClick={() => {
                    if (window.confirm(tx("Delete this banner?", "এই ব্যানার মুছবেন?")))
                      s.update((d) =>
                        kind === "hero"
                          ? { ...d, heroSlides: d.heroSlides.filter((x) => x.id !== b.id) }
                          : { ...d, promos: d.promos.filter((x) => x.id !== b.id) },
                      );
                  }}
                  aria-label={`${tx("Delete banner", "ব্যানার মুছুন")} ${s.lt(b.headline)}`}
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
  const s = useStore();
  const tx = useAdminText();
  return (
    <section className="admin-panel">
      <h2 className="text-xl font-semibold">
        {tx("Recent Orders (Local Preview)", "সাম্প্রতিক অর্ডার (লোকাল প্রিভিউ)")}
      </h2>
      <p className="mt-3 text-sm text-muted-foreground">
        {tx(
          "This is not confirmation that a WhatsApp message was sent or an order was accepted. Checkout will populate this log when connected.",
          "এটি হোয়াটসঅ্যাপ মেসেজ পাঠানো বা অর্ডার গ্রহণের নিশ্চিতকরণ নয়। চেকআউট যুক্ত হলে এখানে অর্ডার দেখা যাবে।",
        )}
      </p>
      {s.data.orders.length === 0 ? (
        <div className="py-14 text-center">
          <ClipboardList size={35} className="mx-auto mb-4 text-primary" />
          <p>{tx("No local orders yet", "এখনও কোনো লোকাল অর্ডার নেই")}</p>
        </div>
      ) : (
        s.data.orders.map((o) => (
          <details key={o.id} className="mt-4 rounded-lg border p-4">
            <summary className="cursor-pointer text-sm font-semibold">
              {o.id} · {formatBDT(o.total)}
            </summary>
            <p className="mt-3 text-sm">
              {o.createdAt} · {o.customer.name}
            </p>
            <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-sm">
              {o.message}
            </pre>
          </details>
        ))
      )}
    </section>
  );
}
