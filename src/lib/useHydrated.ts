"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * false selama HTML server / hidrasi, true setelah di browser.
 * Dipakai untuk UI yang bergantung pada localStorage (keranjang) supaya
 * tidak menampilkan state "kosong" yang salah sebelum data terbaca.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
