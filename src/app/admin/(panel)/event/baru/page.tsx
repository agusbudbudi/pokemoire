import { EventForm } from "@/components/admin/EventForm";
import { PageHead } from "@/components/admin/PageHead";
import { requireAdmin } from "@/lib/admin/auth";
import { emptyEventValues } from "@/lib/admin/event-form";
import { adminEventStore } from "@/lib/admin/store/events";

/**
 * Halaman admin: dirender per request di balik login, tidak dirancang untuk
 * navigasi instan. Validasi `instant` (dev) tidak relevan dan gagal karena
 * render validasi tidak membawa cookie sesi (requireAdmin → redirect).
 */
export const instant = false;

export const metadata = { title: "Tambah event" };

export default async function NewEventPage() {
  await requireAdmin();
  return (
    <>
      <PageHead title="Tambah" accent="event" />
      <p className="-mt-4 mb-8 max-w-[60ch] text-sm text-muted">
        Event baru tersimpan sebagai <strong>Draft</strong> sampai statusnya
        diubah ke Tayang.
      </p>
      <EventForm
        initial={emptyEventValues()}
        readOnly={!adminEventStore().writable}
      />
    </>
  );
}
