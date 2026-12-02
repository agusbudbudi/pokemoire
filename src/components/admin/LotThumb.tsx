import { CardArt } from "@/components/lot/CardArt";
import type { Card } from "@/lib/catalog/types";

/** Thumbnail kecil rasio kartu (63:88). Tanpa card = kotak putus-putus (slot kosong). */
export function LotThumb({
  card,
}: {
  card?: Pick<Card, "name" | "energyType" | "images">;
}) {
  return (
    <div className="relative aspect-[63/88] w-11 shrink-0 overflow-hidden rounded-[2px] border border-ink/20 bg-sand">
      {card ? (
        <CardArt card={card} sizes="44px" />
      ) : (
        <div
          aria-hidden="true"
          className="h-full w-full border border-dashed border-mist"
        />
      )}
    </div>
  );
}
