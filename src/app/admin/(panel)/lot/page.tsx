import Link from "next/link";
import { LotThumb } from "@/components/admin/LotThumb";
import { PageHead } from "@/components/admin/PageHead";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { setCardStatus } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { STATUS_LABEL } from "@/lib/admin/form";
import { adminStore } from "@/lib/admin/store";
import { conditionShort, lotCode } from "@/lib/catalog/labels";
import type { Card, LotStatus } from "@/lib/catalog/types";
import { rupiah } from "@/lib/format/currency";

/**
 * Halaman admin: dirender per request di balik login, tidak dirancang untuk
 * navigasi instan. Validasi `instant` (dev) tidak relevan dan gagal karena
 * render validasi tidak membawa cookie sesi (requireAdmin → redirect).
 */
export const instant = false;

export const metadata = { title: "Daftar lot" };

const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

function matches(c: Card, q: string) {
  if (!q) return true;
  const hay = [lotCode(c.lotNumber), c.name, c.setName, c.slug, c.cardNumber]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return hay.includes(q.toLowerCase());
}

export default async function AdminLotList(props: PageProps<"/admin/lot">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const q = one(sp.q);
  const statusParam = one(sp.status);
  const status = Object.hasOwn(STATUS_LABEL, statusParam) ? (statusParam as LotStatus) : "";
  const savedId = one(sp.disimpan);
  const deleted = one(sp.dihapus);

  const store = adminStore();
  const all = await store.list();
  const cards = all
    .filter((c) => (!status || c.status === status) && matches(c, q))
    .sort((a, b) => a.lotNumber - b.lotNumber);
  const saved = savedId ? all.find((c) => c.id === savedId) : undefined;

  const tabHref = (s: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (s) p.set("status", s);
    const qs = p.toString();
    return qs ? `/admin/lot?${qs}` : "/admin/lot";
  };

  return (
    <>
      <PageHead title="Daftar" accent="lot">
        {store.writable && (
          <Link
            href="/admin/lot/baru"
            className="rounded-[2px] bg-ink px-5 py-3 font-semibold text-paper no-underline hover:text-gold"
          >
            + Tambah lot
          </Link>
        )}
      </PageHead>

      {(saved || deleted) && (
        <p
          role="status"
          className="mb-6 rounded-[2px] border-[1.5px] border-[#3E8A4A] bg-bubble px-4 py-3 text-sm"
        >
          {saved ? (
            <>
              <strong>{saved.name}</strong> tersimpan.{" "}
              {saved.status !== "draft" && (
                <Link href={`/katalog/${saved.slug}`}>Lihat di situs ↗</Link>
              )}
            </>
          ) : (
            "Lot dihapus."
          )}
        </p>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b-[1.5px] border-ink pb-4">
        <nav aria-label="Saring status" className="flex flex-wrap gap-1">
          {[["", "Semua"] as const, ...Object.entries(STATUS_LABEL)].map(
            ([value, label]) => {
              const active = status === value;
              const n = value
                ? all.filter((c) => c.status === value).length
                : all.length;
              return (
                <Link
                  key={value || "all"}
                  href={tabHref(value)}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-[2px] px-3 py-1.5 text-sm no-underline ${
                    active
                      ? "bg-ink text-paper hover:text-gold"
                      : "hover:bg-sand"
                  }`}
                >
                  {label}{" "}
                  <span className="font-mono text-xs opacity-70">{n}</span>
                </Link>
              );
            },
          )}
        </nav>
        <form role="search" action="/admin/lot" className="flex w-full gap-2 sm:w-auto">
          {status && <input type="hidden" name="status" value={status} />}
          <label className="sr-only" htmlFor="admin-q">
            Cari lot
          </label>
          <input
            id="admin-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Nama, set, nomor lot…"
            className="min-w-0 flex-1 rounded-[2px] border-[1.5px] border-ink bg-cream px-3 py-2 text-base sm:w-60 sm:flex-none sm:text-sm"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-[2px] border-[1.5px] border-ink px-3 py-2 text-sm font-semibold hover:bg-ink hover:text-paper"
          >
            Cari
          </button>
        </form>
      </div>

      {cards.length === 0 ? (
        <p className="py-16 text-center text-muted">
          Tidak ada lot yang cocok.
        </p>
      ) : (
        <>
        {/* mobile: kartu per lot */}
        <ul className="md:hidden">
          {cards.map((c) => (
            <li
              key={c.id}
              className={`flex items-start gap-3 border-b border-mist py-3 ${c.id === savedId ? "bg-bubble/50" : ""}`}
            >
              <Link href={`/admin/lot/${c.id}`} tabIndex={-1} aria-hidden>
                <LotThumb card={c} />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[11px] tracking-[1px] text-muted">
                    {lotCode(c.lotNumber)}
                  </span>
                  <span className="text-sm font-semibold whitespace-nowrap">
                    {rupiah(c.price)}
                  </span>
                </div>
                <Link
                  href={`/admin/lot/${c.id}`}
                  className="block truncate font-semibold no-underline"
                >
                  {c.name}
                </Link>
                <div className="truncate text-xs text-muted">
                  {c.setName} · {conditionShort(c.condition)} · stok {c.stock}
                </div>
                {(c.heroOrder || c.featured) && (
                  <div className="mt-0.5 font-mono text-[11px]">
                    {c.heroOrder && (
                      <span className="mr-2 text-rust">HERO {c.heroOrder}</span>
                    )}
                    {c.featured && <span className="text-ochre">★ PILIHAN</span>}
                  </div>
                )}
                <div className="mt-2 flex items-center gap-4">
                  {store.writable ? (
                    <StatusSelect
                      key={c.status}
                      id={c.id}
                      status={c.status}
                      label={c.name}
                      options={STATUS_LABEL}
                      action={setCardStatus}
                    />
                  ) : (
                    <StatusBadge status={c.status} />
                  )}
                  <Link href={`/admin/lot/${c.id}`} className="py-1 text-sm">
                    {store.writable ? "Edit" : "Lihat"}
                  </Link>
                  {c.status !== "draft" && (
                    <Link
                      href={`/katalog/${c.slug}`}
                      className="py-1 text-sm text-muted"
                      aria-label={`Buka ${c.name} di situs`}
                    >
                      Situs ↗
                    </Link>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* desktop: tabel */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-ink font-mono text-[11px] tracking-[1.5px] text-muted uppercase">
                <th scope="col" className="py-2 pr-3 font-normal">
                  Lot
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Nama
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Kondisi
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  Harga
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  Stok
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Status
                </th>
                <th scope="col" className="py-2 font-normal">
                  <span className="sr-only">Aksi</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cards.map((c) => (
                <tr
                  key={c.id}
                  className={`border-b border-mist align-middle ${c.id === savedId ? "bg-bubble/50" : ""}`}
                >
                  <td className="py-3 pr-3 font-mono text-xs whitespace-nowrap">
                    {lotCode(c.lotNumber)}
                  </td>
                  <td className="py-3 pr-3">
                    <Link
                      href={`/admin/lot/${c.id}`}
                      className="font-semibold no-underline hover:underline"
                    >
                      {c.name}
                    </Link>
                    <div className="text-xs text-muted">
                      {c.setName} · {c.releaseYear}
                      {c.heroOrder && (
                        <span className="ml-2 font-mono text-rust">
                          HERO {c.heroOrder}
                        </span>
                      )}
                      {c.featured && (
                        <span className="ml-2 font-mono text-ochre">
                          ★ PILIHAN
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs">
                    {conditionShort(c.condition)}
                  </td>
                  <td className="py-3 pr-3 text-right whitespace-nowrap">
                    {rupiah(c.price)}
                  </td>
                  <td className="py-3 pr-3 text-right font-mono text-xs">
                    {c.stock}
                  </td>
                  <td className="py-3 pr-3">
                    {store.writable ? (
                      // key: reset select kalau status berubah dari luar
                      <StatusSelect
                        key={c.status}
                        id={c.id}
                        status={c.status}
                        label={c.name}
                        options={STATUS_LABEL}
                        action={setCardStatus}
                      />
                    ) : (
                      <StatusBadge status={c.status} />
                    )}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <Link href={`/admin/lot/${c.id}`} className="mr-3">
                      {store.writable ? "Edit" : "Lihat"}
                    </Link>
                    {c.status !== "draft" && (
                      <Link
                        href={`/katalog/${c.slug}`}
                        className="text-muted"
                        aria-label={`Buka ${c.name} di situs`}
                      >
                        ↗
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </>
  );
}
