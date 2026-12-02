import { conditionShort, lotCode } from "@/lib/catalog/labels";
import type { Card } from "@/lib/catalog/types";
import { rupiah } from "@/lib/format/currency";

export const SHIPPING_OPTIONS = ["Ekspedisi", "COD / ketemuan"] as const;
export type ShippingOption = (typeof SHIPPING_OPTIONS)[number];

export interface CheckoutForm {
  name: string;
  city: string;
  shipping: ShippingOption;
  /** wajib saat shipping = "Ekspedisi" */
  address?: string;
  note?: string;
}

export function needsAddress(shipping: ShippingOption): boolean {
  return shipping === "Ekspedisi";
}

/**
 * Data checkout. Phase 1 hanya dikirim sebagai teks WhatsApp.
 * Phase 2 bentuk yang sama bisa di-POST ke backend untuk menahan stok
 * sebelum membuka WhatsApp (lihat docs/API_CONTRACT.md, POST /orders).
 */
export interface CheckoutRequest extends CheckoutForm {
  items: { cardId: string; qty: number }[];
}

export type MessageItem = Pick<
  Card,
  "lotNumber" | "name" | "setName" | "releaseYear" | "condition" | "price"
> & {
  qty: number;
};

export function buildCheckoutMessage(
  items: MessageItem[],
  form: CheckoutForm,
): string {
  const count = items.reduce((n, i) => n + i.qty, 0);
  const total = items.reduce((n, i) => n + i.qty * i.price, 0);
  const lines = [
    items.length > 1
      ? `Halo Pokémoire, saya mau booking ${count} kartu:`
      : "Halo Pokémoire, saya mau booking:",
  ];

  items.forEach((it, idx) => {
    const prefix = items.length > 1 ? `${idx + 1}. ` : "";
    const qty = it.qty > 1 ? ` ×${it.qty}` : "";
    const price =
      it.qty > 1
        ? `${rupiah(it.price)} ×${it.qty} = ${rupiah(it.price * it.qty)}`
        : rupiah(it.price);
    lines.push(`${prefix}${lotCode(it.lotNumber)} · ${it.name}${qty}`);
    lines.push(
      `${items.length > 1 ? "   " : ""}${it.setName} ${it.releaseYear} · ${conditionShort(it.condition)} · ${price}`,
    );
  });

  if (items.length > 1) lines.push("", `Total: ${rupiah(total)}`);

  lines.push(
    "",
    `Nama: ${form.name.trim() || "..."}`,
    `Kota: ${form.city.trim() || "..."}`,
    `Pengiriman: ${form.shipping}`,
  );
  if (needsAddress(form.shipping))
    lines.push(`Alamat: ${form.address?.trim() || "..."}`);
  if (form.note?.trim()) lines.push(`Catatan: ${form.note.trim()}`);
  return lines.join("\n");
}
