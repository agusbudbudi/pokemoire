import { EVENT_KIND } from "@/lib/events/format";
import type { EventKind, EventStatus, StoreEvent } from "@/lib/events/types";
import { checkImage, isLocalPath, slugify } from "./form";
import type { EventInput } from "./store/events";

/**
 * Form event admin: nilai mentah, parsing → EventInput, validasi.
 * Tanggal & jam diisi dalam WIB; disimpan sebagai "YYYY-MM-DD" (tanpa jam)
 * atau ISO dengan "+07:00" (lihat docs/API_CONTRACT.md bagian Event).
 */

export const EVENT_STATUS_LABEL: Record<EventStatus, string> = {
  draft: "Draft",
  published: "Tayang",
};

export interface EventFormValues {
  title: string;
  slug: string;
  summary: string;
  kind: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  location: string;
  image: string;
  ctaLabel: string;
  ctaHref: string;
  status: string;
  order: string;
}

export type EventFieldErrors = Partial<Record<keyof EventFormValues, string>>;

export interface EventFormState {
  values: EventFormValues;
  errors: EventFieldErrors;
  message?: string;
  /** naik tiap submit; key form supaya isian dimuat ulang */
  version?: number;
}

export function emptyEventValues(): EventFormValues {
  return {
    title: "",
    slug: "",
    summary: "",
    kind: "meetup",
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    location: "",
    image: "",
    ctaLabel: "",
    ctaHref: "",
    status: "draft",
    order: "",
  };
}

const TZ = "Asia/Jakarta";
const ymd = new Intl.DateTimeFormat("en-CA", {
  timeZone: TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const hm = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** ISO tersimpan → { date, time } dalam WIB untuk input form. */
function splitIso(iso: string | undefined): { date: string; time: string } {
  if (!iso) return { date: "", time: "" };
  if (DATE_ONLY.test(iso)) return { date: iso, time: "" };
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: "", time: "" };
  return { date: ymd.format(d), time: hm.format(d) };
}

const joinIso = (date: string, time: string) =>
  time ? `${date}T${time}:00+07:00` : date;

/** Batas waktu untuk perbandingan: tanggal tanpa jam = awal/akhir hari WIB. */
const instant = (date: string, time: string, edge: "start" | "end") =>
  new Date(
    `${date}T${time || (edge === "start" ? "00:00" : "23:59")}:00+07:00`,
  ).getTime();

export function eventToFormValues(e: StoreEvent): EventFormValues {
  const s = splitIso(e.startDate);
  const en = splitIso(e.endDate);
  return {
    title: e.title,
    slug: e.slug,
    summary: e.summary ?? "",
    kind: e.kind,
    startDate: s.date,
    startTime: s.time,
    endDate: en.date,
    endTime: en.time,
    location: e.location ?? "",
    image: e.image ?? "",
    ctaLabel: e.cta?.label ?? "",
    ctaHref: e.cta?.href ?? "",
    status: e.status,
    order: e.order != null ? String(e.order) : "",
  };
}

export function readEventValues(fd: FormData): EventFormValues {
  const keys = Object.keys(emptyEventValues()) as (keyof EventFormValues)[];
  return Object.fromEntries(
    keys.map((k) => [k, String(fd.get(k) ?? "").trim()]),
  ) as unknown as EventFormValues;
}

/** "Open Pack Night", "2026-12-13" → "open-pack-night-2026-12" */
export function suggestEventSlug(title: string, startDate: string) {
  return [slugify(title), startDate.slice(0, 7)].filter(Boolean).join("-");
}

export function parseEventForm(
  v: EventFormValues,
): { ok: true; input: EventInput } | { ok: false; errors: EventFieldErrors } {
  const errors: EventFieldErrors = {};

  if (!v.title) errors.title = "Judul wajib diisi";
  if (!Object.hasOwn(EVENT_KIND, v.kind)) errors.kind = "Pilih jenis event";
  if (!Object.hasOwn(EVENT_STATUS_LABEL, v.status)) errors.status = "Pilih status";

  const TIME = /^\d{2}:\d{2}$/;
  if (!DATE_ONLY.test(v.startDate))
    errors.startDate = "Tanggal mulai wajib diisi";
  if (v.startTime && !TIME.test(v.startTime))
    errors.startTime = "Format jam HH:MM";
  if (v.endDate && !DATE_ONLY.test(v.endDate))
    errors.endDate = "Tanggal tidak valid";
  if (v.endTime && !TIME.test(v.endTime)) errors.endTime = "Format jam HH:MM";

  // jam selesai tanpa tanggal selesai = selesai di hari yang sama
  const endDate = v.endDate || (v.endTime ? v.startDate : "");
  if (
    !errors.startDate &&
    endDate &&
    !errors.endDate &&
    instant(endDate, v.endTime, "end") <
      instant(v.startDate, v.startTime, "start")
  )
    errors.endDate = "Selesai tidak boleh sebelum mulai";

  if (!!v.ctaLabel !== !!v.ctaHref) {
    const msg = "Isi label dan link tombol, atau kosongkan keduanya";
    if (!v.ctaLabel) errors.ctaLabel = msg;
    else errors.ctaHref = msg;
  }
  if (
    v.ctaHref &&
    !(isLocalPath(v.ctaHref) || v.ctaHref.startsWith("https://"))
  )
    errors.ctaHref = "Link internal (/katalog…) atau URL https";

  let order: number | undefined;
  if (v.order) {
    order = /^\d+$/.test(v.order) ? Number(v.order) : NaN;
    if (!Number.isFinite(order)) errors.order = "Urutan harus angka ≥ 0";
  }

  const imageErr = checkImage(v.image);
  if (imageErr) errors.image = imageErr;

  const slug = v.slug || suggestEventSlug(v.title, v.startDate);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    errors.slug = "Slug hanya huruf kecil, angka, dan tanda hubung";

  if (Object.keys(errors).length) return { ok: false, errors };

  return {
    ok: true,
    input: {
      slug,
      title: v.title,
      summary: v.summary || undefined,
      kind: v.kind as EventKind,
      startDate: joinIso(v.startDate, v.startTime),
      endDate: endDate ? joinIso(endDate, v.endTime) : undefined,
      location: v.location || undefined,
      image: v.image || undefined,
      cta: v.ctaLabel ? { label: v.ctaLabel, href: v.ctaHref } : undefined,
      status: v.status as EventStatus,
      order,
    },
  };
}
