import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { storeFromRows, type CatalogChange } from "@/store/cloud";

const changeSchema = z.object({
  table: z.enum(["store_settings", "categories", "products", "hero_slides", "promo_banners"]),
  id: z.string().min(1).max(200),
  before: z.unknown(),
  after: z.unknown(),
});

async function requireAdmin(
  supabase: Parameters<typeof requireSupabaseAuth>[0] extends never ? never : any,
  userId: string,
): Promise<void> {
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error) throw error;
  if (!data) throw new Error("Admin permission required");
}

export const getAdminStore = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw roleError;
    if (!isAdmin) return null;

    const [settings, categories, products, heroSlides, promos, orders] = await Promise.all([
      context.supabase.from("store_settings").select("*").eq("id", true).single(),
      context.supabase.from("categories").select("*").order("id"),
      context.supabase.from("products").select("*").order("id"),
      context.supabase.from("hero_slides").select("*").order("id"),
      context.supabase.from("promo_banners").select("*").order("id"),
      context.supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(50),
    ]);
    const error =
      settings.error ||
      categories.error ||
      products.error ||
      heroSlides.error ||
      promos.error ||
      orders.error;
    if (error) throw error;
    return storeFromRows({
      settings: settings.data,
      categories: categories.data,
      products: products.data,
      heroSlides: heroSlides.data,
      promos: promos.data,
      orders: orders.data,
    });
  });

export const saveAdminStore = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ changes: z.array(changeSchema).max(500) }).parse(input))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError) throw roleError;
    if (!isAdmin) throw new Error("Admin permission required");
    const { error } = await context.supabase.rpc("apply_catalog_changes", {
      _changes: data.changes as unknown as Json,
    });
    if (error) throw new Error("The shop could not be saved. Reload and try again.");
    return { ok: true };
  });
