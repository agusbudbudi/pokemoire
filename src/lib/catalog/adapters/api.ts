import { toSearchParams } from "../query";
import type { CatalogRepository, SitemapEntry } from "../repository";
import type { Card, CatalogResult } from "../types";

/**
 * Phase 2: katalog dari backend admin. Aktif saat CATALOG_SOURCE=api.
 * Endpoint & bentuk respons: docs/API_CONTRACT.md.
 */
function baseUrl(): string {
  const url = process.env.CATALOG_API_URL;
  if (!url)
    throw new Error(
      "CATALOG_API_URL belum di-set (dibutuhkan saat CATALOG_SOURCE=api)",
    );
  return url.replace(/\/+$/, "");
}

async function get<T>(
  path: string,
  opts: { allow404?: boolean } = {},
): Promise<T | null> {
  const headers: HeadersInit = { Accept: "application/json" };
  if (process.env.CATALOG_API_KEY)
    headers.Authorization = `Bearer ${process.env.CATALOG_API_KEY}`;
  const res = await fetch(`${baseUrl()}${path}`, { headers });
  if (opts.allow404 && res.status === 404) return null;
  if (!res.ok) throw new Error(`Catalog API ${res.status} pada ${path}`);
  return (await res.json()) as T;
}

export const apiCatalog: CatalogRepository = {
  async listCards(query) {
    const sp = toSearchParams(query);
    if (query.pageSize) sp.set("pageSize", String(query.pageSize));
    return (await get<CatalogResult>(`/cards?${sp}`))!;
  },
  async getCardBySlug(slug) {
    return get<Card>(`/cards/${encodeURIComponent(slug)}`, { allow404: true });
  },
  async listSlugs() {
    return (await get<string[]>(`/cards/slugs`))!;
  },
  async getFeatured(limit) {
    return (await get<Card[]>(`/cards/featured?limit=${limit}`))!;
  },
  async getHeroCards() {
    return (await get<Card[]>(`/cards/hero`))!;
  },
  async listSitemap() {
    return (await get<SitemapEntry[]>(`/cards/sitemap`))!;
  },
  async getCardsByIds(ids) {
    if (!ids.length) return [];
    return (await get<Card[]>(
      `/cards/by-ids?ids=${ids.map(encodeURIComponent).join(",")}`,
    ))!;
  },
  async getRelated(cardId, limit) {
    return (await get<Card[]>(
      `/cards/${encodeURIComponent(cardId)}/related?limit=${limit}`,
    ))!;
  },
};
