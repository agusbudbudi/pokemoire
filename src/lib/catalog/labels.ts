import type {
  Card,
  CardCondition,
  Category,
  ConditionFilter,
  EnergyType,
  Era,
  PriceBucket,
  SortKey,
} from "./types";

export const ERA_LABEL: Record<Era, string> = {
  vintage: "Vintage",
  modern: "Modern",
};

export const ENERGY: Record<EnergyType, { label: string; color: string }> = {
  fire: { label: "Api", color: "#D8572A" },
  water: { label: "Air", color: "#2F6DB5" },
  lightning: { label: "Listrik", color: "#E2B52B" },
  psychic: { label: "Psikis", color: "#8B4FB0" },
  grass: { label: "Rumput", color: "#3E8A4A" },
  fighting: { label: "Petarung", color: "#A0522D" },
  darkness: { label: "Kegelapan", color: "#3B3A4A" },
  metal: { label: "Logam", color: "#7D8590" },
  dragon: { label: "Naga", color: "#6B5B1E" },
  colorless: { label: "Tanpa Warna", color: "#A89F8C" },
};

export const CATEGORY_LABEL: Record<Category, string> = {
  single: "Single",
  "holo-rare": "Holo & Rare",
  sealed: "Sealed",
};

export const CONDITION_FILTER_LABEL: Record<ConditionFilter, string> = {
  graded: "Graded",
  NM: "NM",
  LP: "LP",
  MP: "MP",
  HP: "HP",
  DMG: "DMG",
  sealed: "Sealed",
};

export const PRICE_BUCKETS: Record<
  PriceBucket,
  { label: string; test: (p: number) => boolean }
> = {
  "lt-1jt": { label: "Di bawah 1 jt", test: (p) => p < 1_000_000 },
  "1-5jt": { label: "1 - 5 jt", test: (p) => p >= 1_000_000 && p <= 5_000_000 },
  "gt-5jt": { label: "Di atas 5 jt", test: (p) => p > 5_000_000 },
};

export const SORT_LABEL: Record<SortKey, string> = {
  lot: "Nomor lot",
  "price-asc": "Harga terendah",
  "price-desc": "Harga tertinggi",
  newest: "Terbaru",
};

export function lotCode(n: number): string {
  return `LOT ${String(n).padStart(3, "0")}`;
}

export function conditionShort(c: CardCondition): string {
  switch (c.kind) {
    case "raw":
      return c.grade;
    case "graded":
      return `${c.company} ${c.grade}`;
    case "sealed":
      return "SEALED";
  }
}

export function conditionLong(c: CardCondition): string {
  switch (c.kind) {
    case "raw":
      return {
        NM: "Near Mint",
        LP: "Lightly Played",
        MP: "Moderately Played",
        HP: "Heavily Played",
        DMG: "Damaged",
      }[c.grade];
    case "graded":
      return [`${c.company} ${c.grade}`, c.label].filter(Boolean).join(" · ");
    case "sealed":
      return "Tersegel pabrik";
  }
}

/** "Base Set · 1999 · 4/102" */
export function setLine(card: Card, opts: { number?: boolean } = {}): string {
  const parts = [card.setName, String(card.releaseYear)];
  if (opts.number !== false && card.cardNumber) parts.push(card.cardNumber);
  return parts.join(" · ");
}

/** Pisahkan nama jadi bagian biasa + bagian aksen (miring). */
export function splitName(
  card: Pick<Card, "name" | "nameAccent">,
): [string, string?] {
  const { name, nameAccent } = card;
  if (nameAccent && name.endsWith(nameAccent) && name !== nameAccent) {
    return [name.slice(0, -nameAccent.length).trimEnd(), nameAccent];
  }
  return [name];
}
