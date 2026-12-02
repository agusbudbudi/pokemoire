import {
  CONDITION_FILTER_LABEL,
  ENERGY,
  ERA_LABEL,
  CATEGORY_LABEL,
  PRICE_BUCKETS,
  SORT_LABEL,
} from "./labels";
import type {
  CatalogQuery,
  Category,
  ConditionFilter,
  EnergyType,
  Era,
  PriceBucket,
  SortKey,
} from "./types";

/**
 * Nama parameter URL katalog. Dipakai bersama oleh halaman (server) dan
 * komponen filter (client), dan diteruskan apa adanya ke API di phase 2.
 */
export const PARAM = {
  q: "q",
  era: "era",
  type: "tipe",
  condition: "kondisi",
  price: "harga",
  category: "kategori",
  sort: "urut",
  page: "hal",
  view: "tampilan",
} as const;

export type MultiFilterKey =
  "era" | "type" | "condition" | "price" | "category";

export const FILTER_OPTIONS: Record<MultiFilterKey, readonly string[]> = {
  era: Object.keys(ERA_LABEL),
  type: Object.keys(ENERGY),
  condition: Object.keys(CONDITION_FILTER_LABEL),
  price: Object.keys(PRICE_BUCKETS),
  category: Object.keys(CATEGORY_LABEL),
};

export const DEFAULT_PAGE_SIZE = 24;

type RawParams = Record<string, string | string[] | undefined>;

function readList<T extends string>(
  raw: RawParams,
  key: string,
  allowed: readonly string[],
): T[] | undefined {
  const v = raw[key];
  if (!v) return undefined;
  const list = (Array.isArray(v) ? v : [v])
    .flatMap((s) => s.split(","))
    .map((s) => s.trim())
    .filter((s) => allowed.includes(s));
  return list.length ? (Array.from(new Set(list)) as T[]) : undefined;
}

function readOne(raw: RawParams, key: string): string | undefined {
  const v = raw[key];
  return Array.isArray(v) ? v[0] : v;
}

export function parseCatalogQuery(raw: RawParams): CatalogQuery {
  const sort = readOne(raw, PARAM.sort);
  const page = Number(readOne(raw, PARAM.page));
  const q = readOne(raw, PARAM.q)?.trim();
  return {
    q: q || undefined,
    era: readList<Era>(raw, PARAM.era, FILTER_OPTIONS.era),
    type: readList<EnergyType>(raw, PARAM.type, FILTER_OPTIONS.type),
    condition: readList<ConditionFilter>(
      raw,
      PARAM.condition,
      FILTER_OPTIONS.condition,
    ),
    price: readList<PriceBucket>(raw, PARAM.price, FILTER_OPTIONS.price),
    category: readList<Category>(raw, PARAM.category, FILTER_OPTIONS.category),
    sort: sort && Object.hasOwn(SORT_LABEL, sort) ? (sort as SortKey) : "lot",
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: DEFAULT_PAGE_SIZE,
  };
}

export function toSearchParams(query: CatalogQuery): URLSearchParams {
  const sp = new URLSearchParams();
  if (query.q) sp.set(PARAM.q, query.q);
  for (const key of [
    "era",
    "type",
    "condition",
    "price",
    "category",
  ] as const) {
    const list = query[key];
    if (list?.length) sp.set(PARAM[key], list.join(","));
  }
  if (query.sort && query.sort !== "lot") sp.set(PARAM.sort, query.sort);
  if (query.page && query.page > 1) sp.set(PARAM.page, String(query.page));
  return sp;
}

/** Link katalog dengan satu filter aktif, mis. katalogHref({ era: ["vintage"] }) */
export function catalogHref(query: CatalogQuery = {}): string {
  const s = toSearchParams(query).toString();
  return s ? `/katalog?${s}` : "/katalog";
}
