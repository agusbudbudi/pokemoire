/**
 * Model event/promo toko. Phase 1 dari src/data/events.json,
 * phase 2 dari API admin dengan bentuk yang sama (docs/API_CONTRACT.md).
 */
export type EventKind = "tournament" | "meetup" | "promo" | "release" | "other";

/** draft = belum tampil di publik */
export type EventStatus = "draft" | "published";

export interface StoreEvent {
  id: string;
  slug: string;
  title: string;
  /** satu kalimat singkat di bawah judul */
  summary?: string;
  kind: EventKind;
  /** ISO 8601, mis. "2026-12-13T19:00:00+07:00" atau "2026-12-13" */
  startDate: string;
  /** opsional, untuk event beberapa hari / promo dengan periode */
  endDate?: string;
  location?: string;
  /** banner 4:5 (feed Instagram, ideal 1080×1350), URL https atau /path di public. Kosong = ilustrasi bawaan. */
  image?: string;
  /** tombol aksi. Kosong = tombol "Daftar via WhatsApp" dengan pesan otomatis. */
  cta?: { label: string; href: string };
  status: EventStatus;
  /** urutan manual (kecil = duluan); kosong = urut tanggal mulai */
  order?: number;
  createdAt: string;
  updatedAt: string;
}
