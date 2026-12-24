import { describe, expect, it } from "vitest";

import {
  buildOrderMessage,
  buildWhatsAppUrl,
  canOrder,
  orderTotals,
} from "@/store/order";
import type { OrderLine } from "@/store/types";

const lines: OrderLine[] = [
  { productId: "p1", name: "Velvet Matte Lipstick", variant: "Ruby Red", size: "", qty: 2, unitPrice: 1299 },
];
const fees = { deliveryDhaka: 70, deliveryOutside: 130 };
const customer = {
  name: "Ayesha Rahman",
  phone: "01712345678",
  address: "House 12, Road 5, Dhanmondi, Dhaka",
  note: "Call before delivery",
};

describe("WhatsApp ordering", () => {
  it("adds the delivery fee of the chosen zone to the total", () => {
    expect(orderTotals(lines, fees, "dhaka")).toEqual({ subtotal: 2598, fee: 70, total: 2668 });
    expect(orderTotals(lines, fees, "outside")).toEqual({ subtotal: 2598, fee: 130, total: 2728 });
  });

  it("requires a shade before ordering when the product has shades", () => {
    const withShades = { inStock: true, variants: [{ id: "v1", name: "Ruby Red", hex: "#b0122b" }] };
    expect(canOrder(withShades, "")).toBe(false);
    expect(canOrder(withShades, "v1")).toBe(true);
    expect(canOrder(withShades, "missing-shade")).toBe(false);
    expect(canOrder({ ...withShades, inStock: false }, "v1")).toBe(false);
    expect(canOrder({ inStock: true, variants: [] }, "")).toBe(true);
  });

  it("puts every order detail in the message", () => {
    const message = buildOrderMessage({
      brand: "Bankok Mart",
      orderId: "BM-261222-4821",
      lang: "en",
      lines,
      zone: "outside",
      fee: 130,
      customer,
    });
    for (const part of [
      "Bankok Mart",
      "BM-261222-4821",
      "English",
      "Velvet Matte Lipstick",
      "Ruby Red",
      "2 × ৳1,299",
      "Outside Dhaka",
      "৳130",
      "৳2,728",
      "Ayesha Rahman",
      "01712345678",
      "House 12, Road 5, Dhanmondi, Dhaka",
      "Call before delivery",
    ]) {
      expect(message).toContain(part);
    }
  });

  it("builds a URL-encoded wa.me link to the shop's number with country code", () => {
    const message = "Order *1*\nTotal: ৳2,668 & more";
    const url = buildWhatsAppUrl("01731877814", message);
    expect(url.startsWith("https://wa.me/8801731877814?text=")).toBe(true);
    const text = url.split("?text=")[1] ?? "";
    expect(text).not.toMatch(/[\s&]/);
    expect(decodeURIComponent(text)).toBe(message);
  });
});
