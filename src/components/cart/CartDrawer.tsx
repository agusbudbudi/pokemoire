"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { cart, useCart, useCartDrawer } from "@/lib/cart/store";
import { useCartValidation } from "@/lib/cart/useCartValidation";
import { rupiah } from "@/lib/format/currency";
import { CartLine } from "./CartLine";
import { Illustration } from "@/components/ui/Illustration";

/** Panel keranjang dari kanan. Pakai <dialog> native: fokus terkunci, Esc menutup. */
export function CartDrawer() {
  const open = useCartDrawer();
  const { items, unavailable, count, total } = useCart();
  useCartValidation(open);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="cart-title"
      onClose={cart.closeDrawer}
      onClick={(e) => e.target === e.currentTarget && cart.closeDrawer()}
      className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[440px] border-l-[1.5px] border-ink bg-paper p-0 text-ink backdrop:bg-ink/50 open:animate-[drawer-in_.28s_var(--ease-snap)]"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b-[1.5px] border-ink px-6 py-5">
          <h2
            id="cart-title"
            className="font-serif text-[30px] leading-none font-normal"
          >
            Keranjang <i className="text-ochre">lot</i>
          </h2>
          <button
            type="button"
            onClick={cart.closeDrawer}
            aria-label="Tutup keranjang"
            className="flex h-11 w-11 cursor-pointer items-center justify-center text-2xl hover:text-rust"
          >
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <Illustration name="cards" width={240} />
            <span className="font-serif text-2xl">Keranjang masih kosong.</span>
            <span className="font-hand text-[22px] text-ochre">
              pilih lot dulu di katalog
            </span>
            <Link
              href="/katalog"
              onClick={cart.closeDrawer}
              className="mt-2 rounded-[2px] bg-ink px-6 py-3.5 font-semibold text-paper no-underline hover:text-gold"
            >
              Buka Katalog
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-6">
              {items.map((it) => (
                <CartLine key={it.id} item={it} onNavigate={cart.closeDrawer} />
              ))}
            </ul>
            <div className="flex flex-col gap-4 border-t-[1.5px] border-ink bg-cream px-6 py-5">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xs tracking-[1.5px]">
                  TOTAL · {count} KARTU
                </span>
                <span className="font-mono text-2xl font-medium">
                  {rupiah(total)}
                </span>
              </div>
              <span className="text-[13px] text-muted">
                {unavailable.length
                  ? `${unavailable.length} lot sudah tidak tersedia dan tidak dihitung. `
                  : ""}
                Belum termasuk ongkir. Admin konfirmasi stok di WhatsApp.
              </span>
              <Link
                href="/keranjang"
                onClick={cart.closeDrawer}
                className="flex min-h-[52px] items-center justify-center rounded-[2px] bg-ink text-base font-semibold text-paper no-underline shadow-[4px_4px_0_var(--color-rust)] hover:text-gold"
              >
                Lanjut isi data pembeli →
              </Link>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
