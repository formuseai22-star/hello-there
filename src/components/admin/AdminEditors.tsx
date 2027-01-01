import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useAdminStore } from "./AdminStoreProvider";
import type { Category, HeroSlide, LText, Product, PromoBanner, Settings } from "@/store/types";
import {
  categorySchema,
  heroSchema,
  productSchema,
  promoSchema,
  settingsSchema,
} from "@/store/admin-validation";
import { normalizeWhatsapp } from "@/store/order";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function useAdminText() {
  const { lang } = useAdminStore();
  return (en: string, bn: string) => (lang === "bn" ? bn : en);
}
export function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  min,
  max,
  step,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  min?: number;
  max?: number | undefined;
  step?: string;
}) {
  return (
    <label className="grid gap-2 text-sm font-medium">
      {label}
      <input
        className="admin-input"
        type={type}
        value={value}
        required={required}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Bilingual({
  label,
  value,
  onChange,
}: {
  label: string;
  value: LText;
  onChange: (value: LText) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field
        label={`${label} (BN)`}
        value={value.bn}
        required
        onChange={(bn) => onChange({ ...value, bn })}
      />
      <Field
        label={`${label} (EN)`}
        value={value.en}
        required
        onChange={(en) => onChange({ ...value, en })}
      />
    </div>
  );
}
export function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { id: string; name: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-2 text-sm font-medium">
      <span>{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.id} value={o.id}>
              {o.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
export function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 rounded-lg border p-3 text-sm">
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 accent-primary"
      />
      {label}
    </label>
  );
}
function Actions({ cancel }: { cancel?: () => void }) {
  const tx = useAdminText();
  const s = useAdminStore();
  return (
    <div className="flex gap-3 border-t pt-5">
      <button type="submit" className="shop-button">
        {s.mode === "cloud"
          ? tx("Apply to online draft", "অনলাইন খসড়ায় প্রয়োগ করুন")
          : tx("Save changes", "পরিবর্তন সংরক্ষণ করুন")}
      </button>
      {cancel && (
        <button type="button" className="rounded-lg border px-5 text-sm" onClick={cancel}>
          {tx("Cancel", "বাতিল")}
        </button>
      )}
    </div>
  );
}
function Media({
  label,
  value,
  onChange,
  multiple = false,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  multiple?: boolean;
}) {
  const tx = useAdminText();
  const [uploading, setUploading] = useState(false);
  const { mode } = useAdminStore();
  return (
    <div className="grid gap-3">
      <label className="grid gap-2 text-sm font-medium">
        {label}
        <textarea
          className="admin-input min-h-20"
          value={value.join("\n")}
          onChange={(e) => onChange(multiple ? e.target.value.split("\n") : [e.target.value])}
          placeholder="https://…"
        />
      </label>
      <p className="text-xs text-muted-foreground">
        {tx(
          "HTTPS image URLs. One per line for multiple photos. Or upload PNG, JPG or WebP (up to 1 MB each). Apply photos to the section, then save changes.",
          "HTTPS ছবির লিংক দিন। একাধিক ছবির জন্য প্রতি লাইনে একটি লিংক। অথবা PNG, JPG, WebP আপলোড করুন (প্রতিটি সর্বোচ্চ ১ MB)। বিভাগে ছবি প্রয়োগ করে পরিবর্তন সংরক্ষণ করুন।",
        )}
      </p>
      {mode === "cloud" && (
        <p className="text-xs text-muted-foreground">
          {tx(
            "Online images use HTTPS URLs. File upload previews are available in the local demo only.",
            "অনলাইন ছবির জন্য HTTPS লিংক ব্যবহার করুন। ফাইল আপলোড প্রিভিউ শুধু লোকাল ডেমোতে আছে।",
          )}
        </p>
      )}
      <label className="text-sm">
        {tx("Upload photos", "ছবি আপলোড করুন")}
        <input
          className="mt-2 block w-full text-xs"
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple={multiple}
          disabled={uploading || mode === "cloud"}
          onChange={async (e) => {
            const files = Array.from(e.target.files ?? []);
            if (
              files.some(
                (f) =>
                  !["image/png", "image/jpeg", "image/webp"].includes(f.type) ||
                  f.size > 1024 * 1024,
              )
            ) {
              toast.error(
                tx(
                  "Use PNG, JPG or WebP files under 1 MB.",
                  "১ MB-এর কম PNG, JPG বা WebP ছবি দিন।",
                ),
              );
              return;
            }
            setUploading(true);
            try {
              const urls = await Promise.all(
                files.map(
                  (f) =>
                    new Promise<string>((resolve, reject) => {
                      const r = new FileReader();
                      r.onload = () =>
                        typeof r.result === "string" ? resolve(r.result) : reject();
                      r.onerror = reject;
                      r.readAsDataURL(f);
                    }),
                ),
              );
              onChange(multiple ? [...value.filter(Boolean), ...urls] : urls.slice(0, 1));
            } catch {
              toast.error(tx("Could not read the photo.", "ছবিটি পড়া যায়নি।"));
            } finally {
              setUploading(false);
            }
          }}
        />
      </label>
      <div className="flex flex-wrap gap-2">
        {value
          .filter((u) => u.startsWith("https://") || /^data:image\/(png|jpeg|webp);base64,/.test(u))
          .map((u, i) => (
            <div key={i} className="relative">
              <img
                src={u}
                alt={tx("Photo preview", "ছবির প্রিভিউ")}
                width={80}
                height={80}
                loading="lazy"
                className="size-20 rounded-lg border object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/favicon.svg";
                }}
              />
              <button
                type="button"
                className="absolute -top-2 -right-2 rounded-full border bg-card px-2"
                aria-label={`${tx("Remove photo", "ছবি মুছুন")} ${i + 1}`}
                onClick={() => onChange(value.filter((_, n) => n !== i))}
              >
                ×
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}
function Panel({ children }: { children: ReactNode }) {
  return <div className="admin-panel grid gap-5">{children}</div>;
}

export function BrandEditor() {
  const s = useAdminStore();
  const tx = useAdminText();
  const [draft, setDraft] = useState<Settings>(s.data.settings);
  useEffect(() => setDraft(s.data.settings), [s.data.settings]);
  const change = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = settingsSchema.safeParse({
          ...draft,
          whatsapp: normalizeWhatsapp(draft.whatsapp),
        });
        if (!parsed.success) {
          toast.error(
            tx(
              "Check required translations, colors, charges and HTTPS links. Video needs a URL when enabled; WhatsApp needs a country code.",
              "অনুবাদ, রং, চার্জ ও HTTPS লিংক যাচাই করুন। ভিডিও চালু করতে লিংক এবং হোয়াটসঅ্যাপে দেশের কোড প্রয়োজন।",
            ),
          );
          return;
        }
        s.update((d) => ({ ...d, settings: parsed.data }));
        setDraft(parsed.data);
        toast.success(
          s.mode === "cloud"
            ? tx(
                "Draft updated — click Save online changes",
                "খসড়া আপডেট হয়েছে — অনলাইন পরিবর্তন সংরক্ষণ করুন",
              )
            : tx("Shop settings updated", "শপের সেটিংস আপডেট হয়েছে"),
        );
      }}
    >
      <Panel>
        <h2 className="text-xl font-semibold">{tx("Your brand", "আপনার ব্র্যান্ড")}</h2>
        <Bilingual
          label={tx("Brand name", "ব্র্যান্ডের নাম")}
          value={draft.brandName}
          onChange={(v) => change("brandName", v)}
        />
        <Bilingual
          label={tx("Tagline", "ট্যাগলাইন")}
          value={draft.tagline}
          onChange={(v) => change("tagline", v)}
        />
        <Bilingual
          label={tx("Announcement", "ঘোষণা")}
          value={draft.announcement}
          onChange={(v) => change("announcement", v)}
        />
        <Media
          label={tx("Logo image", "লোগোর ছবি")}
          value={[draft.logoUrl]}
          onChange={(v) => change("logoUrl", v[0] ?? "")}
        />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field
            type="color"
            label={tx("Primary color", "প্রধান রং")}
            value={draft.primaryColor}
            onChange={(v) => change("primaryColor", v)}
          />
          <Field
            type="color"
            label={tx("Accent color", "দ্বিতীয় রং")}
            value={draft.accentColor}
            onChange={(v) => change("accentColor", v)}
          />
          <Choice
            label={tx("Default language", "ডিফল্ট ভাষা")}
            value={draft.defaultLang}
            options={[
              { id: "bn", name: "বাংলা" },
              { id: "en", name: "English" },
            ]}
            onChange={(v) => change("defaultLang", v === "en" ? "en" : "bn")}
          />
        </div>
      </Panel>
      <Panel>
        <h2 className="text-xl font-semibold">{tx("Delivery & contact", "ডেলিভারি ও যোগাযোগ")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label={tx("Inside Dhaka charge (৳)", "ঢাকার ভিতরে চার্জ (৳)")}
            type="number"
            min={0}
            step="any"
            value={draft.deliveryDhaka}
            onChange={(v) => change("deliveryDhaka", Number(v))}
          />
          <Field
            label={tx("Outside Dhaka charge (৳)", "ঢাকার বাইরে চার্জ (৳)")}
            type="number"
            min={0}
            step="any"
            value={draft.deliveryOutside}
            onChange={(v) => change("deliveryOutside", Number(v))}
          />
        </div>
        <Field
          label={tx("WhatsApp number (country code)", "হোয়াটসঅ্যাপ নম্বর (দেশের কোড)")}
          required
          value={draft.whatsapp}
          onChange={(v) => change("whatsapp", v)}
        />
        {(["facebook", "instagram", "youtube"] as const).map((k) => (
          <Field
            key={k}
            label={k === "facebook" ? "Facebook" : k === "instagram" ? "Instagram" : "YouTube"}
            value={draft[k]}
            onChange={(v) => change(k, v)}
          />
        ))}
      </Panel>
      <Panel>
        <h2 className="text-xl font-semibold">{tx("Banner video", "ব্যানার ভিডিও")}</h2>
        <p className="text-sm text-muted-foreground">
          {tx(
            "Photos are the default. Enable a muted looping video using your own HTTPS video URL. Visitors can pause it; reduced-motion visitors see the photo.",
            "ডিফল্ট হিসেবে ছবি দেখানো হয়। নিজের HTTPS ভিডিও লিংক দিয়ে নিঃশব্দ লুপিং ভিডিও চালু করুন। দর্শক থামাতে পারবেন; কম অ্যানিমেশন পছন্দ করলে ছবি দেখবেন।",
          )}
        </p>
        <Toggle
          label={tx("Enable banner video", "ব্যানার ভিডিও চালু করুন")}
          value={draft.heroVideoEnabled}
          onChange={(v) => change("heroVideoEnabled", v)}
        />
        <Field
          label={tx("Video URL", "ভিডিও লিংক")}
          value={draft.heroVideoUrl}
          onChange={(v) => change("heroVideoUrl", v)}
        />
      </Panel>
      <Actions />
    </form>
  );
}
export function ProductEditor({ product, cancel }: { product: Product; cancel: () => void }) {
  const s = useAdminStore();
  const tx = useAdminText();
  const [draft, setDraft] = useState(product);
  const change = <K extends keyof Product>(k: K, value: Product[K]) =>
    setDraft((d) => ({ ...d, [k]: value }));
  return (
    <form
      className="admin-panel grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = productSchema.safeParse(draft);
        if (!parsed.success || !s.data.categories.some((c) => c.id === draft.categoryId)) {
          toast.error(
            tx(
              "Check both translations, a category, valid photos, prices and shade colors.",
              "দুই ভাষার অনুবাদ, ক্যাটাগরি, ছবি, মূল্য ও শেডের রং যাচাই করুন।",
            ),
          );
          return;
        }
        s.update((d) => ({
          ...d,
          products: d.products.some((p) => p.id === draft.id)
            ? d.products.map((p) => (p.id === draft.id ? parsed.data : p))
            : [...d.products, parsed.data],
        }));
        toast.success(
          s.mode === "cloud"
            ? tx("Product applied to draft", "পণ্য খসড়ায় প্রয়োগ করা হয়েছে")
            : tx("Product saved", "পণ্য সংরক্ষিত"),
        );
        cancel();
      }}
    >
      <h2 className="text-xl font-semibold">{tx("Product editor", "পণ্য সম্পাদনা")}</h2>
      <Bilingual
        label={tx("Product name", "পণ্যের নাম")}
        value={draft.name}
        onChange={(v) => change("name", v)}
      />
      <Bilingual
        label={tx("Description", "বিবরণ")}
        value={draft.description}
        onChange={(v) => change("description", v)}
      />
      <Choice
        label={tx("Category", "ক্যাটাগরি")}
        value={draft.categoryId}
        options={s.data.categories.map((c) => ({ id: c.id, name: s.lt(c.name) }))}
        onChange={(v) => change("categoryId", v)}
      />
      <Media
        label={tx("Product images", "পণ্যের ছবি")}
        value={draft.images}
        multiple
        onChange={(v) => change("images", v)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {(["price", "comparePrice", "rating", "reviews"] as const).map((k) => (
          <Field
            key={k}
            type="number"
            min={0}
            max={k === "rating" ? 5 : undefined}
            step={k === "reviews" ? "1" : "any"}
            label={
              k === "price"
                ? tx("Selling price (৳)", "বিক্রয় মূল্য (৳)")
                : k === "comparePrice"
                  ? tx("Regular price (৳)", "নিয়মিত মূল্য (৳)")
                  : k === "rating"
                    ? tx("Rating (0–5)", "রেটিং (০–৫)")
                    : tx("Review count", "রিভিউ সংখ্যা")
            }
            value={draft[k]}
            onChange={(v) => change(k, Number(v))}
          />
        ))}
      </div>
      <Field
        label={tx("Sizes / volumes (comma separated)", "সাইজ / পরিমাপ (কমা দিয়ে আলাদা)")}
        value={draft.sizes.join(", ")}
        onChange={(v) =>
          change(
            "sizes",
            v
              .split(",")
              .map((x) => x.trim())
              .filter(Boolean),
          )
        }
      />
      <div className="grid gap-3">
        <h3 className="font-semibold">{tx("Colors / shades", "রং / শেড")}</h3>
        {draft.variants.map((v, i) => (
          <div
            key={v.id}
            className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_100px_auto]"
          >
            <Field
              label={`${tx("Shade name", "শেডের নাম")} ${i + 1}`}
              value={v.name}
              required
              onChange={(name) =>
                change(
                  "variants",
                  draft.variants.map((x) => (x.id === v.id ? { ...x, name } : x)),
                )
              }
            />
            <Field
              type="color"
              label={`${tx("Shade color", "শেডের রং")} ${i + 1}`}
              value={v.hex}
              onChange={(hex) =>
                change(
                  "variants",
                  draft.variants.map((x) => (x.id === v.id ? { ...x, hex } : x)),
                )
              }
            />
            <button
              type="button"
              className="text-sm text-destructive"
              onClick={() =>
                change(
                  "variants",
                  draft.variants.filter((x) => x.id !== v.id),
                )
              }
            >
              {tx("Remove shade", "শেড মুছুন")}
            </button>
          </div>
        ))}
        <button
          type="button"
          className="justify-self-start rounded-lg border px-4 py-2 text-sm"
          onClick={() =>
            change("variants", [
              ...draft.variants,
              { id: crypto.randomUUID(), name: "", hex: "#d6477a" },
            ])
          }
        >
          {tx("Add shade", "শেড যোগ করুন")}
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle
          label={tx("Featured product", "ফিচার্ড পণ্য")}
          value={draft.featured}
          onChange={(v) => change("featured", v)}
        />
        <Toggle
          label={tx("In stock", "স্টকে আছে")}
          value={draft.inStock}
          onChange={(v) => change("inStock", v)}
        />
      </div>
      <Actions cancel={cancel} />
    </form>
  );
}
export function CategoryEditor({ category, cancel }: { category: Category; cancel: () => void }) {
  const s = useAdminStore();
  const tx = useAdminText();
  const [draft, setDraft] = useState(category);
  return (
    <form
      className="admin-panel grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const parsed = categorySchema.safeParse(draft);
        if (!parsed.success) {
          toast.error(
            tx("Enter both names and a valid image URL.", "দুই ভাষায় নাম ও সঠিক ছবির লিংক দিন।"),
          );
          return;
        }
        s.update((d) => ({
          ...d,
          categories: d.categories.some((c) => c.id === draft.id)
            ? d.categories.map((c) => (c.id === draft.id ? parsed.data : c))
            : [...d.categories, parsed.data],
        }));
        cancel();
      }}
    >
      <h2 className="text-xl font-semibold">{tx("Category editor", "ক্যাটাগরি সম্পাদনা")}</h2>
      <Bilingual
        label={tx("Category name", "ক্যাটাগরির নাম")}
        value={draft.name}
        onChange={(name) => setDraft({ ...draft, name })}
      />
      <Media
        label={tx("Category image", "ক্যাটাগরির ছবি")}
        value={[draft.image]}
        onChange={(v) => setDraft({ ...draft, image: v[0] ?? "" })}
      />
      <Actions cancel={cancel} />
    </form>
  );
}
export function BannerEditor({
  banner,
  kind,
  cancel,
}: {
  banner: HeroSlide | PromoBanner;
  kind: "hero" | "promo";
  cancel: () => void;
}) {
  const s = useAdminStore();
  const tx = useAdminText();
  const [draft, setDraft] = useState(banner);
  const labels = {
    headline: tx("Headline", "শিরোনাম"),
    sub: tx("Subtitle", "উপশিরোনাম"),
    cta: tx("Button text", "বাটনের লেখা"),
  };
  return (
    <form
      className="admin-panel grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (kind === "hero") {
          const p = heroSchema.safeParse(draft);
          if (!p.success) {
            toast.error(
              tx(
                "Complete both languages and use a valid image URL.",
                "দুই ভাষার লেখা ও সঠিক ছবির লিংক দিন।",
              ),
            );
            return;
          }
          s.update((d) => ({
            ...d,
            heroSlides: d.heroSlides.some((h) => h.id === p.data.id)
              ? d.heroSlides.map((h) => (h.id === p.data.id ? p.data : h))
              : [...d.heroSlides, p.data],
          }));
        } else {
          const p = promoSchema.safeParse(draft);
          if (!p.success || !s.data.categories.some((c) => c.id === p.data.categoryId)) {
            toast.error(
              tx(
                "Complete both languages, image and category.",
                "দুই ভাষার লেখা, ছবি ও ক্যাটাগরি দিন।",
              ),
            );
            return;
          }
          s.update((d) => ({
            ...d,
            promos: d.promos.some((h) => h.id === p.data.id)
              ? d.promos.map((h) => (h.id === p.data.id ? p.data : h))
              : [...d.promos, p.data],
          }));
        }
        cancel();
      }}
    >
      <h2 className="text-xl font-semibold">{tx("Banner editor", "ব্যানার সম্পাদনা")}</h2>
      {(["headline", "sub", "cta"] as const).map((k) => (
        <Bilingual
          key={k}
          label={labels[k]}
          value={draft[k]}
          onChange={(v) => setDraft({ ...draft, [k]: v })}
        />
      ))}
      {"eyebrow" in draft && (
        <>
          <Bilingual
            label={tx("Eyebrow", "ছোট শিরোনাম")}
            value={draft.eyebrow}
            onChange={(eyebrow) => setDraft({ ...draft, eyebrow })}
          />
          <Bilingual
            label={tx("Secondary button", "দ্বিতীয় বাটন")}
            value={draft.cta2}
            onChange={(cta2) => setDraft({ ...draft, cta2 })}
          />
        </>
      )}
      {"categoryId" in draft && (
        <Choice
          label={tx("Category", "ক্যাটাগরি")}
          value={draft.categoryId}
          options={s.data.categories.map((c) => ({ id: c.id, name: s.lt(c.name) }))}
          onChange={(categoryId) => setDraft({ ...draft, categoryId })}
        />
      )}
      <Media
        label={tx("Banner image", "ব্যানারের ছবি")}
        value={[draft.image]}
        onChange={(v) => setDraft({ ...draft, image: v[0] ?? "" })}
      />
      <Actions cancel={cancel} />
    </form>
  );
}
