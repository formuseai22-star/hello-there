import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BannerVideo } from "@/components/admin/BannerVideo";
import { z } from "zod";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingBag,
  Search,
  Truck,
  ShieldCheck,
  RotateCcw,
  MessageCircle,
  Instagram,
  Facebook,
  Sparkles,
  Grid2X2,
  Home,
  Plus,
  Minus,
  X,
} from "lucide-react";
import { StoreProvider, useStore } from "@/store/StoreProvider";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getPublicStore } from "@/lib/cloud-store.functions";
import { canOrder, discountPercent, formatBDT } from "@/store/order";
import type { Product } from "@/store/types";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "@/components/ui/sheet";

const publicStoreQuery = queryOptions({
  queryKey: ["public-store"],
  queryFn: () => getPublicStore(),
  staleTime: 0,
});

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    q: z.string().optional(),
    category: z.string().optional(),
    view: z.string().optional(),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicStoreQuery),
  errorComponent: ({ reset }) => (
    <main className="store-width py-16">
      <h1>Shop temporarily unavailable / শপ সাময়িকভাবে অনুপলব্ধ</h1>
      <button className="shop-button mt-4" onClick={reset}>
        Try again / আবার চেষ্টা করুন
      </button>
    </main>
  ),
  notFoundComponent: () => (
    <main className="store-width py-16">Shop not found / শপ পাওয়া যায়নি</main>
  ),
  head: () => ({
    meta: [
      { title: "Bankok Mart — A little beauty, every day" },
      {
        name: "description",
        content:
          "Discover beauty, skincare and everyday fashion at Bankok Mart. Your next favourite is waiting.",
      },
      { property: "og:title", content: "Bankok Mart — Beauty, Skincare & Fashion" },
      {
        property: "og:description",
        content: "A thoughtfully picked collection of beauty and everyday favourites.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CloudStorefront,
});

const fallback =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><rect width="600" height="600" fill="#fbe4ec"/><path d="M230 235h140v160H230zM270 235v-30a30 30 0 0 1 60 0v30" fill="none" stroke="#d6477a" stroke-width="8"/></svg>',
  );
function Photo({
  src,
  alt,
  className = "",
  first = false,
}: {
  src: string;
  alt: string;
  className?: string;
  first?: boolean;
}) {
  return (
    <img
      src={src || fallback}
      alt={alt}
      width={1000}
      height={800}
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : "auto"}
      className={className}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = fallback;
      }}
    />
  );
}

function CloudStorefront() {
  const { data } = useSuspenseQuery(publicStoreQuery);
  return (
    <StoreProvider initialData={data} persistCatalog={false}>
      <Index />
    </StoreProvider>
  );
}

function Index() {
  const s = useStore();
  const { data, lang, lt, t } = s;
  const bn = lang === "bn";
  const text = (en: string, bangla: string) => (bn ? bangla : en);
  const { q = "", category = "", view = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [slide, setSlide] = useState(0);
  const hero = data.heroSlides[slide] ?? data.heroSlides[0];
  const products = data.products.filter(
    (p) =>
      (!category || p.categoryId === category) &&
      (!q ||
        `${p.name.en} ${p.name.bn} ${data.categories.find((c) => c.id === p.categoryId)?.name.en ?? ""} ${data.categories.find((c) => c.id === p.categoryId)?.name.bn ?? ""}`
          .toLowerCase()
          .includes(q.toLowerCase())) &&
      (view !== "wishlist" || s.wishlist.includes(p.id)),
  );
  const filter = (id: string) => {
    void navigate({ search: { category: id || undefined } });
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
  };
  const active = data.products.find((p) => p.id === s.activeProductId);
  const cartSubtotal = s.cart.reduce(
    (n, c) => n + (data.products.find((p) => p.id === c.productId)?.price ?? 0) * c.qty,
    0,
  );
  return (
    <div className="min-h-screen pb-16 font-sans md:pb-0">
      <div className="bg-ink text-ink-foreground">
        <div className="store-width flex min-h-9 items-center justify-center gap-2 text-[11px] sm:justify-between sm:text-xs">
          <span className="hidden sm:block">
            {text("A little beauty, every day.", "প্রতিদিন, একটু সৌন্দর্যের ছোঁয়া।")}
          </span>
          <span>{lt(data.settings.announcement)}</span>
          <span className="hidden items-center gap-3 lg:flex">
            <a href={data.settings.facebook} aria-label="Facebook">
              <Facebook size={13} />
            </a>
            <a href={data.settings.instagram} aria-label="Instagram">
              <Instagram size={13} />
            </a>
          </span>
        </div>
      </div>
      <header className="bg-card">
        <div className="store-width grid grid-cols-[1fr_auto] items-center gap-5 py-6 md:grid-cols-[250px_1fr_auto]">
          <Link
            to="/"
            search={{}}
            className="flex items-center gap-2.5"
            aria-label={lt(data.settings.brandName)}
          >
            <img
              src={data.settings.logoUrl || "/favicon.svg"}
              alt=""
              width={40}
              height={40}
              className="size-10 object-contain"
              onError={(e) => {
                e.currentTarget.src = "/favicon.svg";
              }}
            />
            <span>
              <span className="block font-display text-2xl font-semibold tracking-tight">
                {lt(data.settings.brandName)}
              </span>
              <span className="block text-[10px] tracking-[.18em] text-muted-foreground">
                {lt(data.settings.tagline)}
              </span>
            </span>
          </Link>
          <form
            className="order-3 col-span-2 flex h-11 items-center rounded-full border bg-background px-4 md:order-none md:col-span-1 md:mx-4"
            onSubmit={(e) => {
              e.preventDefault();
              document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <Search size={17} className="text-muted-foreground" />
            <ClientOnly
              fallback={
                <span className="min-w-0 flex-1 px-3 text-sm text-muted-foreground">
                  {t("searchPlaceholder")}
                </span>
              }
            >
              <input
                aria-label={t("search")}
                placeholder={t("searchPlaceholder")}
                value={q}
                onChange={(e) =>
                  void navigate({
                    search: (prev) => ({ ...prev, q: e.target.value || undefined }),
                    replace: true,
                  })
                }
                className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-hidden"
              />
            </ClientOnly>
            <button aria-label={t("search")} className="text-primary">
              <ArrowRight size={17} />
            </button>
          </form>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 text-xs">
              <button
                onClick={() => s.setLang("bn")}
                aria-pressed={bn}
                className={bn ? "font-bold text-primary" : "text-muted-foreground"}
              >
                BN
              </button>
              <span className="text-border">|</span>
              <button
                onClick={() => s.setLang("en")}
                aria-pressed={!bn}
                className={!bn ? "font-bold text-primary" : "text-muted-foreground"}
              >
                EN
              </button>
            </div>
            <Link
              to="/"
              search={{ view: "wishlist" }}
              aria-label={t("wishlist")}
              className="relative hidden sm:block"
            >
              <Heart size={21} />
              <span className="counter">{s.wishlist.length}</span>
            </Link>
            <button onClick={() => s.setCartOpen(true)} aria-label={t("cart")} className="relative">
              <ShoppingBag size={22} />
              <span className="counter">{s.cartCount}</span>
            </button>
            <Link to="/admin" search={{}} className="text-xs text-muted-foreground">
              {t("admin")}
            </Link>
          </div>
        </div>
        <nav aria-label={t("categories")} className="border-y">
          <div className="store-width no-scrollbar flex items-center gap-7 overflow-x-auto py-3.5 text-xs whitespace-nowrap">
            <Link
              to="/"
              search={{}}
              className={!category && !view ? "font-semibold text-primary" : ""}
            >
              {t("home")}
            </Link>
            {data.categories.map((c) => (
              <Link
                key={c.id}
                to="/"
                search={{ category: c.id }}
                className={
                  category === c.id
                    ? "font-semibold text-primary"
                    : "text-muted-foreground hover:text-primary"
                }
              >
                {lt(c.name)}
              </Link>
            ))}
            <span className="ml-auto hidden items-center gap-1.5 font-medium text-primary xl:flex">
              <Sparkles size={14} />
              {text("Find your everyday glow", "প্রতিদিনের উজ্জ্বলতা খুঁজে নিন")}
            </span>
          </div>
        </nav>
      </header>
      <main className="store-width">
        {hero && (
          <section
            className="relative mt-6 isolate overflow-hidden rounded-2xl bg-blush"
            aria-label={text("New collection", "নতুন কালেকশন")}
          >
            <Photo
              src={hero.image}
              alt=""
              first
              className="absolute inset-0 -z-10 h-full w-full object-cover object-[68%_center]"
            />
            {data.settings.heroVideoEnabled && data.settings.heroVideoUrl && (
              <BannerVideo
                key={data.settings.heroVideoUrl}
                url={data.settings.heroVideoUrl}
                poster={hero.image}
              />
            )}
            <div className="absolute inset-0 -z-10 bg-hero-fade" />
            <div className="max-w-xl px-7 py-16 sm:px-14 sm:py-20">
              <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/70 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-primary">
                <Sparkles size={13} />
                {lt(hero.eyebrow)}
              </span>
              <h1 className="max-w-md font-display text-4xl leading-[1.18] font-medium tracking-tight sm:text-6xl">
                {lt(hero.headline)}
              </h1>
              <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink/75 sm:text-base">
                {lt(hero.sub)}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button className="shop-button" onClick={() => filter("")}>
                  {lt(hero.cta)}
                  <ArrowRight size={16} />
                </button>
                <button
                  className="shop-button border border-ink/20 bg-card/60 text-ink"
                  onClick={() => filter("skincare")}
                >
                  {lt(hero.cta2)}
                  <ArrowRight size={16} />
                </button>
              </div>
              <div className="mt-10 flex items-center gap-2">
                <span className="flex -space-x-1.5">
                  {["♡", "✿", "★"].map((x) => (
                    <span
                      key={x}
                      className="flex size-7 items-center justify-center rounded-full border-2 border-card bg-secondary text-primary"
                    >
                      {x}
                    </span>
                  ))}
                </span>
                <span className="text-[11px] text-ink/70">
                  {text("Thoughtfully picked. Made for you.", "যত্নের সাথে বাছাই, আপনার জন্য।")}
                </span>
              </div>
            </div>
            <div className="absolute right-5 bottom-5 flex gap-2">
              <button
                className="carousel-button"
                aria-label={t("previous")}
                onClick={() =>
                  setSlide((slide - 1 + data.heroSlides.length) % data.heroSlides.length)
                }
              >
                <ChevronLeft size={18} />
              </button>
              <button
                className="carousel-button"
                aria-label={t("next")}
                onClick={() => setSlide((slide + 1) % data.heroSlides.length)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            <div className="absolute bottom-5 left-1/2 flex gap-1.5">
              {data.heroSlides.map((h, i) => (
                <button
                  key={h.id}
                  onClick={() => setSlide(i)}
                  aria-label={`${text("Banner", "ব্যানার")} ${i + 1}`}
                  aria-pressed={slide === i}
                  className={`h-1.5 rounded-full ${slide === i ? "w-6 bg-primary" : "w-1.5 bg-primary/30"}`}
                />
              ))}
            </div>
          </section>
        )}
        <section id="categories" className="py-11">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                {text("A WORLD OF LITTLE FAVOURITES", "আপনার পছন্দের ছোট্ট জগৎ")}
              </span>
              <h2>{t("shopByCategory")}</h2>
            </div>
            <span className="hidden text-xs text-muted-foreground sm:block">
              {text("Something lovely for every you", "আপনার জন্য সুন্দর কিছু")}
            </span>
          </div>
          <div className="no-scrollbar mt-7 grid auto-cols-[100px] grid-flow-col gap-5 overflow-x-auto sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-8 sm:gap-4">
            {data.categories.map((c) => (
              <button key={c.id} onClick={() => filter(c.id)} className="group text-center">
                <span
                  className={`mx-auto block aspect-square overflow-hidden rounded-full border-4 transition-transform group-hover:-translate-y-1 ${category === c.id ? "border-primary/40" : "border-secondary"}`}
                >
                  <Photo src={c.image} alt="" className="h-full w-full object-cover" />
                </span>
                <span className="mt-3 block text-xs font-medium">{lt(c.name)}</span>
              </button>
            ))}
          </div>
        </section>
        <section id="products" className="scroll-mt-5 pb-11">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                {text("YOUR NEXT FAVOURITE IS HERE", "আপনার নতুন পছন্দ এখানেই")}
              </span>
              <h2>
                {view === "wishlist"
                  ? t("wishlist")
                  : q
                    ? t("results")
                    : category
                      ? lt(
                          data.categories.find((c) => c.id === category)?.name ?? {
                            bn: "পণ্য",
                            en: "Products",
                          },
                        )
                      : text("The everyday favourites", "প্রতিদিনের পছন্দের পণ্য")}
              </h2>
            </div>
            <Link
              to="/"
              search={{}}
              className="flex items-center gap-2 text-xs font-medium text-primary"
            >
              {q || category || view ? t("clearFilters") : t("viewAll")}
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {products.map((p) => (
              <article
                key={p.id}
                className="group overflow-hidden rounded-xl border border-border/60 bg-card"
              >
                <div className="relative aspect-[1.12] overflow-hidden bg-secondary">
                  <button
                    onClick={() => s.openProduct(p.id)}
                    aria-label={`${t("details")}: ${lt(p.name)}`}
                    className="h-full w-full"
                  >
                    <Photo
                      src={p.images[0] ?? ""}
                      alt={lt(p.name)}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>
                  {discountPercent(p.price, p.comparePrice) > 0 && (
                    <span className="absolute top-3 left-3 rounded bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground">
                      -{discountPercent(p.price, p.comparePrice)}%
                    </span>
                  )}
                  <button
                    className="absolute top-3 right-3 flex size-8 items-center justify-center rounded-full bg-card/90 text-ink"
                    aria-label={`${s.wishlist.includes(p.id) ? t("removeFromWishlist") : t("addToWishlist")}: ${lt(p.name)}`}
                    onClick={() => s.toggleWish(p.id)}
                  >
                    <Heart
                      size={15}
                      className={s.wishlist.includes(p.id) ? "fill-primary text-primary" : ""}
                    />
                  </button>
                  {!p.inStock && (
                    <span className="absolute bottom-3 left-3 rounded bg-ink px-2 py-1 text-[10px] text-ink-foreground">
                      {t("outOfStock")}
                    </span>
                  )}
                </div>
                <div className="p-3 sm:p-4">
                  <span className="text-[9px] tracking-wider text-muted-foreground uppercase">
                    {lt(
                      data.categories.find((c) => c.id === p.categoryId)?.name ?? {
                        bn: "",
                        en: "",
                      },
                    )}
                  </span>
                  <h3 className="mt-1 truncate text-sm font-semibold">{lt(p.name)}</h3>
                  <div className="mt-2 flex items-center gap-1 text-[10px]">
                    <span className="tracking-wide text-star">★★★★★</span>
                    <span className="text-muted-foreground">
                      {p.rating} ({p.reviews})
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <strong className="text-base text-primary">{formatBDT(p.price)}</strong>
                    {p.comparePrice > p.price && (
                      <del className="text-xs text-muted-foreground">
                        {formatBDT(p.comparePrice)}
                      </del>
                    )}
                    <span className="ml-auto hidden gap-1 sm:flex">
                      {p.variants.slice(0, 3).map((v) => (
                        <span
                          key={v.id}
                          style={{
                            backgroundColor: /^#[0-9a-f]{6}$/i.test(v.hex)
                              ? v.hex
                              : "var(--secondary)",
                          }}
                          className="size-2.5 rounded-full border border-ink/10"
                        />
                      ))}
                    </span>
                  </div>
                  <div className="mt-3 flex gap-1.5">
                    <button
                      disabled={!p.inStock}
                      onClick={() => s.openProduct(p.id)}
                      className="flex flex-1 items-center justify-center gap-1 rounded-md bg-secondary py-2 text-[10px] font-semibold text-primary transition-colors hover:bg-blush disabled:opacity-40"
                    >
                      <Plus size={12} />
                      {t("addToCart")}
                    </button>
                    <button
                      onClick={() => s.openProduct(p.id)}
                      className="rounded-md border px-2 text-[10px] text-muted-foreground"
                    >
                      {t("details")}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {products.length === 0 && (
            <p className="rounded-xl border bg-card py-12 text-center text-muted-foreground">
              {view === "wishlist" ? t("wishlistEmpty") : t("noProducts")}
            </p>
          )}
        </section>
        <section
          className="grid gap-5 pb-12 md:grid-cols-2"
          aria-label={text("Special collections", "বিশেষ কালেকশন")}
        >
          {data.promos.map((p) => (
            <div key={p.id} className="relative isolate overflow-hidden rounded-xl bg-secondary">
              <Photo
                src={p.image}
                alt=""
                className="absolute inset-0 -z-10 h-full w-full object-cover"
              />
              <div className="absolute inset-0 -z-10 bg-hero-fade" />
              <div className="max-w-[65%] px-7 py-11">
                <span className="eyebrow">{lt(p.sub)}</span>
                <h2 className="mt-2 font-display text-3xl leading-tight">{lt(p.headline)}</h2>
                <button
                  className="mt-6 inline-flex items-center gap-2 border-b border-ink pb-1 text-xs font-semibold"
                  onClick={() => filter(p.categoryId)}
                >
                  {lt(p.cta)}
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </section>
        <section className="grid grid-cols-2 gap-7 border-y py-7 lg:grid-cols-4">
          {[
            { Icon: Truck, title: "trustDelivery", sub: "trustDeliverySub" },
            { Icon: RotateCcw, title: "trustReturns", sub: "trustReturnsSub" },
            { Icon: ShieldCheck, title: "trustAuthentic", sub: "trustAuthenticSub" },
            { Icon: MessageCircle, title: "trustSupport", sub: "trustSupportSub" },
          ].map(({ Icon, title, sub }) => (
            <div key={title} className="flex items-center gap-3">
              <Icon size={25} strokeWidth={1.4} className="shrink-0 text-primary" />
              <div>
                <h3 className="text-xs font-semibold">{t(title as "trustDelivery")}</h3>
                <p className="mt-1 text-[10px] text-muted-foreground">
                  {t(sub as "trustDeliverySub")}
                </p>
              </div>
            </div>
          ))}
        </section>
      </main>
      <footer className="mt-10 bg-secondary/40">
        <div className="store-width grid gap-8 py-10 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <h2 className="font-display text-2xl">{lt(data.settings.brandName)}</h2>
            <p className="mt-3 max-w-xs text-xs leading-6 text-muted-foreground">
              {text(
                "A thoughtfully picked collection of beauty, skincare and everyday style. Little things to make you feel like you.",
                "যত্নের সাথে বাছাই করা বিউটি, স্কিনকেয়ার ও প্রতিদিনের ফ্যাশন। নিজেকে ভালোবাসার ছোট্ট আয়োজন।",
              )}
            </p>
            <div className="mt-4 flex gap-3 text-primary">
              <a href={data.settings.instagram} aria-label="Instagram">
                <Instagram size={18} />
              </a>
              <a href={data.settings.facebook} aria-label="Facebook">
                <Facebook size={18} />
              </a>
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold">{t("categories")}</h3>
            <div className="grid gap-2 text-xs text-muted-foreground">
              {data.categories.slice(0, 4).map((c) => (
                <Link key={c.id} to="/" search={{ category: c.id }}>
                  {lt(c.name)}
                </Link>
              ))}
            </div>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold">{t("contact")}</h3>
            <a
              href={`https://wa.me/${data.settings.whatsapp.replace(/\D/g, "")}`}
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              <MessageCircle size={15} />+{data.settings.whatsapp}
            </a>
            <p className="mt-3 text-xs text-muted-foreground">
              {text("Dhaka, Bangladesh", "ঢাকা, বাংলাদেশ")}
            </p>
            <p className="mt-4 text-[10px] text-primary">
              {text("First look · Demo products & prices", "প্রথম প্রিভিউ · নমুনা পণ্য ও দাম")}
            </p>
          </div>
        </div>
        <div className="store-width flex flex-wrap justify-between gap-2 border-t py-5 text-[10px] text-muted-foreground">
          <span>
            © 2026 {lt(data.settings.brandName)}. {t("rights")}
          </span>
          <span>{text("Beauty, with a little love.", "সৌন্দর্যে, ভালোবাসার ছোঁয়া।")}</span>
        </div>
      </footer>
      <nav
        aria-label={text("Mobile navigation", "মোবাইল নেভিগেশন")}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t bg-card py-2 md:hidden"
      >
        <Link to="/" search={{}} className="mobile-nav">
          <Home size={19} />
          {t("home")}
        </Link>
        <a href="#categories" className="mobile-nav">
          <Grid2X2 size={19} />
          {t("categories")}
        </a>
        <Link to="/" search={{ view: "wishlist" }} className="mobile-nav">
          <Heart size={19} />
          {t("wishlist")}
        </Link>
        <button className="mobile-nav" onClick={() => s.setCartOpen(true)}>
          <ShoppingBag size={19} />
          {t("cart")} ({s.cartCount})
        </button>
      </nav>
      <Dialog
        open={!!active}
        onOpenChange={(open) => {
          if (!open) s.openProduct(null);
        }}
      >
        <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto rounded-xl [&>button:last-child]:hidden">
          {active && <ProductPreview key={active.id} product={active} />}
          <DialogClose
            className="absolute top-4 right-4 rounded-full bg-card p-1"
            aria-label={text("Close", "বন্ধ করুন")}
          >
            <X size={18} />
          </DialogClose>
        </DialogContent>
      </Dialog>
      <Sheet open={s.cartOpen} onOpenChange={s.setCartOpen}>
        <SheetContent className="flex w-full flex-col overflow-y-auto sm:max-w-md [&>button:first-child]:hidden">
          <SheetTitle>
            {t("yourCart")} ({s.cartCount})
          </SheetTitle>
          <SheetDescription>
            {text(
              "Your little favourites, all in one place.",
              "আপনার পছন্দের সব পণ্য এক জায়গায়।",
            )}
          </SheetDescription>
          <SheetClose className="absolute top-4 right-4" aria-label={text("Close", "বন্ধ করুন")}>
            <X size={19} />
          </SheetClose>
          {s.cart.length === 0 ? (
            <div className="my-16 text-center">
              <ShoppingBag className="mx-auto mb-4 text-primary" size={40} />
              <p>{t("cartEmpty")}</p>
              <button className="shop-button mx-auto mt-5" onClick={() => s.setCartOpen(false)}>
                {t("continueShopping")}
              </button>
            </div>
          ) : (
            <>
              {s.cart.map((c) => {
                const p = data.products.find((p) => p.id === c.productId);
                if (!p) return null;
                return (
                  <div key={c.key} className="flex gap-3 border-b py-4">
                    <Photo
                      src={p.images[0] ?? ""}
                      alt=""
                      className="size-20 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold">{lt(p.name)}</h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {p.variants.find((v) => v.id === c.variantId)?.name} {c.size}
                      </p>
                      <p className="mt-2 text-sm text-primary">{formatBDT(p.price * c.qty)}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <button
                            aria-label={t("decrease")}
                            onClick={() => s.setQty(c.key, c.qty - 1)}
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs">{c.qty}</span>
                          <button
                            aria-label={t("increase")}
                            onClick={() => s.setQty(c.key, c.qty + 1)}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <button
                          onClick={() => s.removeFromCart(c.key)}
                          className="text-xs text-muted-foreground"
                        >
                          {t("remove")}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div className="mt-auto pt-5">
                <div className="flex justify-between font-semibold">
                  <span>{t("subtotal")}</span>
                  <span>{formatBDT(cartSubtotal)}</span>
                </div>
                <p className="mt-4 rounded-lg bg-secondary p-4 text-xs leading-relaxed text-muted-foreground">
                  {text(
                    "This is your first storefront preview. The delivery form and WhatsApp order checkout are coming next; no order has been sent.",
                    "এটি আপনার প্রথম স্টোরফ্রন্ট প্রিভিউ। ডেলিভারি ফর্ম ও হোয়াটসঅ্যাপ অর্ডার পরবর্তী ধাপে যুক্ত হবে; কোনো অর্ডার পাঠানো হয়নি।",
                  )}
                </p>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
function ProductPreview({ product: p }: { product: Product }) {
  const s = useStore();
  const { t, lt } = s;
  const [variant, setVariant] = useState("");
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <Photo
        src={p.images[0] ?? ""}
        alt={lt(p.name)}
        className="aspect-square w-full rounded-xl object-cover"
      />
      <div>
        <DialogTitle className="pr-4 text-xl leading-normal">{lt(p.name)}</DialogTitle>
        <DialogDescription className="mt-3 leading-relaxed">{lt(p.description)}</DialogDescription>
        <p className="my-4 text-xl font-semibold text-primary">{formatBDT(p.price)}</p>
        {p.variants.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold">{t("color")}</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {p.variants.map((v) => (
                <button
                  key={v.id}
                  aria-label={v.name}
                  aria-pressed={variant === v.id}
                  onClick={() => {
                    setVariant(v.id);
                    setAdded(false);
                  }}
                  className={`flex items-center gap-2 rounded-full border px-2 py-1 text-[10px] ${variant === v.id ? "border-primary bg-secondary" : "border-border"}`}
                >
                  <span
                    className="size-4 rounded-full border"
                    style={{
                      backgroundColor: /^#[0-9a-f]{6}$/i.test(v.hex) ? v.hex : "var(--secondary)",
                    }}
                  />
                  {v.name}
                </button>
              ))}
            </div>
            {!variant && <p className="mt-2 text-[10px] text-primary">{t("selectColor")}</p>}
          </div>
        )}
        {p.sizes.length > 0 && (
          <div className="mt-4">
            <h3 className="text-xs font-semibold">{t("size")}</h3>
            <div className="mt-2 flex gap-2">
              {p.sizes.map((v) => (
                <button
                  key={v}
                  onClick={() => setSize(size === v ? "" : v)}
                  aria-pressed={size === v}
                  className={`rounded border px-3 py-1 text-xs ${size === v ? "border-primary bg-secondary" : ""}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="mt-5 flex items-center gap-4">
          <span className="text-xs">{t("quantity")}</span>
          <div className="flex items-center gap-4 rounded border p-2">
            <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label={t("decrease")}>
              <Minus size={14} />
            </button>
            <span className="text-sm">{qty}</span>
            <button onClick={() => setQty(qty + 1)} aria-label={t("increase")}>
              <Plus size={14} />
            </button>
          </div>
        </div>
        <p className="mt-4 text-sm">
          {t("subtotal")}: <strong>{formatBDT(p.price * qty)}</strong>
        </p>
        <button
          disabled={!canOrder(p, variant)}
          className="shop-button mt-4 w-full justify-center disabled:opacity-40"
          onClick={() => {
            s.addToCart({ productId: p.id, variantId: variant, size, qty });
            setAdded(true);
          }}
        >
          <ShoppingBag size={16} />
          {p.inStock ? t("addToCart") : t("outOfStock")}
        </button>
        {added && (
          <p role="status" className="mt-3 text-sm text-primary">
            {t("addedToCart")}
          </p>
        )}
      </div>
    </div>
  );
}
