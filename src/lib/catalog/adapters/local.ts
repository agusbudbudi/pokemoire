import { readLocalCatalog } from "@/lib/admin/store/file";
import { memoryCatalog } from "./memory";

/**
 * Phase 2 tanpa backend terpisah: katalog dibaca dari file JSON yang ditulis
 * admin panel (`CATALOG_SOURCE=local`). Lihat src/lib/admin/store/file.ts.
 */
export const localCatalog = memoryCatalog(readLocalCatalog);
