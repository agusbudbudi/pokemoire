import seed from "@/data/cards.json";
import type { Card } from "@/lib/catalog/types";
import { type AdminCardStore, ReadOnlyError } from "./types";

/** CATALOG_SOURCE=static: admin bisa melihat isi cards.json, tidak bisa menyimpan. */
const cards = seed as Card[];
const deny = async (): Promise<never> => {
  throw new ReadOnlyError();
};

export const staticStore: AdminCardStore = {
  writable: false,
  async list() {
    return cards;
  },
  async get(id) {
    return cards.find((c) => c.id === id) ?? null;
  },
  create: deny,
  update: deny,
  setStatus: deny,
  remove: deny,
};
