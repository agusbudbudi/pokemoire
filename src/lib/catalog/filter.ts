import {
  CATEGORY_LABEL,
  CONDITION_FILTER_LABEL,
  ENERGY,
  ERA_LABEL,
  PRICE_BUCKETS,
} from "./labels";
import { DEFAULT_PAGE_SIZE } from "./query";
import type {
  Card,
  CatalogQuery,
  CatalogResult,
  ConditionFilter,
  FacetKey,
  Facets,
} from "./types";

/** Lot yang boleh tampil di daftar katalog publik. */
export function isListed(card: Card): boolean {
  return card.status === "available" || card.status === "booked";
}

/** Lot yang boleh dibuka halaman detailnya (termasuk yang sudah terjual). */
export function isPublic(card: Card): boolean {
  return card.status !== "draft";
}

function matchCondition(card: Card, f: ConditionFilter): boolean {
  const c = card.condition;
  if (f === "graded") return c.kind === "graded";
  if (f === "sealed") return c.kind === "sealed";
  return c.kind === "raw" && c.grade === f;
}

function searchText(card: Card): string {
  return [
    `lot ${String(card.lotNumber).padStart(3, "0")}`,
    card.name,
    card.setName,
    card.setVariant,
    card.cardNumber,
    card.releaseYear,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

type Pred = (c: Card) => boolean;

function groupPredicates(query: CatalogQuery): Record<FacetKey | "q", Pred> {
  const q = query.q?.toLowerCase();
  return {
    era: (c) => !query.era?.length || query.era.includes(c.era),
    type: (c) => !query.type?.length || query.type.includes(c.energyType),
    category: (c) =>
      !query.category?.length || query.category.includes(c.category),
    condition: (c) =>
      !query.condition?.length ||
      query.condition.some((f) => matchCondition(c, f)),
    price: (c) =>
      !query.price?.length ||
      query.price.some((b) => PRICE_BUCKETS[b].test(c.price)),
    q: (c) => !q || searchText(c).includes(q),
  };
}

const FACET_OPTIONS: Record<FacetKey, string[]> = {
  era: Object.keys(ERA_LABEL),
  type: Object.keys(ENERGY),
  condition: Object.keys(CONDITION_FILTER_LABEL),
  price: Object.keys(PRICE_BUCKETS),
  category: Object.keys(CATEGORY_LABEL),
};

function optionMatches(key: FacetKey, option: string, c: Card): boolean {
  switch (key) {
    case "era":
      return c.era === option;
    case "type":
      return c.energyType === option;
    case "category":
      return c.category === option;
    case "condition":
      return matchCondition(c, option as ConditionFilter);
    case "price":
      return PRICE_BUCKETS[option as keyof typeof PRICE_BUCKETS].test(c.price);
  }
}

/** Hitung jumlah lot per opsi filter (lihat tipe Facets). */
export function computeFacets(cards: Card[], query: CatalogQuery): Facets {
  const preds = groupPredicates(query);
  const listed = cards.filter(isListed);
  const keys = Object.keys(FACET_OPTIONS) as FacetKey[];
  const facets = {} as Facets;
  for (const key of keys) {
    const others = (Object.keys(preds) as (FacetKey | "q")[])
      .filter((k) => k !== key)
      .map((k) => preds[k]);
    const base = listed.filter((c) => others.every((p) => p(c)));
    facets[key] = Object.fromEntries(
      FACET_OPTIONS[key].map((opt) => [
        opt,
        base.filter((c) => optionMatches(key, opt, c)).length,
      ]),
    );
  }
  return facets;
}

/**
 * Filter + sort + paginate di memori. Dipakai adapter statis (phase 1).
 * Adapter API (phase 2) mengirim query yang sama ke server dan server yang
 * wajib mengikuti semantik di sini.
 */
export function applyQuery(cards: Card[], query: CatalogQuery): CatalogResult {
  const preds = Object.values(groupPredicates(query));
  let list = cards.filter((c) => isListed(c) && preds.every((p) => p(c)));

  list = list.slice().sort((a, b) => {
    switch (query.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "newest":
        return b.createdAt.localeCompare(a.createdAt);
      default:
        return a.lotNumber - b.lotNumber;
    }
  });

  const pageSize = query.pageSize ?? DEFAULT_PAGE_SIZE;
  const page = query.page ?? 1;
  return {
    items: list.slice((page - 1) * pageSize, page * pageSize),
    total: list.length,
    page,
    pageSize,
    facets: computeFacets(cards, query),
  };
}
