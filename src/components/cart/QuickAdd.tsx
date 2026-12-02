"use client";

import { useEffect, useState } from "react";
import { cart, type CartCard, useCart } from "@/lib/cart/store";
import { useHydrated } from "@/lib/useHydrated";
import type { Card } from "@/lib/catalog/types";
import { CartIcon } from "./CartButton";

/**
 * Tombol tambah cepat di kartu list. Tidak membuka drawer, cukup umpan balik
 * di tombol + badge keranjang di header. Klik saat sudah penuh = buka drawer.
 */
export function QuickAdd({
  card,
  variant = "label",
  className = "",
}: {
  card: CartCard & Pick<Card, "status">;
  variant?: "label" | "icon";
  className?: string;
}) {
  const { items } = useCart();
  const inCart = items.find((i) => i.id === card.id);
  const full = inCart ? inCart.qty >= inCart.maxQty : false;
  const [justAdded, setJustAdded] = useState(false);
  const hydrated = useHydrated();

  useEffect(() => {
    if (!justAdded) return;
    const t = setTimeout(() => setJustAdded(false), 1400);
    return () => clearTimeout(t);
  }, [justAdded]);

  const unavailable = card.status !== "available";
  const label = unavailable
    ? card.status === "booked"
      ? "Dibooking"
      : "Terjual"
    : justAdded
      ? "Ditambahkan"
      : full
        ? "Di keranjang"
        : inCart
          ? "Tambah lagi"
          : "Keranjang";

  const aria = unavailable
    ? `${card.name} tidak tersedia`
    : full
      ? `${card.name} sudah di keranjang, buka keranjang`
      : `Masukkan ${card.name} ke keranjang`;

  function onClick() {
    if (unavailable) return;
    if (full) {
      cart.openDrawer();
      return;
    }
    cart.add(card);
    setJustAdded(true);
  }

  const done = full || justAdded;
  const base =
    "relative z-10 flex cursor-pointer items-center justify-center gap-1.5 rounded-[2px] border-[1.5px] border-ink font-semibold transition-[transform,background-color,color,opacity] disabled:cursor-not-allowed disabled:border-ink/30 disabled:bg-transparent disabled:text-muted";
  const tone = done
    ? "bg-ink text-paper"
    : "bg-cream text-ink hover:-translate-y-0.5 hover:bg-ink hover:text-paper";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={unavailable}
      aria-label={aria}
      // sebelum keranjang terbaca: ruang tetap dipakai (tanpa geser layout), tombol belum tampil
      aria-hidden={hydrated ? undefined : true}
      tabIndex={hydrated ? undefined : -1}
      className={`${base} ${tone} ${variant === "icon" ? "h-11 w-11" : "min-h-[40px] px-3 text-[13px]"} duration-200 ${hydrated ? "opacity-100" : "pointer-events-none opacity-0"} ${className}`}
    >
      {done ? (
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M3 8.5l3 3 7-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      ) : unavailable ? null : variant === "icon" ? (
        <CartIcon size={18} />
      ) : (
        <span aria-hidden="true" className="text-base leading-none">
          +
        </span>
      )}
      {variant === "label" && <span>{label}</span>}
      <span role="status" className="sr-only">
        {justAdded ? `${card.name} ditambahkan ke keranjang` : ""}
      </span>
    </button>
  );
}
