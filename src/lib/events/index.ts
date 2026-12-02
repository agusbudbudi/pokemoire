import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { catalogSource } from "@/lib/catalog/source";
import { apiEvents } from "./adapters/api";
import { dbEvents } from "./adapters/db";
import { localEvents } from "./adapters/local";
import { eventStart, staticEvents } from "./adapters/static";
import type { EventRepository } from "./repository";
import type { StoreEvent } from "./types";

/** Event untuk tampilan publik + status yang dihitung saat cache dibuat. */
export type UpcomingEvent = StoreEvent & {
  /** true = tanggal mulai belum tiba (tampil label COMING SOON) */
  comingSoon: boolean;
};

/** Tag cache event. Admin panel memanggil updateTag(EVENTS_TAG); backend luar lewat POST /api/revalidate { "tag": "events" }. */
export const EVENTS_TAG = "events";

/** Sumber event mengikuti CATALOG_SOURCE yang sama dengan katalog. */
function repo(): EventRepository {
  switch (catalogSource()) {
    case "api":
      return apiEvents;
    case "local":
      return localEvents;
    case "db":
      return dbEvents;
    default:
      return staticEvents;
  }
}

/**
 * Event yang akan datang / sedang berjalan, plus status `comingSoon`.
 * Waktu "sekarang" diambil di dalam cache (di luar cache = render dinamis).
 * cacheLife "minutes": event yang lewat hilang & label COMING SOON lepas
 * paling lambat beberapa menit setelah waktunya; revalidate tag = seketika.
 */
export async function getUpcomingEvents(limit = 12): Promise<UpcomingEvent[]> {
  "use cache";
  cacheTag(EVENTS_TAG);
  cacheLife("minutes");
  const now = new Date();
  const events = await repo().listUpcoming(now, limit);
  return events.map((e) => ({ ...e, comingSoon: eventStart(e) > now.getTime() }));
}

export type { StoreEvent } from "./types";
