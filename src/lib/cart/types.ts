import type { LotStatus } from "@/lib/catalog/types";

/** Data terbaru satu lot dari server, untuk mencocokkan isi keranjang. */
export interface CartFresh {
  status: LotStatus;
  price: number;
  stock: number;
}

/** id -> data terbaru; null = lot sudah tidak ada. */
export type CartFreshMap = Record<string, CartFresh | null>;

/**
 * ok          = bisa di-checkout
 * booked/sold = status lot berubah sejak dimasukkan
 * missing     = lot dihapus/disembunyikan admin
 */
export type CartAvailability = "ok" | "booked" | "sold" | "missing";
