"use client";

import { useEffect, useState } from "react";
import { useCatalogParams } from "./useCatalogParams";

function SearchIcon() {
  return (
    <svg
      width="18"
      height="18"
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

const shell =
  "flex max-w-[520px] flex-[1_1_320px] items-center gap-2.5 border-b-[1.5px] border-ink py-3 text-ink focus-within:border-rust";
const inputCls =
  "min-w-0 flex-1 border-0 bg-transparent text-base text-ink outline-none placeholder:text-muted";
const PLACEHOLDER = "Cari nama kartu, set, nomor lot...";

/** Kolom cari di header katalog. Mengetik = filter langsung (debounce). */
export function SearchBox() {
  const { get, set } = useCatalogParams();
  const urlQ = get("q");
  const [value, setValue] = useState(urlQ);
  const [seenUrlQ, setSeenUrlQ] = useState(urlQ);
  const [sent, setSent] = useState<string | null>(null);

  // URL berubah dari luar (mis. tombol hapus filter) -> ikutkan ke input.
  // Perubahan yang berasal dari ketikan sendiri diabaikan agar tidak menimpa ketikan terbaru.
  if (urlQ !== seenUrlQ) {
    setSeenUrlQ(urlQ);
    if (urlQ !== sent) setValue(urlQ);
  }

  const submit = (v: string) => {
    setSent(v);
    set("q", v || null);
  };

  useEffect(() => {
    const v = value.trim();
    if (v === urlQ) return;
    const t = setTimeout(() => submit(v), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <form
      role="search"
      className={shell}
      onSubmit={(e) => (e.preventDefault(), submit(value.trim()))}
    >
      <SearchIcon />
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={PLACEHOLDER}
        aria-label="Cari kartu"
        className={inputCls}
      />
    </form>
  );
}

export function SearchBoxFallback() {
  return (
    <div className={shell}>
      <SearchIcon />
      <input
        type="search"
        disabled
        placeholder={PLACEHOLDER}
        aria-label="Cari kartu"
        className={inputCls}
      />
    </div>
  );
}
