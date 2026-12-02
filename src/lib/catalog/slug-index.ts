import seed from "@/data/cards.json";
import { readLocalCatalog } from "@/lib/admin/store/file";
import { db } from "@/lib/db/client";
import { isPublic } from "./filter";
import { catalogSource } from "./source";
import type { Card } from "./types";

/**
 * Cek slug publik untuk Proxy (404 sungguhan sebelum halaman dirender).
 * Mengembalikan null kalau sumber data gagal: request diteruskan dan halaman
 * sendiri yang menangani not-found.
 *
 * - static: dari JSON.
 * - local: file admin dibaca setiap request (file kecil, selalu terbaru).
 * - db: satu query ber-index per slug, selalu terbaru (lot yang baru
 *   dipublikasikan tidak pernah kena 404 basi).
 * - api: daftar GET /cards/slugs di memori 60 detik; slug yang tidak ada di
 *   daftar memicu muat ulang (paling sering tiap 5 detik) sebelum 404.
 */
const TTL_MS = 60_000;
const MIN_REFRESH_MS = 5_000;
let cached: { at: number; slugs: Set<string> } | null = null;

const staticSlugs = new Set(
  (seed as Card[]).filter(isPublic).map((c) => c.slug),
);

export async function isPublicSlug(slug: string): Promise<boolean | null> {
  try {
    switch (catalogSource()) {
      case "static":
        return staticSlugs.has(slug);
      case "local":
        return (await readLocalCatalog()).some(
          (c) => c.slug === slug && isPublic(c),
        );
      case "db": {
        const res = await (await db()).execute({
          sql: `select 1 from cards where slug = ? and status != 'draft' limit 1`,
          args: [slug],
        });
        return res.rows.length > 0;
      }
      case "api": {
        const fresh = cached && Date.now() - cached.at < TTL_MS;
        if (fresh && cached!.slugs.has(slug)) return true;
        if (fresh && Date.now() - cached!.at < MIN_REFRESH_MS) return false;
        const slugs = await fetchApiSlugs();
        return slugs ? slugs.has(slug) : null;
      }
    }
  } catch {
    return null;
  }
}

async function fetchApiSlugs(): Promise<Set<string> | null> {
  const base = process.env.CATALOG_API_URL?.replace(/\/+$/, "");
  if (!base) return null;
  const headers: HeadersInit = { Accept: "application/json" };
  if (process.env.CATALOG_API_KEY)
    headers.Authorization = `Bearer ${process.env.CATALOG_API_KEY}`;
  const res = await fetch(`${base}/cards/slugs`, { headers });
  if (!res.ok) return null;
  cached = { at: Date.now(), slugs: new Set((await res.json()) as string[]) };
  return cached.slugs;
}
