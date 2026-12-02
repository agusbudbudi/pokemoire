import { randomUUID } from "node:crypto";
import path from "node:path";
import seed from "@/data/cards.json";
import type { Card } from "@/lib/catalog/types";
import { jsonFile } from "./json-file";
import { assertUnique, cleanCard as clean, releaseHeroSlot } from "./rules";
import { type AdminCardStore, type CardInput, NotFoundError } from "./types";

/**
 * Store berbasis satu file JSON (CATALOG_SOURCE=local).
 *
 * - Lokasi: env CATALOG_FILE, default `data/catalog.json` (di-gitignore).
 * - File belum ada → dibuat dari seed `src/data/cards.json` saat pertama ditulis.
 * - Butuh disk yang bisa ditulis & persisten: cocok untuk `next dev` atau
 *   `next start` di VPS. TIDAK cocok untuk serverless (Vercel): filesystem
 *   read-only/ephemeral. Untuk itu pakai CATALOG_SOURCE=api + database.
 */
function filePath(): string {
  return path.resolve(
    process.cwd(),
    process.env.CATALOG_FILE ?? "data/catalog.json",
  );
}

const file = jsonFile<Card>(filePath, seed as Card[]);
const mutate = file.mutate;

export const readLocalCatalog = file.read;

export const fileStore: AdminCardStore = {
  writable: true,
  async list() {
    return readLocalCatalog();
  },
  async get(id) {
    return (await readLocalCatalog()).find((c) => c.id === id) ?? null;
  },
  create(input) {
    return mutate((cards) => {
      assertUnique(cards, input);
      const now = new Date().toISOString();
      const card = clean({
        ...input,
        id: `c_${randomUUID().slice(0, 8)}`,
        createdAt: now,
        updatedAt: now,
      });
      return [
        [...releaseHeroSlot(cards, input.heroOrder, card.id, now), card],
        card,
      ];
    });
  },
  update(id, input: CardInput) {
    return mutate((cards) => {
      const prev = cards.find((c) => c.id === id);
      if (!prev) throw new NotFoundError(id);
      assertUnique(cards, input, id);
      const now = new Date().toISOString();
      const card = clean({
        ...input,
        id,
        createdAt: prev.createdAt,
        updatedAt: now,
      });
      const next = releaseHeroSlot(cards, input.heroOrder, id, now).map((c) =>
        c.id === id ? card : c,
      );
      return [next, card];
    });
  },
  setStatus(id, status) {
    return mutate((cards) => {
      const prev = cards.find((c) => c.id === id);
      if (!prev) throw new NotFoundError(id);
      const card = { ...prev, status, updatedAt: new Date().toISOString() };
      return [cards.map((c) => (c.id === id ? card : c)), card];
    });
  },
  remove(id) {
    return mutate((cards) => {
      if (!cards.some((c) => c.id === id)) throw new NotFoundError(id);
      return [cards.filter((c) => c.id !== id), undefined];
    });
  },
};
