import { readDbCards } from "@/lib/db/read";
import { memoryCatalog } from "./memory";

/** CATALOG_SOURCE=db: katalog dari Turso / libSQL, filter di memori (lihat memory.ts). */
export const dbCatalog = memoryCatalog(readDbCards);
