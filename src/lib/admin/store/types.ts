import type { Card, LotStatus } from "@/lib/catalog/types";

/** Data lot dari form admin. id & timestamp diisi store. */
export type CardInput = Omit<Card, "id" | "createdAt" | "updatedAt">;

/**
 * Port penyimpanan untuk admin panel. Berbeda dari CatalogRepository (publik,
 * read-only, tanpa draft): store ini melihat SEMUA lot dan bisa menulis.
 *
 * Aturan yang wajib dijaga setiap adapter:
 * - `slug` dan `lotNumber` unik → lempar ConflictError(field)
 * - `heroOrder` unik: mengisi slot hero N mengosongkan slot N di lot lain
 * - `updatedAt` diperbarui setiap perubahan
 */
export interface AdminCardStore {
  /** false = mode read-only (CATALOG_SOURCE=static) */
  readonly writable: boolean;
  list(): Promise<Card[]>;
  get(id: string): Promise<Card | null>;
  create(input: CardInput): Promise<Card>;
  update(id: string, input: CardInput): Promise<Card>;
  setStatus(id: string, status: LotStatus): Promise<Card>;
  remove(id: string): Promise<void>;
}

export class ConflictError extends Error {
  constructor(
    readonly field: "slug" | "lotNumber",
    message: string,
  ) {
    super(message);
    this.name = "ConflictError";
  }
}

export class NotFoundError extends Error {
  constructor(id: string, what = "Lot") {
    super(`${what} ${id} tidak ditemukan`);
    this.name = "NotFoundError";
  }
}

export class ReadOnlyError extends Error {
  constructor() {
    super(
      "Katalog sedang read-only (CATALOG_SOURCE=static). Set CATALOG_SOURCE=db (Turso) atau local untuk mengedit dari admin.",
    );
    this.name = "ReadOnlyError";
  }
}
