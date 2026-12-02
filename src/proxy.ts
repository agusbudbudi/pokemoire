import { type NextRequest, NextResponse } from "next/server";
import { adminGate } from "@/lib/admin/gate";
import { isPublicSlug } from "@/lib/catalog/slug-index";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return await adminGate(request);
  }
  return lotExists(request);
}

/**
 * Halaman detail lot di-stream (Cache Components), jadi notFound() di dalam
 * halaman tidak bisa lagi mengubah status HTTP. Proxy mengecek slug lebih dulu
 * dan mengembalikan 404 sungguhan untuk lot yang tidak ada / masih draft.
 */
async function lotExists(request: NextRequest) {
  let slug: string;
  try {
    slug = decodeURIComponent(request.nextUrl.pathname.split("/")[2] ?? "");
  } catch {
    slug = ""; // percent-encoding rusak (mis. /katalog/%ZZ) = pasti tidak ada
  }
  // null = sumber data gagal: teruskan, halaman yang menangani not-found
  if (slug && (await isPublicSlug(slug)) !== false) return NextResponse.next();

  // Rewrite ke path tanpa route: Next menyajikan app/not-found.tsx dengan status 404 asli.
  return NextResponse.rewrite(new URL("/_lot-tidak-ditemukan", request.url));
}

export const config = {
  matcher: ["/katalog/:slug", "/admin", "/admin/:path*"],
};
