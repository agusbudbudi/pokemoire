import type { EventRepository } from "../repository";
import type { StoreEvent } from "../types";

/** Phase 2: event dari backend admin (CATALOG_SOURCE=api). Kontrak: docs/API_CONTRACT.md. */
export const apiEvents: EventRepository = {
  async listUpcoming(now, limit) {
    const base = process.env.CATALOG_API_URL?.replace(/\/+$/, "");
    if (!base) throw new Error("CATALOG_API_URL belum di-set");
    const headers: HeadersInit = { Accept: "application/json" };
    if (process.env.CATALOG_API_KEY)
      headers.Authorization = `Bearer ${process.env.CATALOG_API_KEY}`;
    const qs = new URLSearchParams({
      after: now.toISOString(),
      limit: String(limit),
    });
    const res = await fetch(`${base}/events?${qs}`, { headers });
    if (!res.ok) throw new Error(`Events API ${res.status}`);
    return (await res.json()) as StoreEvent[];
  },
};
