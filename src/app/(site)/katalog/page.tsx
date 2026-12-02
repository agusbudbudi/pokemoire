import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo/meta";
import Link from "next/link";
import { Suspense } from "react";
import {
  CatalogResults,
  CatalogResultsSkeleton,
} from "@/components/catalog/CatalogResults";
import {
  CatalogToolbar,
  CatalogToolbarFallback,
} from "@/components/catalog/CatalogToolbar";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { FilterSidebarSkeleton } from "@/components/catalog/FilterSidebar";

// semua kombinasi filter menunjuk ke /katalog sebagai URL utama
export const metadata: Metadata = pageMeta({
  title: "Katalog",
  description:
    "Telusuri lot kartu Pokémon original: vintage, holo, graded, dan sealed. Saring per era, tipe, kondisi, dan harga.",
  path: "/katalog",
});

export default function KatalogPage(props: PageProps<"/katalog">) {
  return (
    <main className="mx-auto max-w-[1280px] px-4 pt-12 pb-24 sm:px-8">
      <div className="mb-3 font-mono text-xs tracking-[2px] text-rust">
        <Link href="/" className="text-inherit">
          BERANDA
        </Link>{" "}
        / KATALOG
      </div>
      <h1 className="font-serif text-[clamp(52px,7vw,76px)] leading-[0.95] font-normal tracking-[-2px]">
        Katalog <i className="text-ochre">lot</i>
      </h1>

      <div className="mt-8 flex flex-wrap items-end gap-6 border-b-[1.5px] border-ink pb-6">
        <Suspense fallback={<CatalogToolbarFallback />}>
          <CatalogToolbar />
        </Suspense>
      </div>

      <div className="flex flex-wrap items-start gap-12 pt-9">
        <Suspense fallback={<FilterSidebarSkeleton />}>
          <CatalogFilters searchParams={props.searchParams} />
        </Suspense>
        <section aria-label="Hasil" className="min-w-0 flex-[999_1_560px]">
          <Suspense fallback={<CatalogResultsSkeleton />}>
            <CatalogResults searchParams={props.searchParams} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
