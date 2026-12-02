/**
 * Mode akses admin panel. Tanpa import server-only supaya bisa dipakai Proxy.
 *
 * - password : wajib login dengan ADMIN_PASSWORD. Otomatis aktif kalau
 *              ADMIN_PASSWORD di-set (kecuali ADMIN_AUTH memaksa mode lain).
 * - none     : tanpa login, siapa pun yang tahu URL /admin bisa masuk.
 *              Default saat `next dev` tanpa ADMIN_PASSWORD.
 * - disabled : /admin mengembalikan 404. Default saat production tanpa
 *              ADMIN_PASSWORD, supaya admin tidak pernah terbuka tanpa sengaja.
 *
 * ADMIN_AUTH=password tanpa ADMIN_PASSWORD diperlakukan sebagai disabled.
 */
export type AdminAuthMode = "password" | "none" | "disabled";

export function adminAuthMode(): AdminAuthMode {
  const hasPassword = !!process.env.ADMIN_PASSWORD;
  const v = process.env.ADMIN_AUTH;
  if (v === "none" || v === "disabled") return v;
  if (v === "password") return hasPassword ? "password" : "disabled";
  if (hasPassword) return "password";
  return process.env.NODE_ENV === "production" ? "disabled" : "none";
}

export const ADMIN_LOGIN_PATH = "/admin/masuk";
