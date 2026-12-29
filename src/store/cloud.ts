import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";
import type {
  Category,
  HeroSlide,
  LText,
  Order,
  OrderLine,
  Product,
  PromoBanner,
  Settings,
  StoreData,
} from "./types";

export type CatalogTable =
  "store_settings" | "categories" | "products" | "hero_slides" | "promo_banners";

export interface CatalogChange {
  table: CatalogTable;
  id: string;
  before: unknown;
  after: unknown;
}

type SettingsRow = Database["public"]["Tables"]["store_settings"]["Row"];
type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
type ProductRow = Database["public"]["Tables"]["products"]["Row"];
type HeroRow = Database["public"]["Tables"]["hero_slides"]["Row"];
type PromoRow = Database["public"]["Tables"]["promo_banners"]["Row"];
type OrderRow = Database["public"]["Tables"]["orders"]["Row"];

const textSchema = z.object({ bn: z.string(), en: z.string() });
const variantSchema = z.object({ id: z.string(), name: z.string(), hex: z.string() });
const orderLineSchema = z.object({
  productId: z.string(),
  name: z.string(),
  variant: z.string(),
  size: z.string(),
  qty: z.number(),
  unitPrice: z.number(),
});
const customerSchema = z.object({
  name: z.string(),
  phone: z.string(),
  address: z.string(),
  note: z.string(),
});

function text(value: unknown): LText {
  return textSchema.parse(value);
}

export interface CloudRows {
  settings: SettingsRow;
  categories: CategoryRow[];
  products: ProductRow[];
  heroSlides: HeroRow[];
  promos: PromoRow[];
  orders: OrderRow[];
}

export function storeFromRows(rows: CloudRows): StoreData {
  return {
    settings: settingsFromRow(rows.settings),
    categories: rows.categories.map(categoryFromRow),
    products: rows.products.map(productFromRow),
    heroSlides: rows.heroSlides.map(heroFromRow),
    promos: rows.promos.map(promoFromRow),
    orders: rows.orders.map(orderFromRow),
  };
}

function settingsFromRow(row: SettingsRow): Settings {
  return {
    brandName: text(row.brand_name),
    tagline: text(row.tagline),
    logoUrl: row.logo_url,
    announcement: text(row.announcement),
    primaryColor: row.primary_color,
    accentColor: row.accent_color,
    defaultLang: row.default_lang === "en" ? "en" : "bn",
    deliveryDhaka: Number(row.delivery_dhaka),
    deliveryOutside: Number(row.delivery_outside),
    whatsapp: row.whatsapp,
    facebook: row.facebook,
    instagram: row.instagram,
    youtube: row.youtube,
    heroVideoEnabled: row.hero_video_enabled,
    heroVideoUrl: row.hero_video_url,
  };
}

function categoryFromRow(row: CategoryRow): Category {
  return { id: row.id, name: text(row.name), image: row.image };
}

function productFromRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: text(row.name),
    description: text(row.description),
    categoryId: row.category_id,
    images: row.images,
    price: Number(row.price),
    comparePrice: Number(row.compare_price),
    rating: Number(row.rating),
    reviews: row.reviews,
    variants: z.array(variantSchema).parse(row.variants),
    sizes: row.sizes,
    featured: row.featured,
    inStock: row.in_stock,
  };
}

function heroFromRow(row: HeroRow): HeroSlide {
  return {
    id: row.id,
    eyebrow: text(row.eyebrow),
    headline: text(row.headline),
    sub: text(row.sub),
    cta: text(row.cta),
    cta2: text(row.cta2),
    image: row.image,
  };
}

function promoFromRow(row: PromoRow): PromoBanner {
  return {
    id: row.id,
    headline: text(row.headline),
    sub: text(row.sub),
    cta: text(row.cta),
    image: row.image,
    categoryId: row.category_id,
  };
}

function orderFromRow(row: OrderRow): Order {
  const lines = z.array(orderLineSchema).parse(row.lines) satisfies OrderLine[];
  return {
    id: row.id,
    createdAt: row.created_at,
    lang: row.lang === "en" ? "en" : "bn",
    lines,
    zone: row.zone === "outside" ? "outside" : "dhaka",
    deliveryFee: Number(row.delivery_fee),
    subtotal: Number(row.subtotal),
    total: Number(row.total),
    customer: customerSchema.parse(row.customer),
    message: row.message,
    whatsappUrl: row.whatsapp_url,
  };
}

function settingsToRow(settings: Settings): SettingsRow {
  return {
    id: true,
    brand_name: settings.brandName,
    tagline: settings.tagline,
    logo_url: settings.logoUrl,
    announcement: settings.announcement,
    primary_color: settings.primaryColor,
    accent_color: settings.accentColor,
    default_lang: settings.defaultLang,
    delivery_dhaka: settings.deliveryDhaka,
    delivery_outside: settings.deliveryOutside,
    whatsapp: settings.whatsapp,
    facebook: settings.facebook,
    instagram: settings.instagram,
    youtube: settings.youtube,
    hero_video_enabled: settings.heroVideoEnabled,
    hero_video_url: settings.heroVideoUrl,
  };
}

function categoryToRow(category: Category): CategoryRow {
  return { id: category.id, name: category.name, image: category.image };
}

function productToRow(product: Product): ProductRow {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    category_id: product.categoryId,
    images: product.images,
    price: product.price,
    compare_price: product.comparePrice,
    rating: product.rating,
    reviews: product.reviews,
    variants: product.variants.map((variant) => ({ ...variant })),
    sizes: product.sizes,
    featured: product.featured,
    in_stock: product.inStock,
  };
}

function heroToRow(hero: HeroSlide): HeroRow {
  return {
    id: hero.id,
    eyebrow: hero.eyebrow,
    headline: hero.headline,
    sub: hero.sub,
    cta: hero.cta,
    cta2: hero.cta2,
    image: hero.image,
  };
}

function promoToRow(promo: PromoBanner): PromoRow {
  return {
    id: promo.id,
    headline: promo.headline,
    sub: promo.sub,
    cta: promo.cta,
    image: promo.image,
    category_id: promo.categoryId,
  };
}

const catalogTables: CatalogTable[] = [
  "store_settings",
  "categories",
  "products",
  "hero_slides",
  "promo_banners",
];

function catalogRows(data: StoreData): Record<CatalogTable, Record<string, unknown>> {
  const rows = {
    store_settings: [settingsToRow(data.settings)],
    categories: data.categories.map(categoryToRow),
    products: data.products.map(productToRow),
    hero_slides: data.heroSlides.map(heroToRow),
    promo_banners: data.promos.map(promoToRow),
  };
  return {
    store_settings: Object.fromEntries(rows.store_settings.map((row) => [String(row.id), row])),
    categories: Object.fromEntries(rows.categories.map((row) => [row.id, row])),
    products: Object.fromEntries(rows.products.map((row) => [row.id, row])),
    hero_slides: Object.fromEntries(rows.hero_slides.map((row) => [row.id, row])),
    promo_banners: Object.fromEntries(rows.promo_banners.map((row) => [row.id, row])),
  };
}

/** Creates optimistic-concurrency changes for the protected SQL function. */
export function diffStoreData(before: StoreData, after: StoreData): CatalogChange[] {
  const oldRows = catalogRows(before);
  const newRows = catalogRows(after);
  const changes: CatalogChange[] = [];
  for (const table of catalogTables) {
    const ids = new Set([...Object.keys(oldRows[table]), ...Object.keys(newRows[table])]);
    for (const id of ids) {
      const oldRow = oldRows[table][id] ?? null;
      const newRow = newRows[table][id] ?? null;
      if (JSON.stringify(oldRow) === JSON.stringify(newRow)) continue;
      changes.push({ table, id, before: oldRow, after: newRow });
    }
  }
  return changes;
}
