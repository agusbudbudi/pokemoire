"use client";

import { SORT_LABEL } from "@/lib/catalog/labels";
import { Select } from "@/components/ui/Select";
import { useCatalogParams } from "./useCatalogParams";

const SORT_OPTIONS = Object.entries(SORT_LABEL).map(([value, label]) => ({
  value,
  label,
}));

const seg = (on: boolean) =>
  `cursor-pointer px-4 py-2.5 text-sm font-semibold ${on ? "bg-ink text-paper" : "bg-transparent text-ink hover:text-rust"}`;

export function CatalogToolbar() {
  const { get, set } = useCatalogParams();
  const sort = get("sort") || "lot";
  const view = get("view") === "ledger" ? "ledger" : "grid";

  return (
    <div className="flex flex-wrap items-center gap-3 sm:gap-5">
      <Select
        label="URUTKAN"
        value={sort}
        options={SORT_OPTIONS}
        onChange={(v) => set("sort", v === "lot" ? null : v)}
      />
      <div
        role="group"
        aria-label="Tampilan"
        className="flex rounded-[2px] border-[1.5px] border-ink"
      >
        <button
          type="button"
          aria-pressed={view === "grid"}
          onClick={() => set("view", null)}
          className={seg(view === "grid")}
        >
          Grid
        </button>
        <button
          type="button"
          aria-pressed={view === "ledger"}
          onClick={() => set("view", "ledger")}
          className={seg(view === "ledger")}
        >
          Ledger
        </button>
      </div>
    </div>
  );
}

export function CatalogToolbarFallback() {
  return <div className="h-[46px] w-[300px] max-w-full" aria-hidden="true" />;
}
