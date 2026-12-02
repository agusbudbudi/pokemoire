import type { Card, CatalogQuery, CatalogResult } from "./types";

export type SitemapEntry = Pick<Card, "slug" | "updatedAt"> & {
  image?: string;
};

/**
 * Port sumber data katalog. UI hanya bicara ke interface ini (lewat
 * `src/lib/catalog/index.ts`), jadi pindah dari JSON statis ke backend admin
 * cukup dengan menambah/mengganti adapter, tanpa menyentuh komponen.
 */
export interface CatalogRepository {
  /** Daftar lot publik sesuai filter. Hanya status available/booked. */
  listCards(query: CatalogQuery): Promise<CatalogResult>;
  /** Satu lot berdasarkan slug. Draft = null. */
  getCardBySlug(slug: string): Promise<Card | null>;
  /** Semua slug publik, untuk prerender halaman detail. */
  listSlugs(): Promise<string[]>;
  /** Lot pilihan untuk beranda (featured = true). */
  getFeatured(limit: number): Promise<Card[]>;
  /** Tiga kartu hero beranda, urut heroOrder. */
  getHeroCards(): Promise<Card[]>;
  /** Lot terkait (era sama, selain dirinya). */
  getRelated(cardId: string, limit: number): Promise<Card[]>;
  /** Data terbaru beberapa lot sekaligus (validasi keranjang). Draft/tidak ada = tidak dikembalikan. */
  getCardsByIds(ids: string[]): Promise<Card[]>;
  /** Semua lot publik untuk sitemap.xml. */
  listSitemap(): Promise<SitemapEntry[]>;
}
