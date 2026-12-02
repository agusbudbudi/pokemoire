import Link from "next/link";
import { notFound } from "next/navigation";
import { CardForm } from "@/components/admin/CardForm";
import { deleteCard } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { formatDate, PageHead } from "@/components/admin/PageHead";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin } from "@/lib/admin/auth";
import { cardToFormValues } from "@/lib/admin/form";
import { adminStore } from "@/lib/admin/store";
import { lotCode } from "@/lib/catalog/labels";

/**
 * Halaman admin: dirender per request di balik login, tidak dirancang untuk
 * navigasi instan. Validasi `instant` (dev) tidak relevan dan gagal karena
 * render validasi tidak membawa cookie sesi (requireAdmin → redirect).
 */
export const instant = false;

export const metadata = { title: "Edit lot" };

export default async function EditLotPage(props: PageProps<"/admin/lot/[id]">) {
  await requireAdmin();
  const { id } = await props.params;
  const store = adminStore();
  const card = await store.get(id);
  if (!card) notFound();

  return (
    <>
      <PageHead title={card.name}>
        <div className="flex items-center gap-3">
          <StatusBadge status={card.status} />
          {card.status !== "draft" && (
            <Link href={`/katalog/${card.slug}`}>Lihat di situs ↗</Link>
          )}
        </div>
      </PageHead>
      <p className="-mt-4 mb-8 font-mono text-[11px] tracking-[1px] text-muted">
        {lotCode(card.lotNumber)} · ID {card.id} · dibuat{" "}
        {formatDate(card.createdAt)} · diubah {formatDate(card.updatedAt)}
      </p>

      <CardForm
        initial={cardToFormValues(card)}
        cardId={card.id}
        slugLocked={card.status !== "draft"}
        readOnly={!store.writable}
      />

      {store.writable && (
        <section className="mt-16 border-t-[1.5px] border-rust pt-5">
          <h2 className="mb-3 font-serif text-2xl text-rust">Zona bahaya</h2>
          <DeleteButton id={card.id} label="Hapus lot" action={deleteCard}>
            Hapus <strong>{card.name}</strong>? Link publiknya akan 404. Kalau
            lot sudah laku, lebih baik ubah status ke <em>Terjual</em>.
          </DeleteButton>
        </section>
      )}
    </>
  );
}
