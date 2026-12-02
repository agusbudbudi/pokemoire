import Link from "next/link";
import { EventThumb } from "@/components/admin/EventThumb";
import { PageHead } from "@/components/admin/PageHead";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { requireAdmin } from "@/lib/admin/auth";
import { EVENT_STATUS_LABEL } from "@/lib/admin/event-form";
import { adminEventStore } from "@/lib/admin/store/events";
import { eventEnd, sortEvents } from "@/lib/events/adapters/static";
import { dateLine, EVENT_KIND } from "@/lib/events/format";
import type { StoreEvent } from "@/lib/events/types";
import { setEventStatus } from "./actions";

/**
 * Halaman admin: dirender per request di balik login, tidak dirancang untuk
 * navigasi instan. Validasi `instant` (dev) tidak relevan dan gagal karena
 * render validasi tidak membawa cookie sesi (requireAdmin → redirect).
 */
export const instant = false;

export const metadata = { title: "Event" };

const one = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v[0] : v)?.trim() ?? "";

/** Pisah event yang belum selesai (urut seperti beranda) dan yang sudah lewat (terbaru dulu). */
function splitByNow(events: StoreEvent[]) {
  const now = Date.now();
  return {
    upcoming: events.filter((e) => eventEnd(e) >= now).sort(sortEvents),
    past: events
      .filter((e) => eventEnd(e) < now)
      .sort((a, b) => b.startDate.localeCompare(a.startDate)),
  };
}

export default async function AdminEventList(props: PageProps<"/admin/event">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const savedId = one(sp.disimpan);
  const deleted = one(sp.dihapus);

  const store = adminEventStore();
  const all = await store.list();
  const { upcoming, past } = splitByNow(all);
  const saved = savedId ? all.find((e) => e.id === savedId) : undefined;

  return (
    <>
      <PageHead title="Event">
        {store.writable && (
          <Link
            href="/admin/event/baru"
            className="rounded-[2px] bg-ink px-5 py-3 font-semibold text-paper no-underline hover:text-gold"
          >
            + Tambah event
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
              <strong>{saved.title}</strong> tersimpan.
              {saved.status === "draft" &&
                " Masih draft, belum tampil di beranda."}
            </>
          ) : (
            "Event dihapus."
          )}
        </p>
      )}

      <EventTable
        title="Akan datang & berjalan"
        note="urutan sama dengan section Event di beranda"
        events={upcoming}
        writable={store.writable}
        highlight={savedId}
        empty="Belum ada event mendatang."
      />
      <EventTable
        title="Sudah lewat"
        note="otomatis hilang dari beranda"
        events={past}
        writable={store.writable}
        highlight={savedId}
        empty="Belum ada."
        muted
      />
    </>
  );
}

function EventTable({
  title,
  note,
  events,
  writable,
  highlight,
  empty,
  muted,
}: {
  title: string;
  note: string;
  events: StoreEvent[];
  writable: boolean;
  highlight?: string;
  empty: string;
  muted?: boolean;
}) {
  return (
    <section className="mb-12">
      <h2 className="mb-3 font-serif text-2xl font-normal">
        {title} <span className="font-sans text-xs text-muted">{note}</span>
      </h2>
      {events.length === 0 ? (
        <p className="border-y-[1.5px] border-ink py-6 text-muted">{empty}</p>
      ) : (
        <>
        {/* mobile: kartu per event */}
        <ul className={`border-t-[1.5px] border-ink md:hidden ${muted ? "opacity-70" : ""}`}>
          {events.map((ev) => (
            <li
              key={ev.id}
              className={`flex items-start gap-3 border-b border-mist py-3 ${ev.id === highlight ? "bg-bubble/50" : ""}`}
            >
              <EventThumb event={ev} />
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[11px] text-muted">{dateLine(ev)}</div>
                <Link
                  href={`/admin/event/${ev.id}`}
                  className="block truncate font-semibold no-underline"
                >
                  {ev.title}
                </Link>
                <div className="truncate text-xs text-muted">
                  {EVENT_KIND[ev.kind].label}
                  {ev.location && ` · ${ev.location}`}
                </div>
                <div className="mt-2 flex items-center gap-4">
                  {writable ? (
                    <StatusSelect
                      key={ev.status}
                      id={ev.id}
                      status={ev.status}
                      label={ev.title}
                      options={EVENT_STATUS_LABEL}
                      action={setEventStatus}
                    />
                  ) : (
                    <span className="font-mono text-xs uppercase">
                      {EVENT_STATUS_LABEL[ev.status]}
                    </span>
                  )}
                  <Link href={`/admin/event/${ev.id}`} className="py-1 text-sm">
                    {writable ? "Edit" : "Lihat"}
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* desktop: tabel */}
        <div className="hidden overflow-x-auto border-t-[1.5px] border-ink md:block">
          <table
            className={`w-full min-w-[720px] border-collapse text-left text-sm ${muted ? "opacity-70" : ""}`}
          >
            <thead>
              <tr className="border-b border-ink font-mono text-[11px] tracking-[1.5px] text-muted uppercase">
                <th scope="col" className="py-2 pr-3 font-normal">
                  Tanggal
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Event
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  Lokasi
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
              {events.map((ev) => (
                <tr
                  key={ev.id}
                  className={`border-b border-mist align-middle ${ev.id === highlight ? "bg-bubble/50" : ""}`}
                >
                  <td className="py-3 pr-3 font-mono text-xs whitespace-nowrap">
                    {dateLine(ev)}
                  </td>
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      <EventThumb event={ev} />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/event/${ev.id}`}
                          className="font-semibold no-underline hover:underline"
                        >
                          {ev.title}
                        </Link>
                        <div className="text-xs text-muted">
                          {EVENT_KIND[ev.kind].label}
                          {ev.order != null && (
                            <span className="ml-2 font-mono">
                              URUTAN {ev.order}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-xs">{ev.location ?? "—"}</td>
                  <td className="py-3 pr-3">
                    {writable ? (
                      <StatusSelect
                        key={ev.status}
                        id={ev.id}
                        status={ev.status}
                        label={ev.title}
                        options={EVENT_STATUS_LABEL}
                        action={setEventStatus}
                      />
                    ) : (
                      <span className="font-mono text-xs uppercase">
                        {EVENT_STATUS_LABEL[ev.status]}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right whitespace-nowrap">
                    <Link href={`/admin/event/${ev.id}`}>
                      {writable ? "Edit" : "Lihat"}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </section>
  );
}
