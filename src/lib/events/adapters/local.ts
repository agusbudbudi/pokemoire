import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import seed from "@/data/events.json";
import type { StoreEvent } from "../types";
import { memoryEvents } from "./static";

/**
 * CATALOG_SOURCE=local: event dari file JSON yang nanti dikelola admin panel,
 * mengikuti pola katalog (src/lib/admin/store/file.ts).
 * - Lokasi: env EVENTS_FILE, default `data/events.json` (di luar src, di-gitignore).
 * - File belum ada → pakai seed src/data/events.json.
 */
export function eventsFilePath(): string {
  return path.resolve(
    process.cwd(),
    process.env.EVENTS_FILE ?? "data/events.json",
  );
}

export async function readLocalEvents(): Promise<StoreEvent[]> {
  try {
    return JSON.parse(await readFile(eventsFilePath(), "utf8")) as StoreEvent[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT")
      return seed as StoreEvent[];
    throw err;
  }
}

export const localEvents = memoryEvents(readLocalEvents);
