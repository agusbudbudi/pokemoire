import type { Metadata } from "next";
import { site } from "@/config/site";

/**
 * Metadata halaman publik: judul, deskripsi, dan URL kanonis.
 *
 * SENGAJA tanpa `openGraph`/`twitter`: Next mewarisi og/twitter title &
 * description dari `title` (sudah dengan template) dan `description`, dan
 * gambar dari file `opengraph-image` terdekat. Mengisi `openGraph` di halaman
 * akan MENGGANTI objek layout (siteName, locale, gambar root ikut hilang).
 */
export const OG_BASE = {
  siteName: site.name,
  locale: "id_ID",
  type: "website",
} as const;

export function pageMeta(p: {
  /** judul halaman tanpa nama situs (template layout menambahkannya) */
  title?: string;
  description: string;
  /** path kanonis, mis. "/katalog" */
  path: string;
}): Metadata {
  return {
    ...(p.title ? { title: p.title } : {}),
    description: p.description,
    alternates: { canonical: p.path },
  };
}
