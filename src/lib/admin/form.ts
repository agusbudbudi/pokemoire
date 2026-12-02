import { CATEGORY_LABEL, ENERGY, ERA_LABEL } from "@/lib/catalog/labels";
import type {
  Card,
  CardCondition,
  Category,
  EnergyType,
  Era,
  GradingCompany,
  LotStatus,
  RawGrade,
} from "@/lib/catalog/types";
import type { CardInput } from "./store/types";

/**
 * Form lot admin: nama field, parsing FormData → CardInput, dan validasi.
 * Dipakai bersama oleh Server Action (validasi sungguhan) dan form client
 * (nilai awal). Aturan mengikuti "Catatan untuk form admin" di docs/API_CONTRACT.md.
 */

export const STATUS_LABEL: Record<LotStatus, string> = {
  draft: "Draft",
  available: "Tersedia",
  booked: "Dibooking",
  sold: "Terjual",
};
export const RAW_GRADES: RawGrade[] = ["NM", "LP", "MP", "HP", "DMG"];
export const GRADING_COMPANIES: GradingCompany[] = ["PSA", "BGS", "CGC"];
export const CONDITION_KINDS = ["raw", "graded", "sealed"] as const;
export const CONDITION_KIND_LABEL: Record<CardCondition["kind"], string> = {
  raw: "Raw (tanpa slab)",
  graded: "Graded (slab)",
  sealed: "Sealed",
};

/** Nilai mentah form, semua string (cocok untuk defaultValue input). */
export interface CardFormValues {
  lotNumber: string;
  slug: string;
  name: string;
  nameAccent: string;
  setName: string;
  setVariant: string;
  releaseYear: string;
  cardNumber: string;
  era: string;
  energyType: string;
  category: string;
  conditionKind: string;
  rawGrade: string;
  gradingCompany: string;
  grade: string;
  gradeLabel: string;
  certNumber: string;
  rarity: string;
  language: string;
  price: string;
  stock: string;
  status: string;
  imageFront: string;
  imageBack: string;
  imageSlab: string;
  description: string;
  featured: string;
  heroOrder: string;
}

export type FieldErrors = Partial<Record<keyof CardFormValues, string>>;

export interface CardFormState {
  values: CardFormValues;
  errors: FieldErrors;
  /** pesan umum di atas form */
  message?: string;
  /** naik tiap submit; dipakai sebagai key form supaya isian dimuat ulang */
  version?: number;
}

export function emptyFormValues(nextLotNumber: number): CardFormValues {
  return {
    lotNumber: String(nextLotNumber),
    slug: "",
    name: "",
    nameAccent: "",
    setName: "",
    setVariant: "",
    releaseYear: "",
    cardNumber: "",
    era: "vintage",
    energyType: "colorless",
    category: "single",
    conditionKind: "raw",
    rawGrade: "NM",
    gradingCompany: "PSA",
    grade: "",
    gradeLabel: "",
    certNumber: "",
    rarity: "",
    language: "Inggris",
    price: "",
    stock: "1",
    status: "draft",
    imageFront: "",
    imageBack: "",
    imageSlab: "",
    description: "",
    featured: "",
    heroOrder: "",
  };
}

export function cardToFormValues(card: Card): CardFormValues {
  const c = card.condition;
  return {
    lotNumber: String(card.lotNumber),
    slug: card.slug,
    name: card.name,
    nameAccent: card.nameAccent ?? "",
    setName: card.setName,
    setVariant: card.setVariant ?? "",
    releaseYear: String(card.releaseYear),
    cardNumber: card.cardNumber ?? "",
    era: card.era,
    energyType: card.energyType,
    category: card.category,
    conditionKind: c.kind,
    rawGrade: c.kind === "raw" ? c.grade : "NM",
    gradingCompany: c.kind === "graded" ? c.company : "PSA",
    grade: c.kind === "graded" ? c.grade : "",
    gradeLabel: c.kind === "graded" ? (c.label ?? "") : "",
    certNumber: c.kind === "graded" ? (c.certNumber ?? "") : "",
    rarity: card.rarity ?? "",
    language: card.language,
    price: String(card.price),
    stock: String(card.stock),
    status: card.status,
    imageFront: card.images.front ?? "",
    imageBack: card.images.back ?? "",
    imageSlab: card.images.slab ?? "",
    description: card.description ?? "",
    featured: card.featured ? "on" : "",
    heroOrder: card.heroOrder ? String(card.heroOrder) : "",
  };
}

export function readFormValues(fd: FormData): CardFormValues {
  const keys = Object.keys(emptyFormValues(0)) as (keyof CardFormValues)[];
  return Object.fromEntries(
    keys.map((k) => [k, String(fd.get(k) ?? "").trim()]),
  ) as unknown as CardFormValues;
}

/** "Charizard Holo" -> "charizard-holo" */
export function slugify(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Format slug yang disarankan: lot-{3 digit}-{nama}-{set} */
export function suggestSlug(lotNumber: string, name: string, setName: string) {
  const n = Number.parseInt(lotNumber, 10);
  const lot = Number.isFinite(n) ? String(n).padStart(3, "0") : "000";
  return ["lot", lot, slugify(name), slugify(setName)]
    .filter(Boolean)
    .join("-");
}

function allowedImageHosts(): string[] {
  return (process.env.CATALOG_IMAGE_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim())
    .filter(Boolean);
}

/**
 * Path di situs sendiri: diawali tepat satu "/". "//host" dan "/\\host" ditolak
 * karena browser membacanya sebagai URL ke host lain (protocol-relative).
 */
export function isLocalPath(v: string): boolean {
  return /^\/(?![/\\])/.test(v);
}

/** Host foto hasil upload admin (Vercel Blob). Sama dengan BLOB_HOST di next.config.ts. */
const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

/** Validasi path /... atau URL https dari Vercel Blob / host di CATALOG_IMAGE_HOSTS. Server only. */
export function checkImage(v: string): string | undefined {
  if (!v) return;
  if (isLocalPath(v)) return;
  if (v.startsWith("/")) return "Path lokal harus diawali satu / (mis. /cards/...)";
  let url: URL;
  try {
    url = new URL(v);
  } catch {
    return "Isi path lokal (/cards/...) atau URL https lengkap";
  }
  if (url.protocol !== "https:") return "URL foto harus https";
  if (url.hostname.endsWith(BLOB_HOST_SUFFIX)) return;
  if (!allowedImageHosts().includes(url.hostname))
    return `Host ${url.hostname} belum ada di CATALOG_IMAGE_HOSTS`;
}

const isOneOf = <T extends string>(list: readonly T[], v: string): v is T =>
  (list as readonly string[]).includes(v);

const toInt = (v: string) => (/^-?\d+$/.test(v) ? Number(v) : NaN);

/** Rupiah boleh ditulis "12.500.000" atau "12500000". */
const toRupiah = (v: string) =>
  toInt(v.replace(/[.\s]/g, "").replace(/^rp/i, ""));

export function parseCardForm(
  v: CardFormValues,
): { ok: true; input: CardInput } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const need = (k: keyof CardFormValues, label: string) => {
    if (!v[k]) errors[k] = `${label} wajib diisi`;
  };

  need("name", "Nama");
  need("setName", "Nama set");
  need("language", "Bahasa");

  const lotNumber = toInt(v.lotNumber);
  if (!(lotNumber > 0)) errors.lotNumber = "Nomor lot harus angka ≥ 1";

  const releaseYear = toInt(v.releaseYear);
  if (!(releaseYear >= 1996 && releaseYear <= new Date().getFullYear() + 1))
    errors.releaseYear = "Tahun rilis tidak valid";

  const price = toRupiah(v.price);
  if (!(price >= 0)) errors.price = "Harga harus angka Rupiah (tanpa desimal)";

  const stock = toInt(v.stock);
  if (!(stock >= 0)) errors.stock = "Stok harus angka ≥ 0";

  const slug = v.slug || suggestSlug(v.lotNumber, v.name, v.setName);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    errors.slug = "Slug hanya huruf kecil, angka, dan tanda hubung";

  if (
    v.nameAccent &&
    !(v.name.endsWith(v.nameAccent) && v.name !== v.nameAccent)
  )
    errors.nameAccent = 'Harus persis akhiran dari nama, mis. "Holo"';

  if (!isOneOf(Object.keys(ERA_LABEL) as Era[], v.era))
    errors.era = "Pilih era";
  if (!isOneOf(Object.keys(ENERGY) as EnergyType[], v.energyType))
    errors.energyType = "Pilih tipe energi";
  if (!isOneOf(Object.keys(CATEGORY_LABEL) as Category[], v.category))
    errors.category = "Pilih kategori";
  if (!isOneOf(Object.keys(STATUS_LABEL) as LotStatus[], v.status))
    errors.status = "Pilih status";

  let condition: CardCondition | undefined;
  switch (v.conditionKind) {
    case "raw":
      if (isOneOf(RAW_GRADES, v.rawGrade))
        condition = { kind: "raw", grade: v.rawGrade };
      else errors.rawGrade = "Pilih grade";
      break;
    case "graded":
      if (!isOneOf(GRADING_COMPANIES, v.gradingCompany))
        errors.gradingCompany = "Pilih perusahaan grading";
      if (!v.grade) errors.grade = "Grade wajib diisi, mis. 9 atau 9.5";
      if (isOneOf(GRADING_COMPANIES, v.gradingCompany) && v.grade)
        condition = {
          kind: "graded",
          company: v.gradingCompany,
          grade: v.grade,
          label: v.gradeLabel || undefined,
          certNumber: v.certNumber || undefined,
        };
      break;
    case "sealed":
      condition = { kind: "sealed" };
      break;
    default:
      errors.conditionKind = "Pilih jenis kondisi";
  }

  let heroOrder: number | undefined;
  if (v.heroOrder) {
    heroOrder = toInt(v.heroOrder);
    if (![1, 2, 3].includes(heroOrder)) errors.heroOrder = "Slot hero 1–3";
  }

  for (const k of ["imageFront", "imageBack", "imageSlab"] as const) {
    const e = checkImage(v[k]);
    if (e) errors[k] = e;
  }

  if (Object.keys(errors).length || !condition) return { ok: false, errors };

  return {
    ok: true,
    input: {
      slug,
      lotNumber,
      name: v.name,
      nameAccent: v.nameAccent || undefined,
      setName: v.setName,
      setVariant: v.setVariant || undefined,
      releaseYear,
      cardNumber: v.cardNumber || undefined,
      era: v.era as Era,
      energyType: v.energyType as EnergyType,
      category: v.category as Category,
      condition,
      rarity: v.rarity || undefined,
      language: v.language,
      price,
      stock,
      status: v.status as LotStatus,
      images: {
        front: v.imageFront || undefined,
        back: v.imageBack || undefined,
        slab: v.imageSlab || undefined,
      },
      description: v.description || undefined,
      featured: v.featured === "on",
      heroOrder,
    },
  };
}
