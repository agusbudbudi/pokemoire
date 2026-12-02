"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart/store";
import { useHydrated } from "@/lib/useHydrated";
import { rupiah } from "@/lib/format/currency";
import { CartIcon } from "./CartButton";

/**
 * CTA bawah global: muncul selama ada lot tersedia di keranjang, berisi
 * ringkasan + tombol lanjut ke slip data pembeli.
 * Tidak tampil di /keranjang (sudah di slip) dan detail lot (punya bar beli sendiri).
 * Turun saat footer terlihat supaya isi footer tidak tertutup.
 */
export function CartStickyBar() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const { available, count, total } = useCart();
  const [footerVisible, setFooterVisible] = useState(false);

  const hiddenHere =
    pathname === "/keranjang" || pathname?.startsWith("/katalog/");

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver(([e]) =>
      setFooterVisible(e.isIntersecting),
    );
    io.observe(footer);
    return () => io.disconnect();
  }, [pathname]);

  if (hiddenHere) return null;
  const show = hydrated && available.length > 0 && !footerVisible;

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-30 border-t-[1.5px] border-ink bg-paper pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-300 ${
        show
          ? "translate-y-0 shadow-[0_-8px_24px_rgba(22,24,43,.12)]"
          : "translate-y-full shadow-none"
      }`}
    >
      <div className="mx-auto flex max-w-[1280px] items-center gap-3 px-4 pt-3 sm:px-8">
        <span
          aria-hidden="true"
          className="hidden h-11 w-11 flex-none items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-cream sm:flex"
        >
          <CartIcon />
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-mono text-[11px] tracking-[1px] text-muted">
            {available.length} LOT · {count} KARTU
          </span>
          <span className="truncate font-mono text-[17px] font-medium">
            {rupiah(total)}
          </span>
        </span>
        <Link
          href="/keranjang#slip"
          className="flex min-h-[48px] flex-none items-center rounded-[2px] bg-rust px-4 text-[15px] font-semibold text-ivory no-underline hover:text-ivory sm:px-6"
        >
          Isi data pembeli →
        </Link>
      </div>
    </div>
  );
}
