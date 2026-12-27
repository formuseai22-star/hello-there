import { describe, expect, it } from "vitest";
import {
  categoryInUse,
  productSchema,
  safeMediaUrl,
  settingsSchema,
} from "@/store/admin-validation";
import { seedData } from "@/store/seed";
describe("Admin rules", () => {
  it("keeps the requested editable WhatsApp number", () => {
    expect(settingsSchema.parse(seedData.settings).whatsapp).toBe("8801731877814");
    expect(
      settingsSchema.safeParse({ ...seedData.settings, whatsapp: "8801712345678" }).success,
    ).toBe(true);
  });
  it("keeps video off by default and requires a URL to enable it", () => {
    expect(seedData.settings.heroVideoEnabled).toBe(false);
    expect(settingsSchema.safeParse({ ...seedData.settings, heroVideoEnabled: true }).success).toBe(
      false,
    );
    expect(
      settingsSchema.safeParse({
        ...seedData.settings,
        heroVideoEnabled: true,
        heroVideoUrl: "https://example.com/video.mp4",
      }).success,
    ).toBe(true);
  });
  it("requires both languages and nonnegative prices", () => {
    const p = seedData.products[0]!;
    expect(productSchema.safeParse(p).success).toBe(true);
    expect(productSchema.safeParse({ ...p, name: { bn: "", en: "Lipstick" } }).success).toBe(false);
    expect(productSchema.safeParse({ ...p, price: -1 }).success).toBe(false);
  });
  it("blocks unsafe media URLs", () => {
    expect(safeMediaUrl("javascript:alert(1)")).toBe(false);
    expect(safeMediaUrl("data:image/svg+xml,<svg/>")).toBe(false);
    expect(safeMediaUrl("https://example.com/photo.jpg")).toBe(true);
    expect(safeMediaUrl(seedData.products[0]!.images[0]!)).toBe(true);
    expect(safeMediaUrl("//example.com/photo.jpg")).toBe(false);
    expect(safeMediaUrl("/__l5e/assets-v1/../../unsafe.svg")).toBe(false);
  });
  it("prevents deletion of categories used by products or promos", () => {
    expect(categoryInUse(seedData, "makeup")).toBe(true);
    expect(categoryInUse({ ...seedData, products: [] }, seedData.promos[0]!.categoryId)).toBe(true);
    expect(categoryInUse(seedData, "unused")).toBe(false);
  });
});
