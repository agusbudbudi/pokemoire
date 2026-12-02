"use client";

import { useRouter } from "next/navigation";
import { type RefObject, useEffect, useRef, useState } from "react";
import { site, waLink } from "@/config/site";
import { cart, type CartCard, useCart } from "@/lib/cart/store";
import { useHydrated } from "@/lib/useHydrated";
import { lotCode } from "@/lib/catalog/labels";
import { rupiah } from "@/lib/format/currency";
import type { Card } from "@/lib/catalog/types";
import { CartIcon } from "./CartButton";

/**
 * Bar beli yang menempel di bawah layar (HP saja). Muncul selama tombol beli
 * utama tidak terlihat, dan disembunyikan saat footer terlihat supaya tidak menutupinya.
 */
function MobileBuyBar({
  targetRef,
  price,
  label,
  disabled,
  onAdd,
}: {
  targetRef: RefObject<HTMLDivElement | null>;
  price: number;
  label: string;
  disabled: boolean;
  onAdd: () => void;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const target = targetRef.current;
    if (!target) return;
    const footer = document.querySelector("footer");
    const visible = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) visible.set(e.target, e.isIntersecting);
      setShow(!visible.get(target) && !(footer && visible.get(footer)));
    });
    io.observe(target);
    if (footer) io.observe(footer);
    return () => io.disconnect();
  }, [targetRef]);

  return (
    <div
      aria-hidden={!show}
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t-[1.5px] border-ink bg-paper px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] transition-transform duration-300 md:hidden ${
        show
          ? "translate-y-0 shadow-[0_-8px_24px_rgba(22,24,43,.12)]"
          : "translate-y-full shadow-none"
      }`}
    >
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-mono text-[11px] tracking-[1px] text-muted">
          HARGA
        </span>
        <span className="truncate font-mono text-[17px] font-medium">
          {rupiah(price)}
        </span>
      </span>
      <button
        type="button"
        disabled={disabled}
        onClick={onAdd}
        className="flex min-h-[48px] flex-none cursor-pointer items-center gap-2 rounded-[2px] bg-ink px-4 text-[15px] font-semibold text-paper disabled:cursor-not-allowed disabled:opacity-50"
      >
        <CartIcon size={18} />
        {label}
      </button>
    </div>
  );
}

/** Panel beli di halaman detail lot. */
export function AddToCart({ card }: { card: CartCard & Pick<Card, "status"> }) {
  const router = useRouter();
  const { items } = useCart();
  const hydrated = useHydrated();
  const inCart = items.find((i) => i.id === card.id);
  const full = inCart ? inCart.qty >= inCart.maxQty : false;
  const panelRef = useRef<HTMLDivElement>(null);

  if (card.status !== "available") {
    return (
      <div className="border-[1.5px] border-dashed border-ink bg-cream p-5 text-[15px] leading-relaxed">
        {card.status === "booked"
          ? "Lot ini sedang ditahan untuk pembeli lain. Tanyakan admin untuk masuk daftar tunggu."
          : "Lot ini sudah terjual. Admin bisa bantu carikan kartu serupa."}{" "}
        <a
          href={waLink(
            `Halo Pokémoire, saya tertarik ${lotCode(card.lotNumber)} · ${card.name}`,
          )}
          target="_blank"
          rel="noopener"
        >
          Chat admin
        </a>
      </div>
    );
  }

  const addLabel = full
    ? "Sudah di keranjang"
    : inCart
      ? "Tambah lagi"
      : "Masukkan Keranjang";
  const add = () => {
    cart.add(card);
    cart.openDrawer();
  };

  return (
    <div
      ref={panelRef}
      aria-busy={!hydrated}
      className={`flex flex-col gap-3 transition-opacity duration-200 ${hydrated ? "opacity-100" : "pointer-events-none opacity-0"}`}
    >
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={full}
          onClick={add}
          className="flex min-h-[56px] flex-[1_1_220px] cursor-pointer items-center justify-center gap-2.5 rounded-[2px] bg-ink px-6 text-[17px] font-semibold text-paper transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
        >
          <CartIcon />
          {addLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!inCart) cart.add(card);
            router.push("/keranjang");
          }}
          className="flex min-h-[56px] flex-[1_1_180px] cursor-pointer items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-rust px-6 text-[17px] font-semibold text-ivory shadow-[4px_4px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5"
        >
          Booking Sekarang
        </button>
      </div>
      {inCart && (
        <button
          type="button"
          onClick={cart.openDrawer}
          className="cursor-pointer self-start font-mono text-xs tracking-[1px] underline underline-offset-4 hover:text-rust"
        >
          {inCart.qty > 1 ? `${inCart.qty} DI KERANJANG` : "SUDAH DI KERANJANG"}{" "}
          · LIHAT
        </button>
      )}
      <span className="font-hand text-[22px] text-rust">
        bisa booking beberapa lot sekaligus, kartu ditahan {site.holdDuration}{" "}
        setelah admin konfirmasi
      </span>
      {hydrated && (
        <MobileBuyBar
          targetRef={panelRef}
          price={card.price}
          label={full ? "Di keranjang" : "Keranjang"}
          disabled={full}
          onAdd={add}
        />
      )}
    </div>
  );
}
