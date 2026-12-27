import { z } from "zod";
import type { StoreData } from "./types";

export const hexColor = z.string().regex(/^#[0-9a-f]{6}$/i);
export function safeMediaUrl(value: string): boolean {
  if (!value) return true;
  // Project-owned media uses an origin-relative CDN path, not an external URL.
  if (/^\/__l5e\/assets-v1\/[0-9a-f-]{36}\/[a-z0-9._-]+$/i.test(value)) return true;
  if (/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(value)) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}
const media = z.string().refine(safeMediaUrl);
const link = z.string().refine((v) => !v || (v.startsWith("https://") && safeMediaUrl(v)));
const bilingual = z.object({ bn: z.string().trim().min(1), en: z.string().trim().min(1) });
export const settingsSchema = z
  .object({
    brandName: bilingual,
    tagline: bilingual,
    announcement: bilingual,
    logoUrl: media,
    primaryColor: hexColor,
    accentColor: hexColor,
    defaultLang: z.enum(["bn", "en"]),
    deliveryDhaka: z.number().finite().nonnegative(),
    deliveryOutside: z.number().finite().nonnegative(),
    whatsapp: z.string().regex(/^[1-9]\d{7,14}$/),
    facebook: link,
    instagram: link,
    youtube: link,
    heroVideoEnabled: z.boolean(),
    heroVideoUrl: link,
  })
  .refine((s) => !s.heroVideoEnabled || !!s.heroVideoUrl, { path: ["heroVideoUrl"] });
export const productSchema = z.object({
  id: z.string().min(1),
  name: bilingual,
  description: bilingual,
  categoryId: z.string().min(1),
  images: z
    .array(media)
    .min(1)
    .refine((a) => a.every(Boolean)),
  price: z.number().finite().nonnegative(),
  comparePrice: z.number().finite().nonnegative(),
  rating: z.number().min(0).max(5),
  reviews: z.number().int().nonnegative(),
  variants: z.array(
    z.object({ id: z.string().min(1), name: z.string().trim().min(1), hex: hexColor }),
  ),
  sizes: z.array(z.string().min(1)),
  featured: z.boolean(),
  inStock: z.boolean(),
});
export const categorySchema = z.object({ id: z.string().min(1), name: bilingual, image: media });
export const heroSchema = z.object({
  id: z.string().min(1),
  eyebrow: bilingual,
  headline: bilingual,
  sub: bilingual,
  cta: bilingual,
  cta2: bilingual,
  image: media,
});
export const promoSchema = z.object({
  id: z.string().min(1),
  headline: bilingual,
  sub: bilingual,
  cta: bilingual,
  image: media,
  categoryId: z.string().min(1),
});
export function categoryInUse(data: StoreData, id: string): boolean {
  return (
    data.products.some((p) => p.categoryId === id) || data.promos.some((p) => p.categoryId === id)
  );
}
