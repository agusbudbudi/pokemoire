"use client";

import { cart, useCart } from "@/lib/cart/store";
import { useHydrated } from "@/lib/useHydrated";

export function CartIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M3 4h2.2l2.3 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.1"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="20" r="1.3" />
      <circle cx="17" cy="20" r="1.3" />
    </svg>
  );
}

export function CartButton() {
  const { count } = useCart();
  const hydrated = useHydrated();
  return (
    <button
      type="button"
      onClick={cart.openDrawer}
      aria-label={count ? `Keranjang, ${count} kartu` : "Keranjang, kosong"}
      className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-cream text-ink transition-shadow hover:shadow-[3px_3px_0_var(--color-ink)]"
    >
      <CartIcon />
      {count > 0 && (
        <span
          aria-hidden="true"
          className={`absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-rust px-1 font-mono text-[11px] font-medium text-ivory transition-opacity duration-200 ${hydrated ? "opacity-100" : "opacity-0"}`}
        >
          {count}
        </span>
      )}
    </button>
  );
}
