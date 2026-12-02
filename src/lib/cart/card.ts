import type { Card } from "@/lib/catalog/types";
import type { CartCard } from "./store";

/** Ambil field yang dibutuhkan keranjang dari Card (aman dipanggil di server). */
export function toCartCard(card: Card): CartCard & Pick<Card, "status"> {
  return {
    id: card.id,
    slug: card.slug,
    lotNumber: card.lotNumber,
    name: card.name,
    setName: card.setName,
    releaseYear: card.releaseYear,
    condition: card.condition,
    price: card.price,
    energyType: card.energyType,
    images: card.images,
    stock: card.stock,
    status: card.status,
  };
}
