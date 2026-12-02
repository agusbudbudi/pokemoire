"use client";

import { useSyncExternalStore } from "react";
import type { Card } from "@/lib/catalog/types";
import type { CartAvailability, CartFreshMap } from "./types";

/**
 * Keranjang phase 1: disimpan di localStorage browser, tanpa backend.
 * Item menyimpan snapshot data lot saat dimasukkan. Phase 2: validasi ulang
 * harga & status ke server sebelum checkout (lihat docs/API_CONTRACT.md).
 */
export interface CartItem {
  id: string;
  slug: string;
  lotNumber: number;
  name: string;
  setName: string;
  releaseYear: number;
  condition: Card["condition"];
  price: number;
  energyType: Card["energyType"];
  image?: string;
  /** batas qty = stok saat dimasukkan */
  maxQty: number;
  qty: number;
  /** hasil cek terakhir ke server; kosong = belum dicek (dianggap ok) */
  availability?: CartAvailability;
  /** harga lama kalau harga berubah sejak dimasukkan */
  prevPrice?: number;
}

export function isAvailable(item: CartItem): boolean {
  return !item.availability || item.availability === "ok";
}

export type CartCard = Pick<
  Card,
  | "id"
  | "slug"
  | "lotNumber"
  | "name"
  | "setName"
  | "releaseYear"
  | "condition"
  | "price"
  | "energyType"
  | "images"
  | "stock"
>;

const KEY = "pokemoire.cart.v1";
const EMPTY: CartItem[] = [];

let items: CartItem[] | null = null;
let drawerOpen = false;
const listeners = new Set<() => void>();

function load(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && typeof i.id === "string" && i.qty > 0)
      : [];
  } catch {
    return [];
  }
}

function emit() {
  for (const l of listeners) l();
}

function commit(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // private mode / storage penuh: keranjang tetap jalan selama tab terbuka
  }
  emit();
}

function current(): CartItem[] {
  if (items === null) items = load();
  return items;
}

function onStorage(e: StorageEvent) {
  if (e.key !== KEY) return;
  items = load();
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export const cart = {
  add(card: CartCard, qty = 1) {
    const list = current();
    const max = Math.max(1, card.stock);
    const existing = list.find((i) => i.id === card.id);
    if (existing) {
      commit(
        list.map((i) =>
          i.id === card.id
            ? { ...i, qty: Math.min(max, i.qty + qty), maxQty: max }
            : i,
        ),
      );
      return;
    }
    commit([
      ...list,
      {
        id: card.id,
        slug: card.slug,
        lotNumber: card.lotNumber,
        name: card.name,
        setName: card.setName,
        releaseYear: card.releaseYear,
        condition: card.condition,
        price: card.price,
        energyType: card.energyType,
        image: card.images.front,
        maxQty: max,
        qty: Math.min(max, qty),
        availability: "ok",
      },
    ]);
  },
  setQty(id: string, qty: number) {
    commit(
      current()
        .map((i) =>
          i.id === id ? { ...i, qty: Math.max(0, Math.min(i.maxQty, qty)) } : i,
        )
        .filter((i) => i.qty > 0),
    );
  },
  /** Cocokkan keranjang dengan data terbaru dari server. */
  reconcile(fresh: CartFreshMap) {
    const list = current();
    const next = list.map((it): CartItem => {
      if (!(it.id in fresh)) return it;
      const f = fresh[it.id];
      if (!f) return { ...it, availability: "missing" };
      if (f.status === "booked" || f.status === "sold")
        return { ...it, availability: f.status };
      if (f.status !== "available" || f.stock <= 0)
        return { ...it, availability: "sold" };
      const priceChanged = f.price !== it.price;
      return {
        ...it,
        availability: "ok",
        price: f.price,
        prevPrice: priceChanged ? it.price : it.prevPrice,
        maxQty: f.stock,
        qty: Math.min(it.qty, f.stock),
      };
    });
    if (JSON.stringify(next) !== JSON.stringify(list)) commit(next);
  },
  removeUnavailable() {
    commit(current().filter(isAvailable));
  },
  remove(id: string) {
    commit(current().filter((i) => i.id !== id));
  },
  clear() {
    commit([]);
  },
  openDrawer() {
    drawerOpen = true;
    emit();
  },
  closeDrawer() {
    drawerOpen = false;
    emit();
  },
};

export function useCart() {
  const list = useSyncExternalStore(subscribe, current, () => EMPTY);
  const available = list.filter(isAvailable);
  const unavailable = list.filter((i) => !isAvailable(i));
  // hitungan & total hanya untuk lot yang masih bisa di-checkout
  const count = available.reduce((n, i) => n + i.qty, 0);
  const total = available.reduce((n, i) => n + i.qty * i.price, 0);
  return {
    items: list,
    available,
    unavailable,
    count,
    total,
    has: (id: string) => list.some((i) => i.id === id),
  };
}

export function useCartDrawer() {
  return useSyncExternalStore(
    subscribe,
    () => drawerOpen,
    () => false,
  );
}
