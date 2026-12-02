import seed from "@/data/events.json";
import type { EventRepository } from "../repository";
import type { StoreEvent } from "../types";

/** Akhir event: endDate, atau startDate; tanggal tanpa jam = berlaku sampai akhir hari WIB. */
export function eventEnd(e: StoreEvent): number {
  const end = e.endDate ?? e.startDate;
  return /^\d{4}-\d{2}-\d{2}$/.test(end)
    ? new Date(`${end}T23:59:59+07:00`).getTime()
    : new Date(end).getTime();
}

/** Mulai event; tanggal tanpa jam = mulai 00.00 WIB. */
export function eventStart(e: StoreEvent): number {
  return /^\d{4}-\d{2}-\d{2}$/.test(e.startDate)
    ? new Date(`${e.startDate}T00:00:00+07:00`).getTime()
    : new Date(e.startDate).getTime();
}

export function sortEvents(a: StoreEvent, b: StoreEvent): number {
  const oa = a.order ?? Number.MAX_SAFE_INTEGER;
  const ob = b.order ?? Number.MAX_SAFE_INTEGER;
  if (oa !== ob) return oa - ob;
  return a.startDate.localeCompare(b.startDate);
}

/** Repository di memori di atas sumber daftar event apa pun (seed JSON / file lokal). */
export function memoryEvents(
  load: () => Promise<StoreEvent[]>,
): EventRepository {
  return {
    async listUpcoming(now, limit) {
      const t = now.getTime();
      return (await load())
        .filter((e) => e.status === "published" && eventEnd(e) >= t)
        .sort(sortEvents)
        .slice(0, limit);
    },
  };
}

/** CATALOG_SOURCE=static (default): event dari src/data/events.json, read-only. */
export const staticEvents = memoryEvents(async () => seed as StoreEvent[]);
