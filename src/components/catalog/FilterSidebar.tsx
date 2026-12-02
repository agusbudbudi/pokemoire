"use client";

import { useState } from "react";
import {
  CATEGORY_LABEL,
  CONDITION_FILTER_LABEL,
  ENERGY,
  ERA_LABEL,
  PRICE_BUCKETS,
} from "@/lib/catalog/labels";
import type { MultiFilterKey } from "@/lib/catalog/query";
import type { Facets } from "@/lib/catalog/types";
import { useCatalogParams } from "./useCatalogParams";

type Group = {
  key: MultiFilterKey;
  title: string;
  options: { value: string; label: string; dot?: string }[];
};

const GROUPS: Group[] = [
  {
    key: "era",
    title: "ERA",
    options: Object.entries(ERA_LABEL).map(([value, label]) => ({
      value,
      label,
    })),
  },
  {
    key: "category",
    title: "KATEGORI",
    options: Object.entries(CATEGORY_LABEL).map(([value, label]) => ({
      value,
      label,
    })),
  },
  {
    key: "type",
    title: "TIPE ENERGI",
    options: Object.entries(ENERGY).map(([value, e]) => ({
      value,
      label: e.label,
      dot: e.color,
    })),
  },
  {
    key: "condition",
    title: "KONDISI",
    options: Object.entries(CONDITION_FILTER_LABEL).map(([value, label]) => ({
      value,
      label,
    })),
  },
  {
    key: "price",
    title: "HARGA",
    options: Object.entries(PRICE_BUCKETS).map(([value, b]) => ({
      value,
      label: b.label,
    })),
  },
];

export function FilterSidebar({ facets }: { facets?: Facets }) {
  const { getList, toggle, reset, pending } = useCatalogParams();
  const [open, setOpen] = useState(false);
  const activeCount = GROUPS.reduce((n, g) => n + getList(g.key).length, 0);

  return (
    <aside
      aria-label="Filter katalog"
      // lg+: sidebar pasti sebaris dengan hasil -> sticky di bawah header (73.5px) dan scroll sendiri.
      // Di bawah lg flex bisa wrap, sticky di sana akan menimpa grid hasil.
      className="w-full md:w-auto md:max-w-[260px] md:flex-[1_1_220px] lg:sticky lg:top-[104px] lg:max-h-[calc(100dvh-128px)] lg:overflow-y-auto lg:overscroll-contain lg:pr-2 lg:[scrollbar-width:thin]"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="filter-groups"
        onClick={() => setOpen((o) => !o)}
        className="flex min-h-[44px] w-full cursor-pointer items-center justify-between border-[1.5px] border-ink px-4 font-mono text-xs tracking-[2px] md:hidden"
      >
        FILTER{activeCount ? ` (${activeCount})` : ""}
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      <div
        id="filter-groups"
        aria-busy={pending}
        data-pending={pending}
        className={`${open ? "flex" : "hidden"} mt-6 flex-col gap-8 transition-opacity data-[pending=true]:opacity-60 md:mt-0 md:flex`}
      >
        {GROUPS.map((g) => {
          const active = getList(g.key);
          return (
            <fieldset key={g.key} className="flex flex-col gap-1">
              <legend className="mb-1 w-full border-b border-ink pb-2.5 font-mono text-xs tracking-[2px]">
                {g.title}
              </legend>
              {g.options.map((o) => {
                const on = active.includes(o.value);
                const n = facets?.[g.key]?.[o.value];
                // opsi kosong tidak bisa dipilih (kecuali sedang aktif, supaya bisa dilepas)
                const empty = n === 0 && !on;
                return (
                  <button
                    key={o.value}
                    type="button"
                    onClick={() => toggle(g.key, o.value)}
                    aria-pressed={on}
                    disabled={empty}
                    aria-label={
                      n === undefined ? undefined : `${o.label}, ${n} lot`
                    }
                    className="flex min-h-[40px] cursor-pointer items-center gap-3 py-2 text-left text-base text-ink hover:text-rust disabled:cursor-default disabled:text-muted/60 disabled:hover:text-muted/60"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-4 w-4 flex-none border-[1.5px] border-ink ${on ? "bg-ink shadow-[inset_0_0_0_3px_var(--color-paper)]" : ""}`}
                    />
                    <span className="flex-1">{o.label}</span>
                    {o.dot && (
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-full ${empty ? "opacity-30" : ""}`}
                        style={{ background: o.dot }}
                      />
                    )}
                    {n !== undefined && (
                      <span
                        aria-hidden="true"
                        className="w-6 text-right font-mono text-xs text-muted"
                      >
                        {n}
                      </span>
                    )}
                  </button>
                );
              })}
            </fieldset>
          );
        })}
        <button
          type="button"
          onClick={reset}
          className="cursor-pointer self-start py-2 font-hand text-2xl text-rust hover:text-ink"
        >
          hapus semua filter ×
        </button>
      </div>
    </aside>
  );
}

export function FilterSidebarSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="w-full md:w-auto md:max-w-[260px] md:flex-[1_1_220px]"
    >
      <div className="h-11 border-[1.5px] border-ink/30 md:hidden" />
      <div className="hidden flex-col gap-8 md:flex">
        {[2, 3, 6, 4].map((n, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="h-3 w-20 bg-sand" />
            <div className="h-px bg-ink/40" />
            {Array.from({ length: n }, (_, j) => (
              <div key={j} className="h-4 w-3/4 bg-sand" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
