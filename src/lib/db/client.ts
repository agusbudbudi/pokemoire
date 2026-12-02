import { mkdirSync } from "node:fs";
import { type Client, createClient, type Row } from "@libsql/client";
import cardSeed from "@/data/cards.json";
import eventSeed from "@/data/events.json";

/**
 * Koneksi Turso / libSQL (CATALOG_SOURCE=db).
 *
 * - Production: TURSO_DATABASE_URL (libsql://…) + TURSO_AUTH_TOKEN.
 * - Lokal tanpa Turso: TURSO_DATABASE_URL tidak di-set → file SQLite
 *   `data/pokemoire.db` (di-gitignore). Driver & SQL sama persis.
 *
 * Skema dibuat otomatis saat koneksi pertama, lalu tabel diisi SEKALI dari
 * seed src/data/{cards,events}.json (ditandai di tabel meta, jadi menghapus
 * semua lot dari admin tidak memicu seed ulang).
 *
 * Setiap lot/event disimpan utuh sebagai JSON di kolom `data`; kolom lain
 * adalah salinan field yang perlu unik / dicari (slug, lot_number, …).
 * Katalog kecil (ratusan–ribuan lot), jadi filter tetap di memori lewat
 * memoryCatalog dan hasilnya di-cache 'use cache'.
 */

const SCHEMA = [
  `create table if not exists cards (
    id          text primary key,
    slug        text not null unique,
    lot_number  integer not null unique,
    status      text not null check (status in ('draft','available','booked','sold')),
    hero_order  integer unique check (hero_order between 1 and 3),
    data        text not null,
    created_at  text not null,
    updated_at  text not null
  )`,
  `create index if not exists cards_status_idx on cards (status, lot_number)`,
  `create table if not exists events (
    id          text primary key,
    slug        text not null unique,
    status      text not null check (status in ('draft','published')),
    data        text not null,
    created_at  text not null,
    updated_at  text not null
  )`,
  `create table if not exists meta (key text primary key, value text not null)`,
  // sesi admin yang sudah logout (signature token) sampai token kedaluwarsa
  `create table if not exists admin_revoked (sig text primary key, expires_at integer not null)`,
  // percobaan login gagal per IP, untuk lockout sementara
  `create table if not exists admin_login_failures (
    ip        text primary key,
    count     integer not null,
    first_at  integer not null
  )`,
];

type Doc = { id: string; createdAt: string; updatedAt: string; slug: string };

export function cardRowArgs(c: Doc & { lotNumber: number; status: string; heroOrder?: number }) {
  return [
    c.id,
    c.slug,
    c.lotNumber,
    c.status,
    c.heroOrder ?? null,
    JSON.stringify(c),
    c.createdAt,
    c.updatedAt,
  ];
}
const CARD_COLS = `(id, slug, lot_number, status, hero_order, data, created_at, updated_at)
  values (?, ?, ?, ?, ?, ?, ?, ?)`;
/** Upsert berdasarkan id. Bentrok slug/lot_number/hero_order lain = error (bukan menimpa). */
export const UPSERT_CARD = `insert into cards ${CARD_COLS}
  on conflict(id) do update set slug = excluded.slug, lot_number = excluded.lot_number,
  status = excluded.status, hero_order = excluded.hero_order, data = excluded.data,
  updated_at = excluded.updated_at`;
const SEED_CARD = `insert or ignore into cards ${CARD_COLS}`;

export function eventRowArgs(e: Doc & { status: string }) {
  return [e.id, e.slug, e.status, JSON.stringify(e), e.createdAt, e.updatedAt];
}
const EVENT_COLS = `(id, slug, status, data, created_at, updated_at)
  values (?, ?, ?, ?, ?, ?)`;
export const UPSERT_EVENT = `insert into events ${EVENT_COLS}
  on conflict(id) do update set slug = excluded.slug, status = excluded.status,
  data = excluded.data, updated_at = excluded.updated_at`;
const SEED_EVENT = `insert or ignore into events ${EVENT_COLS}`;

async function init(client: Client): Promise<void> {
  await client.batch(SCHEMA, "write");
  const seeded = await client.execute(
    `select 1 from meta where key = 'seeded_at'`,
  );
  if (seeded.rows.length) return;

  type CardSeed = Parameters<typeof cardRowArgs>[0];
  type EventSeed = Parameters<typeof eventRowArgs>[0];
  await client.batch(
    [
      ...(cardSeed as CardSeed[]).map((c) => ({
        sql: SEED_CARD,
        args: cardRowArgs(c),
      })),
      ...(eventSeed as EventSeed[]).map((e) => ({
        sql: SEED_EVENT,
        args: eventRowArgs(e),
      })),
      {
        sql: `insert or ignore into meta (key, value) values ('seeded_at', ?)`,
        args: [new Date().toISOString()],
      },
    ],
    "write",
  );
}

let ready: Promise<Client> | null = null;

export function db(): Promise<Client> {
  ready ??= (async () => {
    const url = clean(process.env.TURSO_DATABASE_URL) || localDbUrl();
    const authToken = clean(process.env.TURSO_AUTH_TOKEN);
    const remote = !url.startsWith("file:");
    if (remote && !authToken) {
      throw new Error(
        "TURSO_AUTH_TOKEN kosong. Isi token Turso, atau kosongkan TURSO_DATABASE_URL untuk pakai SQLite lokal.",
      );
    }
    const client = createClient({ url, authToken });
    try {
      await init(client);
    } catch (err) {
      if (remote && /\b401\b/.test(String(err))) {
        throw new Error(
          "Turso menolak token (401). Cek TURSO_AUTH_TOKEN: dibuat untuk database yang sama dengan TURSO_DATABASE_URL, belum dicabut/kedaluwarsa, tanpa spasi/kutip. Restart dev server setelah mengubah .env.local.",
          { cause: err },
        );
      }
      throw err;
    }
    return client;
  })().catch((err) => {
    ready = null; // coba lagi di request berikutnya
    throw err;
  });
  return ready;
}

/** Buang spasi & kutip yang ikut ter-copy dari dashboard. */
function clean(v: string | undefined): string | undefined {
  const s = v?.trim().replace(/^["']|["']$/g, "").trim();
  return s || undefined;
}

function localDbUrl(): string {
  if (process.env.VERCEL) {
    throw new Error(
      "TURSO_DATABASE_URL belum di-set (dibutuhkan saat CATALOG_SOURCE=db di Vercel)",
    );
  }
  mkdirSync("data", { recursive: true });
  return "file:data/pokemoire.db";
}

/** Baca kolom `data` (JSON utuh) dari hasil query. */
export function parseRows<T>(rows: Row[]): T[] {
  return rows.map((r) => JSON.parse(String(r.data)) as T);
}
