import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ADMIN_LOGIN_PATH, adminAuthMode } from "./mode";
import { isSessionRevoked } from "./security";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "./session";

export interface AdminUser {
  id: string;
  name: string;
  role: "owner" | "staff";
}

/** Pengguna saat ADMIN_AUTH=none (tanpa login). */
const OPEN_ACCESS_ADMIN: AdminUser = {
  id: "open-access",
  name: "Admin",
  role: "owner",
};

/** Satu password bersama = satu akun owner. */
const PASSWORD_ADMIN: AdminUser = {
  id: "password",
  name: "Admin",
  role: "owner",
};

/**
 * Admin yang sedang mengakses, atau null.
 * Semua halaman dan Server Action admin lewat fungsi ini.
 */
export async function getAdmin(): Promise<AdminUser | null> {
  // request-time: data admin tidak boleh ikut dibekukan ke static shell
  await connection();
  switch (adminAuthMode()) {
    case "none":
      return OPEN_ACCESS_ADMIN;
    case "disabled":
      return null;
    case "password": {
      const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
      if (!token || !(await verifySessionToken(token))) return null;
      // token yang sudah logout tetap bertanda tangan valid, jadi cek daftar cabut
      return (await isSessionRevoked(token)) ? null : PASSWORD_ADMIN;
    }
  }
}

/** Wajib dipanggil di awal setiap halaman admin dan setiap Server Action admin. */
export async function requireAdmin(): Promise<AdminUser> {
  if (adminAuthMode() === "disabled") notFound();
  const admin = await getAdmin();
  if (!admin) redirect(ADMIN_LOGIN_PATH);
  return admin;
}
