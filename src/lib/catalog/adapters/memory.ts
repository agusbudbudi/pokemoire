import { applyQuery, isListed, isPublic } from "../filter";
import type { CatalogRepository } from "../repository";
import type { Card } from "../types";

/**
 * Repository katalog di atas daftar lot di memori. Semantik acuan untuk
 * semua sumber (lihat juga applyQuery di filter.ts). `load` dipanggil tiap
 * method supaya sumber yang bisa berubah (file lokal) selalu terbaca terbaru.
 */
export function memoryCatalog(load: () => Promise<Card[]>): CatalogRepository {
  return {
    async listCards(query) {
      return applyQuery(await load(), query);
    },
    async getCardBySlug(slug) {
      return (await load()).find((c) => c.slug === slug && isPublic(c)) ?? null;
    },
    async listSlugs() {
      return (await load()).filter(isPublic).map((c) => c.slug);
    },
    async getFeatured(limit) {
      return (await load())
        .filter((c) => c.featured && isListed(c))
        .sort((a, b) => a.lotNumber - b.lotNumber)
        .slice(0, limit);
    },
    async getHeroCards() {
      return (await load())
        .filter((c) => c.heroOrder != null && isPublic(c))
        .sort((a, b) => a.heroOrder! - b.heroOrder!)
        .slice(0, 3);
    },
    async listSitemap() {
      return (await load()).filter(isPublic).map((c) => ({
        slug: c.slug,
        updatedAt: c.updatedAt,
        image: c.images.front,
      }));
    },
    async getCardsByIds(ids) {
      const want = new Set(ids);
      return (await load()).filter((c) => want.has(c.id) && isPublic(c));
    },
    async getRelated(cardId, limit) {
      const cards = await load();
      const self = cards.find((c) => c.id === cardId);
      if (!self) return [];
      return cards
        .filter((c) => c.id !== cardId && c.era === self.era && isListed(c))
        .sort((a, b) => a.lotNumber - b.lotNumber)
        .slice(0, limit);
    },
  };
}
