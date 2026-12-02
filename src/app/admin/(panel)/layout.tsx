import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import {
  AdminNav,
  AdminNavFallback,
  AdminTabBar,
  AdminTabBarFallback,
} from "@/components/admin/AdminNav";
import { site } from "@/config/site";
import { catalogSource } from "@/lib/catalog/source";
import { adminAuthMode } from "@/lib/admin/mode";
import { logout } from "@/app/admin/masuk/actions";
import { refreshSiteCache } from "@/app/admin/cache-actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: `%s · Admin ${site.name}` },
  robots: { index: false, follow: false },
};

const SOURCE_NOTE = {
  static: {
    label: "static · read-only",
    hint: "Data dari src/data/cards.json. Set CATALOG_SOURCE=db (Turso) atau local untuk mengedit dari sini.",
  },
  local: {
    label: "local · file JSON",
    hint: "Perubahan disimpan ke data/catalog.json dan langsung tampil di situs.",
  },
  db: {
    label: "db · Turso",
    hint: "Perubahan disimpan ke database Turso dan langsung tampil di situs.",
  },
  api: {
    label: "api · backend",
    hint: "Perubahan dikirim ke CATALOG_API_URL.",
  },
} as const;

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  const source = SOURCE_NOTE[catalogSource()];
  return (
    <div className="min-h-screen md:grid md:grid-cols-[232px_1fr]">
      {/* mobile: bar atas ringkas (sticky). desktop: sidebar penuh. */}
      <aside className="sticky top-0 z-30 border-b-[1.5px] border-ink bg-parchment md:h-screen md:border-r-[1.5px] md:border-b-0">
        <div className="flex items-center justify-between gap-3 px-4 py-2 md:block md:px-5 md:py-6">
          <Link href="/admin" className="flex items-center gap-2 no-underline">
            <Image
              src="/brand/logo-transparent.png"
              alt={site.name}
              width={471}
              height={372}
              className="h-8 w-auto md:h-10"
            />
            <span className="font-mono text-[11px] tracking-[2px] text-rust">
              ADMIN
            </span>
          </Link>
          <div className="flex items-center md:mt-4 md:block">
            <Link
              href="/"
              className="px-2 py-2.5 font-mono text-[11px] tracking-[1.5px] md:p-0"
            >
              <span className="md:hidden">SITUS ↗</span>
              <span className="hidden md:inline">LIHAT SITUS ↗</span>
            </Link>
            <form action={refreshSiteCache} className="md:hidden">
              <button
                type="submit"
                aria-label="Segarkan cache situs"
                title="Segarkan cache situs"
                className="cursor-pointer px-2 py-2 text-lg leading-none"
              >
                ↻
              </button>
            </form>
            {adminAuthMode() === "password" && (
              <form action={logout} className="md:hidden">
                <button
                  type="submit"
                  className="cursor-pointer py-2.5 pl-2 font-mono text-[11px] tracking-[1.5px] text-rust"
                >
                  KELUAR
                </button>
              </form>
            )}
          </div>
        </div>
        <nav aria-label="Admin" className="hidden space-y-1 px-3 md:block">
          <Suspense fallback={<AdminNavFallback />}>
            <AdminNav />
          </Suspense>
        </nav>
        <dl className="hidden space-y-3 px-5 pt-8 font-mono text-[11px] leading-snug text-muted md:block">
          <div>
            <dt className="tracking-[1.5px] text-ink">SUMBER DATA</dt>
            <dd>{source.label}</dd>
          </div>
          <div>
            <dt className="tracking-[1.5px] text-ink">AKSES</dt>
            <dd>
              {adminAuthMode() === "none"
                ? "Tanpa login (ADMIN_AUTH=none)"
                : "Login password"}
            </dd>
          </div>
        </dl>
        <form action={refreshSiteCache} className="hidden px-5 pt-6 md:block">
          <button
            type="submit"
            title="Tampilkan perubahan yang dibuat di luar admin (script, dashboard Turso)"
            className="cursor-pointer font-mono text-[11px] tracking-[1.5px] text-ink hover:underline"
          >
            ↻ SEGARKAN CACHE SITUS
          </button>
        </form>
        {adminAuthMode() === "password" && (
          <form action={logout} className="hidden px-5 pt-6 md:block">
            <button
              type="submit"
              className="cursor-pointer font-mono text-[11px] tracking-[1.5px] text-rust hover:underline"
            >
              KELUAR
            </button>
          </form>
        )}
      </aside>
      <Suspense fallback={<AdminTabBarFallback />}>
        <AdminTabBar />
      </Suspense>

      <div className="min-w-0">
        {catalogSource() === "static" && (
          <p
            role="status"
            className="border-b border-ochre bg-gold/30 px-4 py-2.5 text-sm sm:px-8"
          >
            <strong className="font-semibold">Mode read-only.</strong>{" "}
            {source.hint}
          </p>
        )}
        <main className="mx-auto max-w-[1180px] px-4 pt-8 pb-24 sm:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
