import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutView } from "@/components/cart/CheckoutView";

export const metadata: Metadata = {
  title: "Keranjang",
  robots: { index: false },
};

export default function KeranjangPage() {
  return (
    <main className="mx-auto max-w-[1280px] px-4 pt-12 pb-24 sm:px-8">
      <div className="mb-10 border-b-[1.5px] border-ink pb-7">
        <div className="mb-3 font-mono text-xs tracking-[2px] text-rust">
          <Link href="/katalog" className="text-inherit">
            KATALOG
          </Link>{" "}
          / KERANJANG
        </div>
        <h1 className="font-serif text-[clamp(52px,7vw,76px)] leading-[0.95] font-normal tracking-[-2px]">
          Keranjang <i className="text-ochre">lot</i>
        </h1>
      </div>
      <CheckoutView />
    </main>
  );
}
