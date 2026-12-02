"use client";

import { useEffect, useState } from "react";
import { cart, useCart } from "./store";
import type { CartFreshMap } from "./types";

/**
 * Cek ulang keranjang ke server saat dipakai (halaman keranjang, drawer terbuka)
 * dan setiap tab kembali difokuskan. Mengembalikan `checking` selama cek pertama
 * untuk kombinasi lot saat ini belum selesai.
 */
export function useCartValidation(enabled = true) {
  const { items } = useCart();
  const key = items
    .map((i) => i.id)
    .sort()
    .join(",");
  const [checkedKey, setCheckedKey] = useState<string | null>(null);
  const [focusTick, setFocusTick] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const onFocus = () => setFocusTick((t) => t + 1);
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !key) return;
    const ctrl = new AbortController();
    fetch("/api/cart/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: key.split(",") }),
      signal: ctrl.signal,
    })
      .then((r) =>
        r.ok ? (r.json() as Promise<{ items: CartFreshMap }>) : null,
      )
      .then((data) => {
        if (data) cart.reconcile(data.items);
        setCheckedKey(key);
      })
      .catch(() => {
        // offline / dibatalkan: biarkan snapshot lama, jangan blokir checkout
        if (!ctrl.signal.aborted) setCheckedKey(key);
      });
    return () => ctrl.abort();
  }, [enabled, key, focusTick]);

  return { checking: enabled && Boolean(key) && checkedKey !== key };
}
