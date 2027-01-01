import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { storeFromRows } from "@/store/cloud";
import { accountChangeSchema } from "@/store/admin-account";
import { usernameEmail } from "@/store/username";

const changeSchema = z.object({
  table: z.enum(["store_settings", "categories", "products", "hero_slides", "promo_banners"]),
  id: z.string().min(1).max(200),
  before: z.unknown(),
  after: z.unknown(),
});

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
      context.supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);
    const error =
      settings.error ||
      categories.error ||
      products.error ||
      heroSlides.error ||
      promos.error ||
      orders.error;
    if (error) throw error;
    const { data: profile, error: profileError } = await context.supabase
      .from("profiles")
      .select("username")
      .eq("id", context.userId)
      .single();
    if (profileError) throw new Error("Account could not be loaded");
    return {
      ...storeFromRows({
        settings: settings.data!,
        categories: categories.data!,
        products: products.data!,
        heroSlides: heroSlides.data!,
        promos: promos.data!,
        orders: orders.data!,
      }),
      adminUsername: profile.username,
    };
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

export const getPublicStore = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Shop connection unavailable");
  const client = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  const [settings, categories, products, heroSlides, promos] = await Promise.all([
    client.from("store_settings").select("*").eq("id", true).single(),
    client.from("categories").select("*").order("id").limit(100),
    client.from("products").select("*").order("id").limit(100),
    client.from("hero_slides").select("*").order("id").limit(100),
    client.from("promo_banners").select("*").order("id").limit(100),
  ]);
  const error =
    settings.error || categories.error || products.error || heroSlides.error || promos.error;
  if (error) throw new Error("Shop could not be loaded");
  return storeFromRows({
    settings: settings.data!,
    categories: categories.data!,
    products: products.data!,
    heroSlides: heroSlides.data!,
    promos: promos.data!,
    orders: [],
  });
});

export const changeAdminAccount = createServerFn({ method: "POST" })
  .inputValidator((input) => accountChangeSchema.parse(input))
  .middleware([requireSupabaseAuth])
  .handler(async ({ context, data }) => {
    const denied = () => new Error("Login could not be updated");
    const { data: admin, error: roleError } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (roleError || !admin) throw denied();
    const { data: identity, error: identityError } = await context.supabase.auth.getUser();
    if (identityError || !identity.user?.email) throw denied();
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw denied();
    const verifier = createClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`)
            headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const { data: verified, error: verifyError } = await verifier.auth.signInWithPassword({
      email: identity.user.email,
      password: data.currentPassword,
    });
    if (verifyError || verified.user?.id !== context.userId) throw denied();
    // This isolated verification session must not replace or outlive the caller's session.
    await verifier.auth.signOut({ scope: "local" });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: profile, error: profileError } = await context.supabase
      .from("profiles")
      .select("username")
      .eq("id", context.userId)
      .single();
    if (profileError) throw denied();
    // Reserve the unique username first. Roll it back if the auth provider refuses the change.
    const { error: reserveError } = await supabaseAdmin
      .from("profiles")
      .update({ username: data.username })
      .eq("id", context.userId)
      .eq("username", profile.username)
      .select("id")
      .single();
    if (reserveError) throw denied();
    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(context.userId, {
      email: usernameEmail(data.username),
      email_confirm: true,
      password: data.newPassword,
      user_metadata: { ...identity.user.user_metadata, username: data.username },
    });
    if (updateError) {
      await supabaseAdmin
        .from("profiles")
        .update({ username: profile.username })
        .eq("id", context.userId)
        .eq("username", data.username);
      throw denied();
    }
    // Revoke refresh sessions by the verified request token; never return credentials.
    const { getRequest } = await import("@tanstack/react-start/server");
    const bearer = getRequest().headers.get("authorization")?.slice(7);
    if (bearer) await supabaseAdmin.auth.admin.signOut(bearer, "global");
    return { ok: true };
  });
