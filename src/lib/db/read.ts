import type { Card } from "@/lib/catalog/types";
import type { StoreEvent } from "@/lib/events/types";
import { db, parseRows } from "./client";

/** Pembacaan untuk katalog publik & Proxy (tanpa server-only). */
export async function readDbCards(): Promise<Card[]> {
  const res = await (await db()).execute(
    `select data from cards order by lot_number`,
  );
  return parseRows<Card>(res.rows);
}

export async function readDbEvents(): Promise<StoreEvent[]> {
  const res = await (await db()).execute(
    `select data from events order by created_at`,
  );
  return parseRows<StoreEvent>(res.rows);
}
