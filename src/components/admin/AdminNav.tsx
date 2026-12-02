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

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <>
      {GROUPS.map((group, gi) => (
        <div
          key={gi}
          className="flex gap-1 md:block md:space-y-1 md:border-t md:border-mist md:pt-2 md:first:border-t-0 md:first:pt-0"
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
