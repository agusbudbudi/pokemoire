import type { ReactNode } from "react";
import Link from "next/link";
import { EventThumb } from "@/components/admin/EventThumb";
import { LotThumb } from "@/components/admin/LotThumb";
import { formatDate, PageHead } from "@/components/admin/PageHead";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin } from "@/lib/admin/auth";
import { STATUS_LABEL } from "@/lib/admin/form";
import { adminStore } from "@/lib/admin/store";
import { adminEventStore } from "@/lib/admin/store/events";
import { eventEnd, sortEvents } from "@/lib/events/adapters/static";
import { dateLine, EVENT_KIND } from "@/lib/events/format";
import type { StoreEvent } from "@/lib/events/types";
import { lotCode } from "@/lib/catalog/labels";
import type { LotStatus } from "@/lib/catalog/types";
import { rupiah } from "@/lib/format/currency";

/**
 * Halaman admin: dirender per request di balik login, tidak dirancang untuk
 * navigasi instan. Validasi `instant` (dev) tidak relevan dan gagal karena
 * render validasi tidak membawa cookie sesi (requireAdmin → redirect).
 */
export const instant = false;

export const metadata = { title: "Ringkasan" };

const EVENT_LIMIT = 5;

/** Event yang belum selesai (urut seperti beranda), ditandai yang sedang berjalan. */
function activeEvents(events: StoreEvent[]) {
  const now = Date.now();
  const start = (e: StoreEvent) =>
    new Date(
      /^\d{4}-\d{2}-\d{2}$/.test(e.startDate)
        ? `${e.startDate}T00:00:00+07:00`
        : e.startDate,
    ).getTime();
  return events
    .filter((e) => eventEnd(e) >= now)
    .sort(sortEvents)
    .map((e) => ({ event: e, running: start(e) <= now }));
}

export default async function AdminHome() {
  await requireAdmin();
  const [cards, allEvents] = await Promise.all([
    adminStore().list(),
    adminEventStore().list(),
  ]);
  const events = activeEvents(allEvents);

  const count = (s: LotStatus) => cards.filter((c) => c.status === s).length;
  const stockValue = cards
    .filter((c) => c.status === "available")
    .reduce((sum, c) => sum + c.price * c.stock, 0);
  const hero = [1, 2, 3].map((n) => cards.find((c) => c.heroOrder === n));
  const featured = cards
    .filter(
      (c) => c.featured && (c.status === "available" || c.status === "booked"),
    )
    .sort((a, b) => a.lotNumber - b.lotNumber);
  const recent = cards
    .slice()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  return (
    <>
      <PageHead title="Ringkasan" accent="arsip" />

      <section
        aria-label="Jumlah lot per status"
        className="grid grid-cols-2 gap-px border-[1.5px] border-ink bg-ink sm:grid-cols-5"
      >
        <Stat label="Total lot" value={cards.length} className="col-span-2 sm:col-span-1" />
        {(Object.keys(STATUS_LABEL) as LotStatus[]).map((s) => (
          <Stat
            key={s}
            label={STATUS_LABEL[s]}
            value={count(s)}
            href={`/admin/lot?status=${s}`}
          />
        ))}
      </section>
      <p className="mt-3 font-mono text-xs tracking-[1px] text-muted">
        Nilai stok tersedia:{" "}
        <span className="text-ink">{rupiah(stockValue)}</span>
      </p>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <section>
          <SectionTitle>Hero beranda</SectionTitle>
          <ol className="divide-y divide-mist border-y-[1.5px] border-ink">
            {hero.map((c, i) => (
              <li key={i} className="flex items-center gap-4 py-3">
                <LotThumb card={c} />
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[11px] tracking-[1.5px] text-rust">
                    SLOT {i + 1}
                  </div>
                  {c ? (
                    <Link
                      href={`/admin/lot/${c.id}`}
                      className="block truncate"
                    >
                      {lotCode(c.lotNumber)} · {c.name}
                    </Link>
                  ) : (
                    <span className="text-muted italic">kosong</span>
                  )}
                </div>
                {c && c.status !== "available" && (
                  <StatusBadge status={c.status} />
                )}
              </li>
            ))}
          </ol>

          <SectionTitle className="mt-10">
            Lot pilihan{" "}
            <span className="font-mono text-xs text-muted">
              (4 pertama tampil di beranda)
            </span>
          </SectionTitle>
          {featured.length ? (
            <ol className="divide-y divide-mist border-y-[1.5px] border-ink">
              {featured.map((c, i) => (
                <li
                  key={c.id}
                  className={`flex items-center gap-4 py-3 ${i >= 4 ? "opacity-50" : ""}`}
                >
                  <LotThumb card={c} />
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-[11px] tracking-[1.5px] text-muted">
                      {lotCode(c.lotNumber)}
                      {i >= 4 && " · tidak tampil"}
                    </div>
                    <Link
                      href={`/admin/lot/${c.id}`}
                      className="block truncate"
                    >
                      {c.name}
                    </Link>
                  </div>
                  {c.status !== "available" && (
                    <StatusBadge status={c.status} />
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-muted">Belum ada lot yang ditandai pilihan.</p>
          )}
        </section>

        <section>
          <SectionTitle>
            Event berjalan & akan datang{" "}
            <span className="font-mono text-xs text-muted">
              ({events.length})
            </span>
          </SectionTitle>
          {events.length ? (
            <ul className="divide-y divide-mist border-y-[1.5px] border-ink">
              {events.slice(0, EVENT_LIMIT).map(({ event: ev, running }) => (
                <li key={ev.id} className="flex items-center gap-4 py-3">
                  <EventThumb event={ev} />
                  <div className="min-w-0 flex-1">
                    <div className="font-mono text-[11px] tracking-[1px] text-muted">
                      {dateLine(ev)}
                    </div>
                    <Link
                      href={`/admin/event/${ev.id}`}
                      className="block truncate"
                    >
                      {ev.title}
                    </Link>
                    <div className="text-xs text-muted">
                      {EVENT_KIND[ev.kind].label}
                      {ev.location && ` · ${ev.location}`}
                    </div>
                  </div>
                  {ev.status === "draft" ? (
                    <span className="rounded-[2px] border border-mist px-1.5 py-0.5 font-mono text-[10px] tracking-[1.5px] text-muted uppercase">
                      Draft
                    </span>
                  ) : running ? (
                    <span className="rounded-[2px] border border-[#3E8A4A] bg-bubble px-1.5 py-0.5 font-mono text-[10px] tracking-[1.5px] uppercase">
                      Berjalan
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="border-y-[1.5px] border-ink py-4 text-muted">
              Tidak ada event mendatang.
            </p>
          )}
          <div className="mt-3 flex gap-4 text-sm">
            {events.length > EVENT_LIMIT && (
              <Link href="/admin/event">Lihat semua ({events.length})</Link>
            )}
            <Link href="/admin/event/baru">+ Tambah event</Link>
          </div>

          <SectionTitle className="mt-10">Terakhir diubah</SectionTitle>
          <ul className="divide-y divide-mist border-y-[1.5px] border-ink">
            {recent.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/lot/${c.id}`} className="block truncate">
                    {c.name}
                  </Link>
                  <div className="font-mono text-[11px] tracking-[1px] text-muted">
                    {lotCode(c.lotNumber)} · {formatDate(c.updatedAt)}
                  </div>
                </div>
                <StatusBadge status={c.status} />
              </li>
            ))}
          </ul>
          <Link
            href="/admin/lot/baru"
            className="mt-6 inline-block rounded-[2px] bg-ink px-5 py-3 font-semibold text-paper no-underline hover:text-gold"
          >
            + Tambah lot
          </Link>
        </section>
      </div>
    </>
  );
}

function Stat({
  label,
  value,
  href,
  className = "",
}: {
  label: string;
  value: number;
  href?: string;
  className?: string;
}) {
  const body = (
    <>
      <div className="font-mono text-[11px] tracking-[1.5px] text-muted uppercase">
        {label}
      </div>
      <div className="mt-1 font-serif text-4xl">{value}</div>
    </>
  );
  return href ? (
    <Link
      href={href}
      className={`block bg-cream p-4 no-underline hover:bg-ivory ${className}`}
    >
      {body}
    </Link>
  ) : (
    <div className={`bg-paper p-4 ${className}`}>{body}</div>
  );
}

function SectionTitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2 className={`mb-3 font-serif text-2xl font-normal ${className}`}>
      {children}
    </h2>
  );
}
