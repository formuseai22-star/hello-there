import { translate } from "./i18n";
import type { Customer, Lang, OrderLine, Product, Settings, Zone } from "./types";

export function formatBDT(amount: number): string {
  return "৳" + Math.round(amount).toLocaleString("en-US");
}

export function discountPercent(price: number, comparePrice: number): number {
  if (comparePrice <= 0 || comparePrice <= price) return 0;
  return Math.round((1 - price / comparePrice) * 100);
}

export function deliveryFee(
  settings: Pick<Settings, "deliveryDhaka" | "deliveryOutside">,
  zone: Zone,
): number {
  return zone === "dhaka" ? settings.deliveryDhaka : settings.deliveryOutside;
}

export function linesSubtotal(lines: OrderLine[]): number {
  return lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);
}

export function orderTotals(
  lines: OrderLine[],
  settings: Pick<Settings, "deliveryDhaka" | "deliveryOutside">,
  zone: Zone,
): { subtotal: number; fee: number; total: number } {
  const subtotal = linesSubtotal(lines);
  const fee = deliveryFee(settings, zone);
  return { subtotal, fee, total: subtotal + fee };
}

/** A shade must be picked before ordering whenever the product has shades. */
export function canOrder(product: Pick<Product, "variants" | "inStock">, variantId: string): boolean {
  if (!product.inStock) return false;
  if (product.variants.length === 0) return true;
  return product.variants.some((v) => v.id === variantId);
}

/** Digits only, with the Bangladesh country code added to local 01XXXXXXXXX numbers. */
export function normalizeWhatsapp(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("01")) digits = "88" + digits;
  return digits;
}

export function isValidPhone(raw: string): boolean {
  return /^(88)?01[3-9]\d{8}$/.test(raw.replace(/[\s\-+()]/g, ""));
}

export function makeOrderId(now: Date, random: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const date = `${String(now.getFullYear()).slice(2)}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const suffix = String(Math.floor(random * 9000) + 1000);
  return `BM-${date}-${suffix}`;
}

export interface OrderMessageInput {
  brand: string;
  orderId: string;
  lang: Lang;
  lines: OrderLine[];
  zone: Zone;
  fee: number;
  customer: Customer;
}

export function buildOrderMessage(input: OrderMessageInput): string {
  const { brand, orderId, lang, lines, zone, fee, customer } = input;
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);
  const subtotal = linesSubtotal(lines);
  const out: string[] = [];
  out.push(`*${brand}* — ${t("newOrder")}`);
  out.push(`${t("orderId")}: ${orderId}`);
  out.push(`${t("language")}: ${t("langName")}`);
  out.push("");
  out.push(`*${t("items")}*`);
  lines.forEach((line, i) => {
    out.push(`${i + 1}. ${line.name}`);
    if (line.variant) out.push(`   ${t("color")}: ${line.variant}`);
    if (line.size) out.push(`   ${t("size")}: ${line.size}`);
    out.push(
      `   ${t("quantity")}: ${line.qty} × ${formatBDT(line.unitPrice)} = ${formatBDT(line.unitPrice * line.qty)}`,
    );
  });
  out.push("");
  out.push(`${t("subtotal")}: ${formatBDT(subtotal)}`);
  out.push(
    `${t("delivery")} (${t(zone === "dhaka" ? "insideDhaka" : "outsideDhaka")}): ${formatBDT(fee)}`,
  );
  out.push(`*${t("total")}: ${formatBDT(subtotal + fee)}*`);
  out.push("");
  out.push(`*${t("customerInfo")}*`);
  out.push(`${t("customerName")}: ${customer.name}`);
  out.push(`${t("customerPhone")}: ${customer.phone}`);
  out.push(`${t("customerAddress")}: ${customer.address}`);
  if (customer.note.trim()) out.push(`${t("customerNote")}: ${customer.note.trim()}`);
  return out.join("\n");
}

export function buildWhatsAppUrl(number: string, message: string): string {
  return `https://wa.me/${normalizeWhatsapp(number)}?text=${encodeURIComponent(message)}`;
}
