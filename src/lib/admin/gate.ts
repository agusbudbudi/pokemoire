import { type NextRequest, NextResponse } from "next/server";
import { ADMIN_LOGIN_PATH, adminAuthMode } from "./mode";
import { ADMIN_SESSION_COOKIE, verifySessionToken } from "./session";

/**
 * Pemeriksaan awal untuk semua request /admin di Proxy.
 * Pemeriksaan sesungguhnya tetap di requireAdmin() pada tiap halaman & action,
 * karena Server Action bisa dipanggil tanpa melewati matcher halaman.
 */
export async function adminGate(request: NextRequest): Promise<NextResponse> {
  const mode = adminAuthMode();
  if (mode === "disabled") {
    return NextResponse.rewrite(new URL("/_admin-tidak-aktif", request.url));
  }

  if (
    mode === "password" &&
    request.nextUrl.pathname !== ADMIN_LOGIN_PATH &&
    !(await verifySessionToken(request.cookies.get(ADMIN_SESSION_COOKIE)?.value))
  ) {
    const url = new URL(ADMIN_LOGIN_PATH, request.url);
    url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    return withNoIndex(NextResponse.redirect(url));
  }

  return withNoIndex(NextResponse.next());
}

function withNoIndex(res: NextResponse): NextResponse {
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}
