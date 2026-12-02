import { CardForm } from "@/components/admin/CardForm";
import { PageHead } from "@/components/admin/PageHead";
import { requireAdmin } from "@/lib/admin/auth";
import { emptyFormValues } from "@/lib/admin/form";
import { adminStore } from "@/lib/admin/store";

/**
 * Halaman admin: dirender per request di balik login, tidak dirancang untuk
 * navigasi instan. Validasi `instant` (dev) tidak relevan dan gagal karena
 * render validasi tidak membawa cookie sesi (requireAdmin → redirect).
 */
export const instant = false;

export const metadata = { title: "Tambah lot" };

export default async function NewLotPage() {
  await requireAdmin();
  const store = adminStore();
  const cards = await store.list();
  const next = cards.reduce((m, c) => Math.max(m, c.lotNumber), 0) + 1;

  return (
    <>
      <PageHead title="Tambah" accent="lot" />
      <p className="-mt-4 mb-8 max-w-[60ch] text-sm text-muted">
        Lot baru tersimpan sebagai <strong>Draft</strong> (tidak tampil di
        situs) sampai statusnya diubah ke Tersedia.
      </p>
      <CardForm initial={emptyFormValues(next)} readOnly={!store.writable} />
    </>
  );
}
