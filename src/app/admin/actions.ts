"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import {
  type CardFormState,
  parseCardForm,
  readFormValues,
  STATUS_LABEL,
} from "@/lib/admin/form";
import {
  adminStore,
  ConflictError,
  NotFoundError,
  ReadOnlyError,
} from "@/lib/admin/store";
import { CATALOG_TAG } from "@/lib/catalog";
import type { LotStatus } from "@/lib/catalog/types";

/** Expire cache katalog publik supaya perubahan langsung terlihat. */
function refreshCatalog(...slugs: (string | undefined)[]) {
  updateTag(CATALOG_TAG);
  for (const s of new Set(slugs)) if (s) updateTag(`card:${s}`);
}

/** Simpan lot baru (tanpa `id`) atau perbarui lot (`id` terisi). */
export async function saveCard(
  prev: CardFormState,
  formData: FormData,
): Promise<CardFormState> {
  await requireAdmin();
  const version = (prev.version ?? 0) + 1;
  const id = String(formData.get("id") ?? "") || undefined;
  const values = readFormValues(formData);
  const parsed = parseCardForm(values);
  if (!parsed.ok) {
    return {
      values,
      errors: parsed.errors,
      message: "Periksa lagi isian yang ditandai.",
      version,
    };
  }

  const store = adminStore();
  let saved;
  let oldSlug: string | undefined;
  try {
    if (id) {
      const current = await store.get(id);
      if (!current)
        return { values, errors: {}, message: "Lot tidak ditemukan.", version };
      // slug lot yang sudah pernah publik dikunci: link lama tidak boleh putus
      if (current.status !== "draft") parsed.input.slug = current.slug;
      oldSlug = current.slug;
      saved = await store.update(id, parsed.input);
    } else {
      saved = await store.create(parsed.input);
    }
  } catch (err) {
    if (err instanceof ConflictError)
      return {
        values,
        errors: { [err.field]: err.message },
        message: err.message,
        version,
      };
    if (err instanceof ReadOnlyError)
      return { values, errors: {}, message: err.message, version };
    throw err;
  }

  refreshCatalog(oldSlug, saved.slug);
  redirect(`/admin/lot?disimpan=${encodeURIComponent(saved.id)}`);
}

export async function setCardStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as LotStatus;
  if (!id || !Object.hasOwn(STATUS_LABEL, status)) return;
  try {
    const card = await adminStore().setStatus(id, status);
    refreshCatalog(card.slug);
  } catch (err) {
    // lot sudah dihapus di tab lain / mode read-only: muat ulang daftar saja
    if (err instanceof NotFoundError || err instanceof ReadOnlyError)
      redirect("/admin/lot");
    throw err;
  }
}

export async function deleteCard(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const store = adminStore();
  const card = await store.get(id);
  if (!card) redirect("/admin/lot");
  try {
    await store.remove(id);
  } catch (err) {
    if (err instanceof NotFoundError || err instanceof ReadOnlyError)
      redirect("/admin/lot");
    throw err;
  }
  refreshCatalog(card.slug);
  redirect("/admin/lot?dihapus=1");
}
