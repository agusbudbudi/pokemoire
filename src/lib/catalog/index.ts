import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { apiCatalog } from "./adapters/api";
import { dbCatalog } from "./adapters/db";
import { localCatalog } from "./adapters/local";
import { staticCatalog } from "./adapters/static";
import type { CatalogRepository } from "./repository";
import { catalogSource } from "./source";
import type { CatalogQuery } from "./types";

/**
 * Pintu masuk data katalog untuk Server Components.
 *
 * Semua hasil di-cache dengan tag `catalog`. Admin panel (/admin)
 * meng-expire tag ini langsung lewat updateTag() setelah menyimpan; backend
 * eksternal memanggil POST /api/revalidate.
 */
export const CATALOG_TAG = "catalog";

function repo(): CatalogRepository {
  switch (catalogSource()) {
    case "api":
      return apiCatalog;
    case "local":
      return localCatalog;
    case "db":
      return dbCatalog;
    default:
      return staticCatalog;
  }
}

export async function listCards(query: CatalogQuery) {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return repo().listCards(query);
}

export async function getCardBySlug(slug: string) {
  "use cache";
  cacheTag(CATALOG_TAG, `card:${slug}`);
  cacheLife("hours");
  return repo().getCardBySlug(slug);
}

export async function listSlugs() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return repo().listSlugs();
}

export async function getFeatured(limit = 4) {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return repo().getFeatured(limit);
}

export async function getHeroCards() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return repo().getHeroCards();
}

export async function getRelated(cardId: string, limit = 4) {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return repo().getRelated(cardId, limit);
}

/**
 * Data terbaru beberapa lot untuk validasi keranjang. SENGAJA tanpa cache:
 * dipanggil dari endpoint publik dengan daftar id bebas (tiap kombinasi akan
 * jadi entri cache baru), dan status/harga harus yang paling baru.
 */
export async function getCardsByIds(ids: string[]) {
  return repo().getCardsByIds(ids);
}

export async function listSitemap() {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");
  return repo().listSitemap();
}

export type { Card, CatalogQuery, CatalogResult } from "./types";
