"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** list: true = halaman detail /href/[id] ikut menandai item ini aktif. */
const GROUPS = [
  [{ href: "/admin", label: "Ringkasan" }],
  [
    { href: "/admin/lot", label: "Daftar lot", list: true },
    { href: "/admin/lot/baru", label: "Tambah lot" },
  ],
  [
    { href: "/admin/event", label: "Daftar event", list: true },
    { href: "/admin/event/baru", label: "Tambah event" },
  ],
] as const;

function isActive(
  item: { href: string; list?: boolean },
  pathname: string | null,
) {
  if (!pathname) return false;
  if (pathname === item.href) return true;
  // /admin/lot/[id] → "Daftar lot", tapi bukan /admin/lot/baru
  return (
    !!item.list &&
    pathname.startsWith(`${item.href}/`) &&
    pathname !== `${item.href}/baru`
  );
}

/* ---------- desktop: sidebar ---------- */

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <>
      {GROUPS.map((group, gi) => (
        <div
          key={gi}
          className="space-y-1 border-t border-mist pt-2 first:border-t-0 first:pt-0"
        >
          {group.map((item) => {
            const active = isActive(item, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`block rounded-[2px] px-3 py-2 text-[15px] whitespace-nowrap no-underline ${
                  active ? "bg-ink text-paper hover:text-gold" : "hover:bg-sand"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

export function AdminNav() {
  return <NavLinks pathname={usePathname()} />;
}

/** Fallback statis selama pathname belum diketahui (route dengan param dinamis). */
export function AdminNavFallback() {
  return <NavLinks pathname={null} />;
}

/* ---------- mobile: tab bar bawah ---------- */

const TABS = [
  { href: "/admin", label: "Ringkasan", icon: "▦", match: (p: string) => p === "/admin" },
  { href: "/admin/lot", label: "Lot", icon: "◫", match: (p: string) => p.startsWith("/admin/lot") },
  { href: "/admin/event", label: "Event", icon: "◷", match: (p: string) => p.startsWith("/admin/event") },
] as const;

/** Halaman form (tambah/edit) punya bar aksi sendiri di bawah: tab bar disembunyikan. */
const isFormPage = (p: string) => /^\/admin\/(lot|event)\/[^/]+$/.test(p);

function TabBar({ pathname }: { pathname: string | null }) {
  if (pathname && isFormPage(pathname)) return null;
  return (
    <nav
      aria-label="Admin"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t-[1.5px] border-ink bg-parchment pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {TABS.map((t) => {
        const active = !!pathname && t.match(pathname);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs no-underline ${
              active ? "bg-ink text-paper" : "text-ink"
            }`}
          >
            <span aria-hidden className="text-base leading-none">
              {t.icon}
            </span>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminTabBar() {
  return <TabBar pathname={usePathname()} />;
}

/** Shell statis: jangan tampilkan bar sebelum path diketahui (bisa jadi halaman form). */
export function AdminTabBarFallback() {
  return null;
}
