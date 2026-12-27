import { describe, expect, it } from "vitest";
import { loadEnv } from "vite";

// Uses only the project's publishable connection, never privileged credentials.
const env = loadEnv("development", process.cwd(), "VITE_");
const url = env["VITE_SUPABASE_URL"];
const key = env["VITE_SUPABASE_PUBLISHABLE_KEY"];
const headers = { apikey: key ?? "", "Content-Type": "application/json" };
const cloud = describe.skipIf(!url || !key);
cloud("Cloud shop access boundaries", () => {
  it("allows visitors to read the demo catalog", async () => {
    const response = await fetch(`${url}/rest/v1/products?select=id&limit=1`, { headers });
    expect(response.status).toBe(200);
    const rows: unknown = await response.json();
    expect(Array.isArray(rows)).toBe(true);
    expect((rows as unknown[]).length).toBeGreaterThan(0);
  });
  it("does not expose private orders to visitors", async () => {
    const response = await fetch(`${url}/rest/v1/orders?select=id&limit=1`, { headers });
    expect([401, 403]).toContain(response.status);
    expect((await response.json()).code).toBe("42501");
  });
  it("rejects visitor edits even with a valid catalog record", async () => {
    const read = await fetch(`${url}/rest/v1/products?select=id,name&limit=1`, { headers });
    expect(read.status).toBe(200);
    const rows = (await read.json()) as { id: string; name: unknown }[];
    const product = rows[0];
    expect(product).toBeDefined();
    if (!product) throw new Error("Catalog seed missing");
    // An identical-value update is harmless even if a future policy regresses.
    const response = await fetch(
      `${url}/rest/v1/products?id=eq.${encodeURIComponent(product.id)}`,
      {
        method: "PATCH",
        headers,
        body: JSON.stringify({ name: product.name }),
      },
    );
    expect([401, 403]).toContain(response.status);
    expect((await response.json()).code).toBe("42501");
  });
});
