"use client";

import Link from "next/link";
import { CardArt } from "@/components/lot/CardArt";
import { cart, type CartItem, isAvailable } from "@/lib/cart/store";
import type { CartAvailability } from "@/lib/cart/types";
import { conditionShort, lotCode } from "@/lib/catalog/labels";
import { rupiah } from "@/lib/format/currency";

const stepBtn =
  "flex h-9 w-9 cursor-pointer items-center justify-center text-base text-ink hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink";

const UNAVAILABLE_LABEL: Record<Exclude<CartAvailability, "ok">, string> = {
  booked: "SUDAH DIBOOKING ORANG LAIN",
  sold: "SUDAH TERJUAL",
  missing: "TIDAK TERSEDIA LAGI",
};

/** Satu baris lot di keranjang (drawer & halaman keranjang). */
export function CartLine({
  item,
  onNavigate,
}: {
  item: CartItem;
  onNavigate?: () => void;
}) {
  const ok = isAvailable(item);
  const priceUp = item.prevPrice != null && item.prevPrice !== item.price;
  return (
    <li
      className={`flex gap-4 border-b border-ink/30 py-4 ${ok ? "" : "opacity-60"}`}
    >
      <Link
        href={`/katalog/${item.slug}`}
        onClick={onNavigate}
        aria-hidden="true"
        tabIndex={-1}
        className="block h-[84px] w-[60px] flex-none overflow-hidden border-[1.5px] border-ink bg-cream p-[3px]"
      >
        <CardArt
          card={{
            name: item.name,
            energyType: item.energyType,
            images: { front: item.image },
          }}
          sizes="60px"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex justify-between gap-2 font-mono text-[11px]">
          <span className="text-rust">{lotCode(item.lotNumber)}</span>
          <span>{conditionShort(item.condition)}</span>
        </div>
        <Link
          href={`/katalog/${item.slug}`}
          onClick={onNavigate}
          className="font-serif text-lg leading-tight no-underline"
        >
          {item.name}
        </Link>
        <span className="text-[13px] text-muted">
          {item.setName} · {item.releaseYear}
        </span>
        {!ok && item.availability && item.availability !== "ok" && (
          <span className="mt-1 self-start bg-ink px-1.5 py-0.5 font-mono text-[10px] tracking-[1.5px] text-paper">
            {UNAVAILABLE_LABEL[item.availability]} · TIDAK IKUT DIKIRIM
          </span>
        )}
        {ok && priceUp && (
          <span className="mt-1 text-[13px] text-rust">
            Harga berubah dari <s>{rupiah(item.prevPrice!)}</s>
          </span>
        )}
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          {!ok ? (
            <span />
          ) : item.maxQty > 1 ? (
            <div
              role="group"
              aria-label={`Jumlah ${item.name}`}
              className="flex items-center border-[1.5px] border-ink"
            >
              <button
                type="button"
                className={stepBtn}
                aria-label="Kurangi"
                disabled={item.qty <= 1}
                onClick={() => cart.setQty(item.id, item.qty - 1)}
              >
                −
              </button>
              <output
                className="w-8 text-center font-mono text-sm"
                aria-live="polite"
              >
                {item.qty}
              </output>
              <button
                type="button"
                className={stepBtn}
                aria-label="Tambah"
                disabled={item.qty >= item.maxQty}
                onClick={() => cart.setQty(item.id, item.qty + 1)}
              >
                +
              </button>
            </div>
          ) : (
            <span className="font-mono text-[11px] tracking-[1px] text-muted">
              1 KARTU
            </span>
          )}
          <span
            className={`font-mono text-[15px] font-medium ${ok ? "" : "line-through"}`}
          >
            {rupiah(item.price * item.qty)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => cart.remove(item.id)}
          className="mt-1 cursor-pointer self-start font-mono text-[11px] tracking-[1px] text-muted underline underline-offset-4 hover:text-rust"
        >
          HAPUS
        </button>
      </div>
    </li>
  );
}
