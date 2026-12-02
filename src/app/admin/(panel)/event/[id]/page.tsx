import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { EventForm } from "@/components/admin/EventForm";
import { formatDate, PageHead } from "@/components/admin/PageHead";
import { requireAdmin } from "@/lib/admin/auth";
import { EVENT_STATUS_LABEL, eventToFormValues } from "@/lib/admin/event-form";
import { adminEventStore } from "@/lib/admin/store/events";
import { deleteEvent } from "../actions";

/**
 * Halaman admin: dirender per request di balik login, tidak dirancang untuk
 * navigasi instan. Validasi `instant` (dev) tidak relevan dan gagal karena
 * render validasi tidak membawa cookie sesi (requireAdmin → redirect).
 */
export const instant = false;

export const metadata = { title: "Edit event" };

export default async function EditEventPage(
  props: PageProps<"/admin/event/[id]">,
) {
  await requireAdmin();
  const { id } = await props.params;
  const store = adminEventStore();
  const ev = await store.get(id);
  if (!ev) notFound();

  return (
    <>
      <PageHead title={ev.title} />
      <p className="-mt-4 mb-8 font-mono text-[11px] tracking-[1px] text-muted">
        {EVENT_STATUS_LABEL[ev.status].toUpperCase()} · ID {ev.id} · dibuat{" "}
        {formatDate(ev.createdAt)} · diubah {formatDate(ev.updatedAt)}
      </p>

      <EventForm
        initial={eventToFormValues(ev)}
        eventId={ev.id}
        readOnly={!store.writable}
      />

      {store.writable && (
        <section className="mt-16 border-t-[1.5px] border-rust pt-5">
          <h2 className="mb-3 font-serif text-2xl text-rust">Zona bahaya</h2>
          <DeleteButton id={ev.id} label="Hapus event" action={deleteEvent}>
            Hapus <strong>{ev.title}</strong>? Kalau hanya ingin menyembunyikan,
            ubah status ke <em>Draft</em>.
          </DeleteButton>
        </section>
      )}
    </>
  );
}
