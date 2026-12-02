import type { StoreEvent } from "./types";

/** Port sumber data event. UI hanya bicara ke interface ini (lewat src/lib/events/index.ts). */
export interface EventRepository {
  /** Event published yang belum berakhir per `now`, urut order lalu tanggal mulai. */
  listUpcoming(now: Date, limit: number): Promise<StoreEvent[]>;
}
