"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { PARAM } from "@/lib/catalog/query";

const PLACEHOLDER = "Cari kartu, set, nomor lot...";

function SearchIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

/**
 * Logika cari bersama:
 * - di /katalog: hasil tersaring langsung saat mengetik (debounce), filter lain di URL dipertahankan
 * - di halaman lain: Enter -> buka /katalog?q=...
 */
function useHeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const onCatalog = pathname === "/katalog";
  const urlQ = onCatalog ? (sp.get(PARAM.q) ?? "") : "";
  const [value, setValue] = useState(urlQ);
  const [seen, setSeen] = useState(urlQ);
  const [sent, setSent] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  // URL berubah dari luar (mis. hapus filter / pindah halaman) -> ikutkan ke input,
  // kecuali perubahan itu berasal dari ketikan sendiri.
  if (urlQ !== seen) {
    setSeen(urlQ);
    if (urlQ !== sent) setValue(urlQ);
  }

  const apply = (raw: string) => {
    const q = raw.trim();
    setSent(q);
    if (onCatalog) {
      const next = new URLSearchParams(sp.toString());
      if (q) next.set(PARAM.q, q);
      else next.delete(PARAM.q);
      next.delete(PARAM.page);
      const qs = next.toString();
      startTransition(() =>
        router.replace(qs ? `/katalog?${qs}` : "/katalog", { scroll: false }),
      );
    } else {
      router.push(
        q ? `/katalog?${PARAM.q}=${encodeURIComponent(q)}` : "/katalog",
      );
    }
  };

  // filter langsung hanya di halaman katalog
  useEffect(() => {
    if (!onCatalog || value.trim() === urlQ) return;
    const t = setTimeout(() => apply(value), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, onCatalog]);

  return { value, setValue, apply };
}

/** Kolom cari sebaris di header (layar lebar, xl+). */
export function HeaderSearch() {
  const { value, setValue, apply } = useHeaderSearch();
  return (
    <form
      role="search"
      onSubmit={(e) => (e.preventDefault(), apply(value))}
      className="hdr-search hidden w-[220px] items-center gap-2 border-b-[1.5px] border-ink py-2 text-ink focus-within:border-rust xl:flex"
    >
      <SearchIcon />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={PLACEHOLDER}
        aria-label="Cari kartu"
        className="min-w-0 flex-1 border-0 bg-transparent text-sm outline-none placeholder:text-muted"
      />
    </form>
  );
}

/** Tombol ikon + panel cari selebar layar di bawah header (di bawah xl). */
export function HeaderSearchToggle() {
  const { value, setValue, apply } = useHeaderSearch();
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="header-search-panel"
        aria-label={open ? "Tutup pencarian" : "Cari kartu"}
        onClick={() => setOpen((o) => !o)}
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-cream text-ink transition-shadow hover:shadow-[3px_3px_0_var(--color-ink)]"
      >
        <SearchIcon />
      </button>
      {open && (
        <form
          id="header-search-panel"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            apply(value);
            setOpen(false);
          }}
          onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
          className="absolute inset-x-0 top-full z-10 border-b-[1.5px] border-ink bg-paper px-4 py-3 shadow-[0_12px_24px_rgba(22,24,43,.12)] sm:px-8"
        >
          <label className="mx-auto flex max-w-[1280px] items-center gap-3 border-b-[1.5px] border-ink py-2 text-ink focus-within:border-rust">
            <SearchIcon />
            <input
              ref={inputRef}
              type="search"
              enterKeyHint="search"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={PLACEHOLDER}
              aria-label="Cari kartu"
              className="min-w-0 flex-1 border-0 bg-transparent text-base outline-none placeholder:text-muted"
            />
          </label>
        </form>
      )}
    </div>
  );
}

/** Fallback statis selama search params belum tersedia (prerender). */
export function HeaderSearchFallback() {
  return (
    <>
      <div className="hdr-search hidden w-[220px] items-center gap-2 border-b-[1.5px] border-ink py-2 text-ink xl:flex">
        <SearchIcon />
        <span className="text-sm text-muted">{PLACEHOLDER}</span>
      </div>
      <span className="flex h-11 w-11 items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-cream text-ink xl:hidden">
        <SearchIcon />
      </span>
    </>
  );
}
