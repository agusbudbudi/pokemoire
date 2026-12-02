"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import {
  EVENT_STATUS_LABEL,
  type EventFormState,
  parseEventForm,
  readEventValues,
} from "@/lib/admin/event-form";
import {
  ConflictError,
  NotFoundError,
  ReadOnlyError,
} from "@/lib/admin/store";
import { adminEventStore } from "@/lib/admin/store/events";
import { EVENTS_TAG } from "@/lib/events";
import type { EventStatus } from "@/lib/events/types";

/** Simpan event baru (tanpa `id`) atau perbarui event (`id` terisi). */
export async function saveEvent(
  prev: EventFormState,
  formData: FormData,
): Promise<EventFormState> {
  await requireAdmin();
  const version = (prev.version ?? 0) + 1;
  const id = String(formData.get("id") ?? "") || undefined;
  const values = readEventValues(formData);
  const parsed = parseEventForm(values);
  if (!parsed.ok)
    return {
      values,
      errors: parsed.errors,
      message: "Periksa lagi isian yang ditandai.",
      version,
    };

  const store = adminEventStore();
  let saved;
  try {
    saved = id
      ? await store.update(id, parsed.input)
      : await store.create(parsed.input);
  } catch (err) {
    if (err instanceof ConflictError)
      return {
        values,
        errors: { slug: err.message },
        message: err.message,
        version,
      };
    if (err instanceof ReadOnlyError)
      return { values, errors: {}, message: err.message, version };
    throw err;
  }

  updateTag(EVENTS_TAG);
  redirect(`/admin/event?disimpan=${encodeURIComponent(saved.id)}`);
}

export async function setEventStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as EventStatus;
  if (!id || !Object.hasOwn(EVENT_STATUS_LABEL, status)) return;
  try {
    await adminEventStore().setStatus(id, status);
  } catch (err) {
    // event sudah dihapus di tab lain / mode read-only: muat ulang daftar saja
    if (err instanceof NotFoundError || err instanceof ReadOnlyError)
      redirect("/admin/event");
    throw err;
  }
  updateTag(EVENTS_TAG);
}

export async function deleteEvent(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  try {
    await adminEventStore().remove(id);
  } catch (err) {
    if (err instanceof NotFoundError || err instanceof ReadOnlyError)
      redirect("/admin/event");
    throw err;
  }
  updateTag(EVENTS_TAG);
  redirect("/admin/event?dihapus=1");
}
