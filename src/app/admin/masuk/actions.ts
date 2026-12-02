"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_LOGIN_PATH, adminAuthMode } from "@/lib/admin/mode";
import {
  clearLoginFailures,
  clientIp,
  loginLockRemaining,
  recordLoginFailure,
  revokeSession,
} from "@/lib/admin/security";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  checkAdminPassword,
  createSessionToken,
} from "@/lib/admin/session";

export interface LoginState {
  error?: string;
}

/** Hanya izinkan redirect balik ke dalam /admin (cegah open redirect). */
function safeNext(raw: FormDataEntryValue | null): string {
  const v = typeof raw === "string" ? raw : "";
  if (
    (v === "/admin" || v.startsWith("/admin/") || v.startsWith("/admin?")) &&
    !v.startsWith(ADMIN_LOGIN_PATH)
  ) {
    return v;
  }
  return "/admin";
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  if (adminAuthMode() !== "password") {
    return { error: "Login password tidak aktif di server ini." };
  }

  const ip = await clientIp();
  const locked = await loginLockRemaining(ip);
  if (locked > 0) {
    const menit = Math.ceil(locked / 60_000);
    return {
      error: `Terlalu banyak percobaan gagal. Coba lagi dalam ${menit} menit.`,
    };
  }

  const password = formData.get("password");
  if (typeof password !== "string" || !(await checkAdminPassword(password))) {
    await recordLoginFailure(ip);
    // perlambat tebakan beruntun
    await new Promise((r) => setTimeout(r, 800));
    return { error: "Password salah." };
  }
  await clearLoginFailures(ip);

  (await cookies()).set(ADMIN_SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  });
  redirect(safeNext(formData.get("next")));
}

export async function logout(): Promise<void> {
  const jar = await cookies();
  // cabut token di server: cookie yang sempat tersalin tidak bisa dipakai lagi
  await revokeSession(jar.get(ADMIN_SESSION_COOKIE)?.value);
  jar.delete({ name: ADMIN_SESSION_COOKIE, path: "/" });
  redirect(ADMIN_LOGIN_PATH);
}
