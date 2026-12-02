import Link from "next/link";
import { LotCard, LotRow } from "@/components/lot/LotCard";
import { waLink } from "@/config/site";
import { listCards } from "@/lib/catalog";
import { PARAM, parseCatalogQuery, toSearchParams } from "@/lib/catalog/query";
import { Illustration } from "@/components/ui/Illustration";

type RawParams = Record<string, string | string[] | undefined>;

export async function CatalogResults({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const raw = await searchParams;
  const query = parseCatalogQuery(raw);
  const view = raw[PARAM.view] === "ledger" ? "ledger" : "grid";
  const { items, total, page, pageSize } = await listCards(query);
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const pageHref = (p: number) => {
    const sp = toSearchParams({ ...query, page: p });
    if (view === "ledger") sp.set(PARAM.view, "ledger");
    const s = sp.toString();
    return s ? `/katalog?${s}` : "/katalog";
  };

  return (
    <>
      <p className="mb-6 font-mono text-[13px]" aria-live="polite">
        {String(total).padStart(2, "0")} LOT DITEMUKAN
      </p>

      {total === 0 ? (
        <div className="flex flex-col items-center border-[1.5px] border-dashed border-ink px-6 py-12 text-center">
          <Illustration name="chest" width={180} className="mb-4" />
          <span className="mb-2 block font-serif text-[28px]">
            Belum ada lot yang cocok.
          </span>
          <a
            href={waLink("Halo Pokémoire, saya cari kartu: ")}
            target="_blank"
            rel="noopener"
          >
            Minta admin carikan lewat WhatsApp
          </a>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] sm:gap-x-7 sm:gap-y-11">
          {items.map((card) => (
            <LotCard key={card.id} card={card} />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto border-t-[1.5px] border-ink">
          {items.map((card) => (
            <LotRow key={card.id} card={card} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav
          aria-label="Halaman"
          className="mt-12 flex items-center justify-between font-mono text-sm"
        >
          {page > 1 ? (
            <Link href={pageHref(page - 1)}>← SEBELUMNYA</Link>
          ) : (
            <span />
          )}
          <span>
            {page} / {pages}
          </span>
          {page < pages ? (
            <Link href={pageHref(page + 1)}>BERIKUTNYA →</Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

export function CatalogResultsSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="mb-6 h-4 w-40 bg-sand" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] sm:gap-x-7 sm:gap-y-11">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex flex-col gap-2.5">
            <div className="aspect-[63/88] animate-pulse border-[1.5px] border-ink/30 bg-sand" />
            <div className="h-3 w-full bg-sand" />
            <div className="h-6 w-3/4 bg-sand" />
          </div>
        ))}
      </div>
    </div>
  );
}
