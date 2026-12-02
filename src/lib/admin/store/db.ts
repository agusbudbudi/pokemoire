import "server-only";
import { randomUUID } from "node:crypto";
import type { Transaction } from "@libsql/client";
import {
  cardRowArgs,
  db,
  eventRowArgs,
  parseRows,
  UPSERT_CARD,
  UPSERT_EVENT,
} from "@/lib/db/client";
import type { Card } from "@/lib/catalog/types";
import type { StoreEvent } from "@/lib/events/types";
import { dropUndefined } from "./json-file";
import {
  assertUnique,
  assertUniqueEventSlug,
  cleanCard,
  releaseHeroSlot,
} from "./rules";
import { type AdminCardStore, NotFoundError } from "./types";
import type { AdminEventStore } from "./events";

/**
 * CATALOG_SOURCE=db: admin menulis ke Turso / libSQL (src/lib/db/client.ts).
 * Setiap perubahan = satu transaksi tulis: baca semua → terapkan aturan yang
 * sama dengan store file (rules.ts) → tulis baris yang berubah.
 * Constraint UNIQUE di tabel jadi pengaman terakhir.
 */

async function inTx<R>(fn: (tx: Transaction) => Promise<R>): Promise<R> {
  const tx = await (await db()).transaction("write");
  try {
    const result = await fn(tx);
    await tx.commit();
    return result;
  } catch (err) {
    await tx.rollback().catch(() => undefined);
    throw err;
  } finally {
    tx.close();
  }
}

/* ---------- cards ---------- */

async function allCards(q: { execute: Transaction["execute"] }) {
  const res = await q.execute(`select data from cards order by lot_number`);
  return parseRows<Card>(res.rows);
}

/** Tulis lot yang dilepas slot hero-nya dulu, baru lot utama (urutan penting untuk UNIQUE hero_order). */
async function writeCards(tx: Transaction, before: Card[], after: Card[], self: Card) {
  const prev = new Map(before.map((c) => [c.id, c]));
  for (const c of after) {
    if (c.id !== self.id && prev.get(c.id) !== c) {
      await tx.execute({ sql: UPSERT_CARD, args: cardRowArgs(dropUndefined(c)) });
    }
  }
  await tx.execute({ sql: UPSERT_CARD, args: cardRowArgs(self) });
}

export const dbCardStore: AdminCardStore = {
  writable: true,
  async list() {
    return allCards(await db());
  },
  async get(id) {
    const res = await (await db()).execute({
      sql: `select data from cards where id = ?`,
      args: [id],
    });
    return parseRows<Card>(res.rows)[0] ?? null;
  },
  create(input) {
    return inTx(async (tx) => {
      const cards = await allCards(tx);
      assertUnique(cards, input);
      const now = new Date().toISOString();
      const card = cleanCard({
        ...input,
        id: `c_${randomUUID().slice(0, 8)}`,
        createdAt: now,
        updatedAt: now,
      });
      await writeCards(tx, cards, releaseHeroSlot(cards, input.heroOrder, card.id, now), card);
      return card;
    });
  },
  update(id, input) {
    return inTx(async (tx) => {
      const cards = await allCards(tx);
      const prev = cards.find((c) => c.id === id);
      if (!prev) throw new NotFoundError(id);
      assertUnique(cards, input, id);
      const now = new Date().toISOString();
      const card = cleanCard({ ...input, id, createdAt: prev.createdAt, updatedAt: now });
      await writeCards(tx, cards, releaseHeroSlot(cards, input.heroOrder, id, now), card);
      return card;
    });
  },
  setStatus(id, status) {
    return inTx(async (tx) => {
      const prev = (await allCards(tx)).find((c) => c.id === id);
      if (!prev) throw new NotFoundError(id);
      const card = { ...prev, status, updatedAt: new Date().toISOString() };
      await tx.execute({ sql: UPSERT_CARD, args: cardRowArgs(card) });
      return card;
    });
  },
  async remove(id) {
    const res = await (await db()).execute({
      sql: `delete from cards where id = ?`,
      args: [id],
    });
    if (!res.rowsAffected) throw new NotFoundError(id);
  },
};

/* ---------- events ---------- */

async function allEvents(q: { execute: Transaction["execute"] }) {
  const res = await q.execute(`select data from events order by created_at`);
  return parseRows<StoreEvent>(res.rows);
}

export const dbEventStore: AdminEventStore = {
  writable: true,
  async list() {
    return allEvents(await db());
  },
  async get(id) {
    const res = await (await db()).execute({
      sql: `select data from events where id = ?`,
      args: [id],
    });
    return parseRows<StoreEvent>(res.rows)[0] ?? null;
  },
  create(input) {
    return inTx(async (tx) => {
      assertUniqueEventSlug(await allEvents(tx), input.slug);
      const now = new Date().toISOString();
      const ev = dropUndefined({
        ...input,
        id: `ev_${randomUUID().slice(0, 8)}`,
        createdAt: now,
        updatedAt: now,
      });
      await tx.execute({ sql: UPSERT_EVENT, args: eventRowArgs(ev) });
      return ev;
    });
  },
  update(id, input) {
    return inTx(async (tx) => {
      const events = await allEvents(tx);
      const prev = events.find((e) => e.id === id);
      if (!prev) throw new NotFoundError(id, "Event");
      assertUniqueEventSlug(events, input.slug, id);
      const ev = dropUndefined({
        ...input,
        id,
        createdAt: prev.createdAt,
        updatedAt: new Date().toISOString(),
      });
      await tx.execute({ sql: UPSERT_EVENT, args: eventRowArgs(ev) });
      return ev;
    });
  },
  setStatus(id, status) {
    return inTx(async (tx) => {
      const prev = (await allEvents(tx)).find((e) => e.id === id);
      if (!prev) throw new NotFoundError(id, "Event");
      const ev = { ...prev, status, updatedAt: new Date().toISOString() };
      await tx.execute({ sql: UPSERT_EVENT, args: eventRowArgs(ev) });
      return ev;
    });
  },
  async remove(id) {
    const res = await (await db()).execute({
      sql: `delete from events where id = ?`,
      args: [id],
    });
    if (!res.rowsAffected) throw new NotFoundError(id, "Event");
  },
};
