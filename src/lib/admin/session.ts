/**
 * Sesi admin berbasis cookie bertanda tangan HMAC-SHA256.
 * Tanpa import server-only & hanya Web Crypto, supaya bisa dipakai Proxy
 * maupun Server Components / Server Actions.
 *
 * Isi cookie: `<expiresAtMs>.<signature base64url>`.
 * Kunci tanda tangan: ADMIN_SESSION_SECRET, atau ADMIN_PASSWORD kalau secret
 * tidak di-set. Akibatnya mengganti password otomatis mengeluarkan semua sesi.
 */

export const ADMIN_SESSION_COOKIE = "pm_admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari (detik)

const encoder = new TextEncoder();

export function adminPassword(): string | undefined {
  const v = process.env.ADMIN_PASSWORD;
  return v && v.length > 0 ? v : undefined;
}

function signingSecret(): string | undefined {
  return process.env.ADMIN_SESSION_SECRET || adminPassword();
}

function toBase64Url(buf: ArrayBuffer): string {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return toBase64Url(
    await crypto.subtle.sign("HMAC", key, encoder.encode(`admin:${data}`)),
  );
}

/** Bandingkan string tanpa bocor lewat waktu eksekusi (panjang boleh beda). */
async function safeEqual(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  const va = new Uint8Array(ha);
  const vb = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < va.length; i++) diff |= va[i] ^ vb[i];
  return diff === 0;
}

export async function checkAdminPassword(input: string): Promise<boolean> {
  const pwd = adminPassword();
  if (!pwd) return false;
  return safeEqual(input, pwd);
}

export async function createSessionToken(): Promise<string> {
  const secret = signingSecret();
  if (!secret) throw new Error("ADMIN_PASSWORD belum di-set");
  const exp = String(Date.now() + ADMIN_SESSION_MAX_AGE * 1000);
  return `${exp}.${await hmac(secret, exp)}`;
}

export async function verifySessionToken(
  token: string | undefined,
): Promise<boolean> {
  const secret = signingSecret();
  if (!secret || !token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(exp) || Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(secret, exp));
}
