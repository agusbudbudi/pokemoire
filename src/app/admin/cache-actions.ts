"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { CATALOG_TAG } from "@/lib/catalog";
import { EVENTS_TAG } from "@/lib/events";

/**
 * Segarkan cache situs publik (katalog + event). Simpan dari admin sudah
 * melakukan ini otomatis; tombol ini untuk perubahan di luar admin
 * (script impor, edit langsung di dashboard Turso).
 */
export async function refreshSiteCache(): Promise<void> {
  await requireAdmin();
  updateTag(CATALOG_TAG);
  updateTag(EVENTS_TAG);
}
