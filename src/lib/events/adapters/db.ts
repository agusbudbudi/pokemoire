import { readDbEvents } from "@/lib/db/read";
import { memoryEvents } from "./static";

/** CATALOG_SOURCE=db: event dari Turso / libSQL. */
export const dbEvents = memoryEvents(readDbEvents);
