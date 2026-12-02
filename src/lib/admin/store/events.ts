import "server-only";
import { randomUUID } from "node:crypto";
import seed from "@/data/events.json";
import { catalogSource } from "@/lib/catalog/source";
import { eventsFilePath } from "@/lib/events/adapters/local";
import type { EventStatus, StoreEvent } from "@/lib/events/types";
import { adminApiCall } from "./api";
import { dbEventStore } from "./db";
import { assertUniqueEventSlug } from "./rules";
import { dropUndefined, jsonFile } from "./json-file";
import { NotFoundError, ReadOnlyError } from "./types";

/** Data event dari form admin. id & timestamp diisi store. */
export type EventInput = Omit<StoreEvent, "id" | "createdAt" | "updatedAt">;

/**
 * Port penyimpanan event untuk admin. Mengikuti CATALOG_SOURCE yang sama
 * dengan katalog. Aturan: `slug` unik → ConflictError("slug").
 */
export interface AdminEventStore {
  readonly writable: boolean;
  list(): Promise<StoreEvent[]>;
  get(id: string): Promise<StoreEvent | null>;
  create(input: EventInput): Promise<StoreEvent>;
  update(id: string, input: EventInput): Promise<StoreEvent>;
  setStatus(id: string, status: EventStatus): Promise<StoreEvent>;
  remove(id: string): Promise<void>;
}

const clean = (e: StoreEvent): StoreEvent => dropUndefined(e);

/* ---------- local: data/events.json ---------- */

const file = jsonFile<StoreEvent>(eventsFilePath, seed as StoreEvent[]);

const fileEventStore: AdminEventStore = {
  writable: true,
  list: file.read,
  async get(id) {
    return (await file.read()).find((e) => e.id === id) ?? null;
  },
  create(input) {
    return file.mutate((events) => {
      assertUniqueEventSlug(events, input.slug);
      const now = new Date().toISOString();
      const ev = clean({
        ...input,
        id: `ev_${randomUUID().slice(0, 8)}`,
        createdAt: now,
        updatedAt: now,
      });
      return [[...events, ev], ev];
    });
  },
  update(id, input) {
    return file.mutate((events) => {
      const prev = events.find((e) => e.id === id);
      if (!prev) throw new NotFoundError(id, "Event");
      assertUniqueEventSlug(events, input.slug, id);
      const ev = clean({
        ...input,
        id,
        createdAt: prev.createdAt,
        updatedAt: new Date().toISOString(),
      });
      return [events.map((e) => (e.id === id ? ev : e)), ev];
    });
  },
  setStatus(id, status) {
    return file.mutate((events) => {
      const prev = events.find((e) => e.id === id);
      if (!prev) throw new NotFoundError(id, "Event");
      const ev = { ...prev, status, updatedAt: new Date().toISOString() };
      return [events.map((e) => (e.id === id ? ev : e)), ev];
    });
  },
  remove(id) {
    return file.mutate((events) => {
      if (!events.some((e) => e.id === id)) throw new NotFoundError(id, "Event");
      return [events.filter((e) => e.id !== id), undefined];
    });
  },
};

/* ---------- static: src/data/events.json, read-only ---------- */

const deny = async (): Promise<never> => {
  throw new ReadOnlyError();
};
const staticEventStore: AdminEventStore = {
  writable: false,
  async list() {
    return seed as StoreEvent[];
  },
  async get(id) {
    return (seed as StoreEvent[]).find((e) => e.id === id) ?? null;
  },
  create: deny,
  update: deny,
  setStatus: deny,
  remove: deny,
};

/* ---------- api: /admin/events (docs/API_CONTRACT.md) ---------- */

const enc = encodeURIComponent;
const apiEventStore: AdminEventStore = {
  writable: true,
  list: () => adminApiCall<StoreEvent[]>("GET", "/admin/events"),
  async get(id) {
    try {
      return await adminApiCall<StoreEvent>("GET", `/admin/events/${enc(id)}`);
    } catch (err) {
      if (err instanceof NotFoundError) return null;
      throw err;
    }
  },
  create: (input) => adminApiCall<StoreEvent>("POST", "/admin/events", input),
  update: (id, input) =>
    adminApiCall<StoreEvent>("PUT", `/admin/events/${enc(id)}`, input),
  setStatus: (id, status) =>
    adminApiCall<StoreEvent>("PATCH", `/admin/events/${enc(id)}`, { status }),
  remove: (id) => adminApiCall<void>("DELETE", `/admin/events/${enc(id)}`),
};

export function adminEventStore(): AdminEventStore {
  switch (catalogSource()) {
    case "api":
      return apiEventStore;
    case "local":
      return fileEventStore;
    case "db":
      return dbEventStore;
    default:
      return staticEventStore;
  }
}
