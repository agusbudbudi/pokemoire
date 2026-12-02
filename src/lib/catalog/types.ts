/**
 * Domain model katalog Pokémoire.
 *
 * Bentuk ini adalah KONTRAK antara frontend dan sumber data. Phase 1 diisi
 * dari `src/data/cards.json`; phase 2 diisi dari API admin dengan bentuk yang
 * sama (lihat docs/API_CONTRACT.md). Jangan ubah tanpa memperbarui keduanya.
 */

export type Era = "vintage" | "modern";

export type EnergyType =
  | "fire"
  | "water"
  | "lightning"
  | "psychic"
  | "grass"
  | "fighting"
  | "darkness"
  | "metal"
  | "dragon"
  | "colorless";

/** single = kartu satuan biasa, holo-rare = holo/alt art/SIR, sealed = pack/box tersegel */
export type Category = "single" | "holo-rare" | "sealed";

export type RawGrade = "NM" | "LP" | "MP" | "HP" | "DMG";
export type GradingCompany = "PSA" | "BGS" | "CGC";

export type CardCondition =
  | { kind: "raw"; grade: RawGrade }
  | {
      kind: "graded";
      company: GradingCompany;
      /** contoh: "8", "9.5", "10" */
      grade: string;
      /** contoh: "NM-MT", "GEM MINT" */
      label?: string;
      certNumber?: string;
    }
  | { kind: "sealed" };

/**
 * draft     = belum tampil di publik (hanya admin)
 * available = bisa dibooking
 * booked    = sedang ditahan untuk pembeli (tampil, booking dinonaktifkan)
 * sold      = terjual (tidak muncul di katalog, halaman detail tetap bisa diakses)
 */
export type LotStatus = "draft" | "available" | "booked" | "sold";

export interface CardImages {
  front?: string;
  back?: string;
  /** foto slab untuk kartu graded */
  slab?: string;
}

export interface Card {
  id: string;
  slug: string;
  /** nomor lot unik, tampil sebagai "LOT 001" */
  lotNumber: number;
  name: string;
  /** bagian akhir nama yang ditulis miring, mis. "Holo" pada "Charizard Holo" */
  nameAccent?: string;
  setName: string;
  /** mis. "Unlimited", "1st Edition", "Shadowless" */
  setVariant?: string;
  releaseYear: number;
  /** mis. "4/102" */
  cardNumber?: string;
  era: Era;
  energyType: EnergyType;
  category: Category;
  condition: CardCondition;
  rarity?: string;
  language: string;
  /** harga dalam Rupiah, integer */
  price: number;
  stock: number;
  status: LotStatus;
  images: CardImages;
  description?: string;
  /** tampil di section "Lot pilihan" beranda */
  featured: boolean;
  /** urutan tampil di hero beranda (1-3); kosong = tidak tampil */
  heroOrder?: number;
  createdAt: string;
  updatedAt: string;
}

export type PriceBucket = "lt-1jt" | "1-5jt" | "gt-5jt";
export type ConditionFilter = "graded" | RawGrade | "sealed";
export type SortKey = "lot" | "price-asc" | "price-desc" | "newest";

export interface CatalogQuery {
  q?: string;
  era?: Era[];
  type?: EnergyType[];
  condition?: ConditionFilter[];
  price?: PriceBucket[];
  category?: Category[];
  sort?: SortKey;
  page?: number;
  pageSize?: number;
}

export type FacetKey = "era" | "type" | "condition" | "price" | "category";

/**
 * Jumlah lot per pilihan filter. Untuk tiap grup, dihitung dengan filter grup
 * LAIN tetap aktif (faceting standar), jadi angkanya = hasil kalau opsi itu dicentang.
 */
export type Facets = Record<FacetKey, Record<string, number>>;

export interface CatalogResult {
  items: Card[];
  total: number;
  page: number;
  pageSize: number;
  /** opsional dari API; adapter statis selalu mengisi */
  facets?: Facets;
}
