import Link from "next/link";
import { notFound } from "next/navigation";
import { getCardBySlug, getRelated } from "@/lib/catalog";
import {
  CATEGORY_LABEL,
  conditionLong,
  ENERGY,
  ERA_LABEL,
  lotCode,
  splitName,
} from "@/lib/catalog/labels";
import type { Card } from "@/lib/catalog/types";
import { rupiah } from "@/lib/format/currency";
import { AddToCart } from "@/components/cart/AddToCart";
import { toCartCard } from "@/lib/cart/card";
import { breadcrumbLd, jsonLd, productLd } from "@/lib/seo/jsonld";
import { CardArt } from "./CardArt";
import { lotHref, StatusTag } from "./LotCard";
import { LotGallery } from "./LotGallery";

function specs(card: Card): { k: string; v: string }[] {
  const c = card.condition;
  return [
    {
      k: "SET",
      v: [card.setName, card.setVariant && `(${card.setVariant})`]
        .filter(Boolean)
        .join(" "),
    },
    card.cardNumber ? { k: "NOMOR", v: card.cardNumber } : null,
    card.rarity ? { k: "RARITY", v: card.rarity } : null,
    { k: c.kind === "graded" ? "GRADING" : "KONDISI", v: conditionLong(c) },
    { k: "BAHASA", v: card.language },
    c.kind === "graded"
      ? { k: "NO. CERT", v: c.certNumber || "Tanyakan admin" }
      : null,
  ].filter((x): x is { k: string; v: string } => x !== null);
}

export async function LotDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const card = await getCardBySlug(slug);
  if (!card) notFound();
  const related = await getRelated(card.id, 4);
  const [head, accent] = splitName(card);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(productLd(card)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbLd(card)) }}
      />
      <div className="mb-10 font-mono text-xs tracking-[2px]">
        <Link href="/katalog">← KATALOG</Link> / {lotCode(card.lotNumber)}
      </div>

      <div className="flex flex-wrap items-start gap-16">
        <LotGallery card={card} />

        <div className="flex min-w-0 flex-[1_1_500px] flex-col gap-7">
          <div>
            <div className="mb-3.5 flex flex-wrap items-center gap-x-[18px] gap-y-1 font-mono text-xs tracking-[1.5px]">
              <span className="text-rust">{lotCode(card.lotNumber)}</span>
              <span>{ERA_LABEL[card.era].toUpperCase()}</span>
              <span>
                {card.category === "sealed"
                  ? CATEGORY_LABEL.sealed.toUpperCase()
                  : `TIPE ${ENERGY[card.energyType].label.toUpperCase()}`}
              </span>
              <span>STOK {card.status === "sold" ? 0 : card.stock}</span>
              <StatusTag status={card.status} />
            </div>
            <h1 className="font-serif text-[clamp(48px,6vw,72px)] leading-[0.95] font-normal tracking-[-2px]">
              {head} {accent && <i className="text-ochre">{accent}</i>}
            </h1>
            <div className="mt-3 text-base text-muted">
              {[
                card.setName + (card.setVariant ? ` (${card.setVariant})` : ""),
                card.releaseYear,
                card.cardNumber,
              ]
                .filter(Boolean)
                .join(" · ")}
            </div>
          </div>

          <div className="flex flex-wrap items-baseline gap-3.5 border-y-[1.5px] border-ink py-[18px]">
            <span className="font-mono text-[34px] font-medium">
              {rupiah(card.price)}
            </span>
            <span className="text-sm text-muted">
              nett, belum termasuk ongkir
            </span>
          </div>

          <dl>
            {specs(card).map((s) => (
              <div
                key={s.k}
                className="flex justify-between gap-4 border-b border-dotted border-ink/50 py-[11px] text-[15px]"
              >
                <dt className="flex items-baseline gap-2 font-mono text-xs tracking-[1.5px] text-muted">
                  {s.k}
                  {(s.k === "KONDISI" || s.k === "GRADING") && (
                    <Link
                      href="/faq#kondisi"
                      className="font-sans text-[12px] tracking-normal normal-case underline underline-offset-2"
                    >
                      apa artinya?
                    </Link>
                  )}
                </dt>
                <dd className="text-right font-medium">{s.v}</dd>
              </div>
            ))}
          </dl>

          {card.description && (
            <p className="font-serif text-[19px] leading-relaxed text-ink-soft italic">
              {card.description}
            </p>
          )}

          <AddToCart card={toCartCard(card)} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-28 border-t-[1.5px] border-ink pt-8">
          <h2 className="mb-8 font-serif text-[44px] font-normal tracking-[-1px]">
            Dari <i className="text-ochre">era yang sama</i>
          </h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-6">
            {related.map((k) => (
              <Link
                key={k.id}
                href={lotHref(k)}
                className="flex items-center gap-4 border-b border-ink/30 py-3.5 text-ink no-underline"
              >
                <span
                  aria-hidden="true"
                  className="block h-[72px] w-[52px] flex-none overflow-hidden border-[1.5px] border-ink"
                >
                  <CardArt card={k} sizes="52px" />
                </span>
                <span className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] text-rust">
                    {lotCode(k.lotNumber)}
                  </span>
                  <span className="font-serif text-xl">{k.name}</span>
                  <span className="font-mono text-[13px]">
                    {rupiah(k.price)}
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function LotDetailSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-16 pt-14">
      <div className="mx-auto aspect-[63/88] w-full max-w-[420px] flex-[1_1_440px] animate-pulse bg-sand" />
      <div className="flex flex-[1_1_500px] flex-col gap-6">
        <div className="h-4 w-1/2 bg-sand" />
        <div className="h-16 w-3/4 bg-sand" />
        <div className="h-10 w-1/3 bg-sand" />
        <div className="h-64 w-full bg-sand" />
      </div>
    </div>
  );
}
