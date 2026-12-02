"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NAV_ITEMS, type NavItem } from "./nav";

function isActive(item: NavItem, pathname: string | null) {
  return item.match ? item.match(pathname ?? "") : false;
}

const linkCls = (active: boolean) =>
  `hdr-link relative py-2 no-underline ${active ? "text-rust after:absolute after:inset-x-0 after:-bottom-0.5 after:h-[2px] after:bg-rust" : ""}`;

/** Nav desktop dengan penanda halaman aktif. */
export function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Utama"
      className="hidden items-center gap-8 text-[15px] font-medium md:flex"
    >
      {NAV_ITEMS.map((n) => {
        const active = isActive(n, pathname);
        return (
          <Link
            key={n.label}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={linkCls(active)}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Fallback statis selama pathname belum diketahui (route dengan param dinamis). */
export function DesktopNavFallback() {
  return (
    <nav
      aria-label="Utama"
      className="hidden items-center gap-8 text-[15px] font-medium md:flex"
    >
      {NAV_ITEMS.map((n) => (
        <Link key={n.label} href={n.href} className={linkCls(false)}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

/** Tombol menu + panel nav untuk layar < md. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? "Tutup menu" : "Buka menu"}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-cream"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Utama"
          className="absolute inset-x-0 top-full border-b-[1.5px] border-ink bg-paper px-4 pb-4 shadow-[0_12px_24px_rgba(22,24,43,.12)]"
        >
          <ul className="flex flex-col">
            {NAV_ITEMS.map((n) => (
              <li key={n.label}>
                <Link
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[52px] items-center justify-between border-b border-ink/20 font-serif text-2xl no-underline"
                >
                  {n.label}
                  <span aria-hidden="true" className="text-lg">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/katalog"
            onClick={() => setOpen(false)}
            className="mt-4 flex min-h-[48px] items-center justify-center rounded-[2px] bg-ink font-semibold text-paper no-underline hover:text-gold"
          >
            Buka Katalog →
          </Link>
        </nav>
      )}
    </div>
  );
}
