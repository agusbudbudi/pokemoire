import "server-only";
import { headers } from "next/headers";
import { catalogSource } from "@/lib/catalog/source";
import { db } from "@/lib/db/client";

/**
 * Pengaman login admin:
 * - lockout per IP setelah MAX_FAILS percobaan gagal dalam WINDOW_MS
 * - daftar token yang sudah logout (dicabut) sampai token kedaluwarsa
 *
 * CATALOG_SOURCE=db: disimpan di Turso, jadi berlaku di semua instance
 * serverless. Mode lain: di memori proses (cukup untuk dev / satu server).
 */
const WINDOW_MS = 15 * 60_000;
const MAX_FAILS = 10;

const storedInDb = () => catalogSource() === "db";

const memFails = new Map<string, { count: number; firstAt: number }>();
const memRevoked = new Map<string, number>();

/** IP klien dari header proxy (Vercel mengisi x-forwarded-for). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

/** Sisa waktu lockout dalam ms (0 = boleh mencoba). */
export async function loginLockRemaining(ip: string): Promise<number> {
  const now = Date.now();
  let rec: { count: number; firstAt: number } | undefined;
  if (storedInDb()) {
    const res = await (await db()).execute({
      sql: `select count, first_at from admin_login_failures where ip = ?`,
      args: [ip],
    });
    const r = res.rows[0];
    if (r) rec = { count: Number(r.count), firstAt: Number(r.first_at) };
  } else {
    rec = memFails.get(ip);
  }
  if (!rec || now - rec.firstAt >= WINDOW_MS || rec.count < MAX_FAILS) return 0;
  return rec.firstAt + WINDOW_MS - now;
}

export async function recordLoginFailure(ip: string): Promise<void> {
  const now = Date.now();
  if (storedInDb()) {
    // jendela baru kalau yang lama sudah lewat, selain itu tambah hitungan
    await (await db()).execute({
      sql: `insert into admin_login_failures (ip, count, first_at) values (?, 1, ?)
            on conflict(ip) do update set
              count    = case when ? - first_at >= ? then 1 else count + 1 end,
              first_at = case when ? - first_at >= ? then ? else first_at end`,
      args: [ip, now, now, WINDOW_MS, now, WINDOW_MS, now],
    });
    return;
  }
  const rec = memFails.get(ip);
  if (!rec || now - rec.firstAt >= WINDOW_MS) memFails.set(ip, { count: 1, firstAt: now });
  else rec.count += 1;
}

export async function clearLoginFailures(ip: string): Promise<void> {
  if (storedInDb()) {
    await (await db()).execute({
      sql: `delete from admin_login_failures where ip = ?`,
      args: [ip],
    });
  } else {
    memFails.delete(ip);
  }
}

/** Bagian token yang disimpan saat dicabut (signature + exp). */
function tokenParts(token: string): { sig: string; exp: number } | null {
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const exp = Number(token.slice(0, dot));
  return Number.isFinite(exp) ? { sig: token.slice(dot + 1), exp } : null;
}

export async function revokeSession(token: string | undefined): Promise<void> {
  const t = token && tokenParts(token);
  if (!t) return;
  if (storedInDb()) {
    const c = await db();
    await c.batch(
      [
        { sql: `delete from admin_revoked where expires_at < ?`, args: [Date.now()] },
        {
          sql: `insert or ignore into admin_revoked (sig, expires_at) values (?, ?)`,
          args: [t.sig, t.exp],
        },
      ],
      "write",
    );
  } else {
    memRevoked.set(t.sig, t.exp);
  }
}

export async function isSessionRevoked(token: string): Promise<boolean> {
  const t = tokenParts(token);
  if (!t) return true;
  if (storedInDb()) {
    const res = await (await db()).execute({
      sql: `select 1 from admin_revoked where sig = ? limit 1`,
      args: [t.sig],
    });
    return res.rows.length > 0;
  }
  return memRevoked.has(t.sig);
}
