"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { waLink } from "@/config/site";
import { cart, useCart } from "@/lib/cart/store";
import { useCartValidation } from "@/lib/cart/useCartValidation";
import { useHydrated } from "@/lib/useHydrated";
import { rupiah } from "@/lib/format/currency";
import { CartLine } from "./CartLine";
import { CheckoutForm, CheckoutSteps } from "./CheckoutForm";
import { Illustration } from "@/components/ui/Illustration";

type Sent = { url: string; message: string; blocked: boolean };

/** Buka WhatsApp di tab baru. Mengembalikan false kalau pop-up diblokir browser. */
function openWhatsApp(url: string): boolean {
  const w = window.open(url, "_blank");
  if (!w) return false;
  w.opener = null;
  return true;
}

function SentScreen({ sent, onBack }: { sent: Sent; onBack: () => void }) {
  const { items } = useCart();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(sent.message);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <CheckoutSteps current={2} />
      <div className="mx-auto flex max-w-[600px] flex-col items-center gap-5 py-12 text-center">
        <span className="font-mono text-[13px] tracking-[2px] text-rust">
          {sent.blocked ? "SATU LANGKAH LAGI" : "SLIP SIAP DIKIRIM"}
        </span>
        <h2 className="font-serif text-[44px] leading-none font-normal">
          Lanjut di <i className="text-ochre">WhatsApp</i>.
        </h2>

        {sent.blocked ? (
          <p className="text-muted">
            Browser memblokir jendela WhatsApp. Klik tombol di bawah untuk
            membukanya, lalu tekan kirim di WhatsApp.
          </p>
        ) : (
          <p className="text-muted">
            WhatsApp sudah dibuka di tab baru dengan pesan booking. Tekan kirim
            di sana, lalu admin akan konfirmasi stok, pembayaran, dan ongkir.
          </p>
        )}

        <a
          href={sent.url}
          target="_blank"
          rel="noopener"
          className={`flex min-h-[56px] items-center justify-center gap-2.5 rounded-[2px] px-7 text-[17px] font-semibold no-underline ${
            sent.blocked
              ? "bg-ink text-paper shadow-[4px_4px_0_var(--color-rust)] hover:text-gold"
              : "border-[1.5px] border-ink text-ink"
          }`}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.4A9 9 0 1 1 21 12z" />
          </svg>
          {sent.blocked ? "Buka WhatsApp" : "WhatsApp belum terbuka? Buka lagi"}
        </a>

        <div className="flex flex-col items-center gap-1 text-sm text-muted">
          <span>Pakai WhatsApp di perangkat lain? Salin pesannya:</span>
          <button
            type="button"
            onClick={copy}
            className="cursor-pointer font-mono text-xs tracking-[1px] text-ink underline underline-offset-4 hover:text-rust"
          >
            {copied ? "PESAN TERSALIN ✓" : "SALIN PESAN"}
          </button>
          <span role="status" className="sr-only">
            {copied ? "Pesan tersalin" : ""}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap justify-center gap-3 border-t border-ink/20 pt-6">
          <button
            type="button"
            onClick={() => cart.clear()}
            disabled={items.length === 0}
            className="min-h-[48px] cursor-pointer rounded-[2px] bg-ink px-6 font-semibold text-paper disabled:opacity-50"
          >
            {items.length
              ? "Sudah terkirim, kosongkan keranjang"
              : "Keranjang dikosongkan"}
          </button>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] cursor-pointer rounded-[2px] border-[1.5px] border-ink px-6 font-semibold"
          >
            Kembali ke slip
          </button>
        </div>
        <Link href="/katalog" className="font-mono text-sm">
          LIHAT KATALOG →
        </Link>
      </div>
    </>
  );
}

function CheckoutSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-10 flex gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-8 w-36 rounded-full bg-sand" />
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-12 lg:gap-16">
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-4">
          <div className="h-4 w-40 bg-sand" />
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-4 border-b border-ink/20 py-4">
              <div className="h-[84px] w-[60px] animate-pulse bg-sand" />
              <div className="flex flex-1 flex-col gap-2">
                <div className="h-3 w-16 bg-sand" />
                <div className="h-5 w-2/3 bg-sand" />
                <div className="h-3 w-1/3 bg-sand" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-[520px] min-w-0 flex-[1_1_440px] animate-pulse border-[1.5px] border-ink/20 bg-cream" />
      </div>
    </div>
  );
}

export function CheckoutView() {
  const { items, available, unavailable, count, total } = useCart();
  const { checking } = useCartValidation(true);
  const [sent, setSent] = useState<Sent | null>(null);
  const id = useId();
  const hydrated = useHydrated();
  const hasSlip = hydrated && available.length > 0;

  // datang dari CTA bawah (/keranjang#slip): slip baru ada setelah keranjang
  // terbaca dari localStorage, jadi lompatan hash bawaan browser meleset.
  useEffect(() => {
    if (hasSlip && window.location.hash === "#slip") {
      document.getElementById("slip")?.scrollIntoView({ block: "start" });
    }
  }, [hasSlip]);

  // keranjang ada di localStorage: jangan tampilkan "kosong" sebelum terbaca
  if (!hydrated) return <CheckoutSkeleton />;

  if (sent) return <SentScreen sent={sent} onBack={() => setSent(null)} />;

  if (items.length === 0) {
    return (
      <>
        <CheckoutSteps current={0} />
        <div className="flex flex-col items-center border-[1.5px] border-dashed border-ink px-6 py-12 text-center">
          <Illustration name="cards" width={280} className="mb-4" />
          <span className="mb-2 block font-serif text-[28px]">
            Keranjang masih kosong.
          </span>
          <Link href="/katalog">Pilih lot di katalog</Link>
        </div>
      </>
    );
  }

  return (
    <>
      <CheckoutSteps current={1} />
      <div className="flex flex-wrap items-start gap-12 lg:gap-16">
        <section
          aria-labelledby={`${id}-items`}
          className="min-w-0 flex-[1_1_420px]"
        >
          {unavailable.length > 0 && (
            <div
              role="alert"
              className="mb-6 flex flex-col gap-3 border-[1.5px] border-rust bg-cream p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-[15px]">
                <b>{unavailable.length} lot</b> sudah tidak tersedia sejak kamu
                masukkan, jadi tidak ikut dikirim.
              </span>
              <button
                type="button"
                onClick={() => cart.removeUnavailable()}
                className="min-h-[40px] flex-none cursor-pointer rounded-[2px] border-[1.5px] border-ink px-4 text-sm font-semibold hover:bg-ink hover:text-paper"
              >
                Hapus dari keranjang
              </button>
            </div>
          )}

          <div className="flex items-baseline justify-between border-b-[1.5px] border-ink pb-3">
            <h2 id={`${id}-items`} className="font-mono text-xs tracking-[2px]">
              {String(available.length).padStart(2, "0")} LOT · {count} KARTU
              {checking && (
                <span className="ml-3 text-muted normal-case">
                  memeriksa stok…
                </span>
              )}
            </h2>
            <button
              type="button"
              onClick={() => cart.clear()}
              className="cursor-pointer font-mono text-[11px] tracking-[1px] text-muted underline underline-offset-4 hover:text-rust"
            >
              KOSONGKAN
            </button>
          </div>
          <ul>
            {items.map((it) => (
              <CartLine key={it.id} item={it} />
            ))}
          </ul>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b-[1.5px] border-ink py-5">
            <span className="font-mono text-xs tracking-[1.5px]">TOTAL</span>
            <span className="flex flex-col items-end gap-1">
              <span className="font-mono text-[30px] font-medium">
                {rupiah(total)}
              </span>
              <span className="text-sm text-muted">
                nett, belum termasuk ongkir
              </span>
            </span>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <Link href="/katalog" className="font-mono text-sm">
              ← TAMBAH LOT LAIN
            </Link>
            {available.length > 0 && (
              <a
                href="#slip"
                className="rounded-[2px] bg-rust px-5 py-3 text-sm font-semibold text-ivory no-underline hover:text-ivory lg:hidden"
              >
                Isi data pembeli ↓
              </a>
            )}
          </div>
        </section>

        {available.length > 0 ? (
          <CheckoutForm
            items={available}
            count={count}
            busy={checking}
            onSubmit={(message) => {
              // Phase 2: POST /orders (CheckoutRequest) di sini untuk menahan stok sebelum membuka WhatsApp.
              const url = waLink(message);
              setSent({ url, message, blocked: !openWhatsApp(url) });
            }}
          />
        ) : (
          <div className="flex min-w-0 flex-[1_1_440px] flex-col items-center gap-3 border-[1.5px] border-dashed border-ink px-6 py-14 text-center">
            <span className="font-serif text-2xl">
              Belum ada lot yang bisa dibooking.
            </span>
            <Link href="/katalog">Pilih lot lain di katalog</Link>
          </div>
        )}
      </div>
    </>
  );
}
