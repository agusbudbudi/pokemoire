import type { Card } from "@/lib/catalog/types";
import type { StoreEvent } from "@/lib/events/types";
import { dropUndefined } from "./json-file";
import { ConflictError, type CardInput } from "./types";

/**
 * Aturan integritas bersama untuk adapter yang menyimpan daftar lot utuh
 * (file lokal). Backend API wajib menerapkan aturan yang sama di server.
 */
export function assertUnique(cards: Card[], input: CardInput, selfId?: string) {
  for (const c of cards) {
    if (c.id === selfId) continue;
    if (c.slug === input.slug)
      throw new ConflictError("slug", `Slug sudah dipakai ${lotLabel(c)}`);
    if (c.lotNumber === input.lotNumber)
      throw new ConflictError(
        "lotNumber",
        `Nomor lot sudah dipakai ${lotLabel(c)}`,
      );
  }
}

/** Slot hero hanya satu lot per nomor: kosongkan slot yang sama di lot lain. */
export function releaseHeroSlot(
  cards: Card[],
  heroOrder: number | undefined,
  selfId: string,
  now: string,
): Card[] {
  if (heroOrder == null) return cards;
  return cards.map((c) =>
    c.id !== selfId && c.heroOrder === heroOrder
      ? { ...c, heroOrder: undefined, updatedAt: now }
      : c,
  );
}

function lotLabel(c: Card) {
  return `LOT ${String(c.lotNumber).padStart(3, "0")} (${c.name})`;
}

/** Slug event unik. */
export function assertUniqueEventSlug(
  events: StoreEvent[],
  slug: string,
  selfId?: string,
) {
  const other = events.find((e) => e.slug === slug && e.id !== selfId);
  if (other)
    throw new ConflictError("slug", `Slug sudah dipakai event "${other.title}"`);
}

/** Buang field opsional & foto yang kosong supaya data tersimpan rapi. */
export function cleanCard(card: Card): Card {
  return {
    ...dropUndefined(card),
    images: Object.fromEntries(
      Object.entries(card.images).filter(([, v]) => v),
    ),
  };
}
