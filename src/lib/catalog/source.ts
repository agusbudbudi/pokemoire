/**
 * Sumber data katalog, dipilih lewat env CATALOG_SOURCE:
 * - static (default): src/data/cards.json, read-only, ubah = edit file + redeploy
 * - local: file JSON yang dikelola admin panel (/admin), lihat src/lib/admin/store/file.ts
 * - api: backend terpisah, lihat docs/API_CONTRACT.md
 * - db: Turso / libSQL langsung dari Next (src/lib/db/client.ts). Untuk Vercel.
 */
export type CatalogSource = "static" | "local" | "api" | "db";

export function catalogSource(): CatalogSource {
  const v = process.env.CATALOG_SOURCE;
  return v === "api" || v === "local" || v === "db" ? v : "static";
}
