import seed from "@/data/cards.json";
import type { Card } from "../types";
import { memoryCatalog } from "./memory";

/**
 * Phase 1: katalog dibaca dari `src/data/cards.json` (read-only).
 * Edit file itu lalu redeploy untuk mengubah isi katalog.
 */
const cards = seed as Card[];

export const staticCatalog = memoryCatalog(async () => cards);
