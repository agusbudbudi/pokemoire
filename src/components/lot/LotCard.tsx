import Link from "next/link";
import { conditionShort, lotCode, setLine } from "@/lib/catalog/labels";
import type { Card } from "@/lib/catalog/types";
import { rupiah } from "@/lib/format/currency";
import { QuickAdd } from "@/components/cart/QuickAdd";
import { toCartCard } from "@/lib/cart/card";
import { CardArt, CardFrame } from "./CardArt";

export function lotHref(card: Pick<Card, "slug">) {
  return `/katalog/${card.slug}`;
}

export function StatusTag({ status }: { status: Card["status"] }) {
  if (status === "available") return null;
  return (
    <span className="bg-ink px-1.5 py-0.5 font-mono text-[10px] tracking-[1.5px] text-paper">
      {status === "booked"
        ? "DIBOOKING"
        : status === "sold"
          ? "TERJUAL"
          : "DRAFT"}
    </span>
  );
}

/** Link yang "melebar" menutupi seluruh card lewat ::after, supaya tombol bisa ditaruh di atasnya. */
const stretched =
  "no-underline after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-rust";

/** Kartu lot di grid (beranda & katalog). */
export function LotCard({
  card,
  size = "md",
}: {
  card: Card;
  size?: "md" | "lg";
}) {
  const lg = size === "lg";
  return (
    <article className="group relative flex flex-col gap-2.5 text-ink">
      <CardFrame
        pad={lg ? 10 : 9}
        className="transition-transform duration-300 ease-snap group-hover:-translate-y-1.5 group-hover:-rotate-2"
      >
        <CardArt card={card} />
      </CardFrame>
      <div className="flex justify-between gap-2 border-t border-ink pt-2 font-mono text-xs">
        <span className="flex items-center gap-2">
          {lotCode(card.lotNumber)} <StatusTag status={card.status} />
        </span>
        <span className="text-rust">{conditionShort(card.condition)}</span>
      </div>
      <h3
        className={`font-serif leading-[1.1] font-normal ${lg ? "text-[19px] sm:text-[26px]" : "text-[18px] sm:text-[23px]"}`}
      >
        <Link
          href={lotHref(card)}
          className={`text-ink group-hover:text-rust ${stretched}`}
        >
          {card.name}
        </Link>
      </h3>
      <span
        className={`text-muted ${lg ? "text-[12px] sm:text-sm" : "text-[12px] sm:text-[13px]"}`}
      >
        {setLine(card)}
      </span>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <span
          className={`font-mono ${lg ? "text-[14px] font-medium sm:text-base" : "text-[14px] sm:text-[15px]"}`}
        >
          {rupiah(card.price)}
        </span>
        <QuickAdd card={toCartCard(card)} />
      </div>
    </article>
  );
}

/** Baris lot di tampilan ledger katalog. */
export function LotRow({ card }: { card: Card }) {
  return (
    <div className="relative grid min-w-[820px] grid-cols-[90px_44px_minmax(180px,2fr)_minmax(160px,1.4fr)_90px_130px_44px] items-center gap-4 border-b border-ink/30 px-2 py-3 text-ink hover:bg-sand">
      <span className="flex flex-col gap-1 font-mono text-xs">
        {lotCode(card.lotNumber)}
        <StatusTag status={card.status} />
      </span>
      <span
        aria-hidden="true"
        className="block h-11 w-8 overflow-hidden border-[1.5px] border-ink"
      >
        <CardArt card={card} sizes="32px" />
      </span>
      <Link
        href={lotHref(card)}
        className={`font-serif text-[22px] text-ink hover:text-rust ${stretched}`}
      >
        {card.name}
      </Link>
      <span className="text-sm text-muted">{setLine(card)}</span>
      <span className="font-mono text-xs text-rust">
        {conditionShort(card.condition)}
      </span>
      <span className="text-right font-mono text-[15px]">
        {rupiah(card.price)}
      </span>
      <QuickAdd card={toCartCard(card)} variant="icon" />
    </div>
  );
}
