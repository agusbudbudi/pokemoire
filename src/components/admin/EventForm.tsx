"use client";

import Link from "next/link";
import { type ChangeEvent, useActionState, useId, useState } from "react";
import { saveEvent } from "@/app/admin/(panel)/event/actions";
import {
  EVENT_STATUS_LABEL,
  type EventFormState,
  type EventFormValues,
  suggestEventSlug,
} from "@/lib/admin/event-form";
import { EVENT_KIND } from "@/lib/events/format";
import {
  Field,
  FormMessage,
  ImagePreview,
  inputCls,
  Section,
  SubmitButton,
} from "./FormParts";
import { ImageUpload } from "./ImageUpload";

export function EventForm({
  initial,
  eventId,
  readOnly,
}: {
  initial: EventFormValues;
  /** terisi = edit event */
  eventId?: string;
  /** CATALOG_SOURCE=static */
  readOnly?: boolean;
}) {
  const [state, action] = useActionState(saveEvent, {
    values: initial,
    errors: {},
  });
  return (
    <EventFormFields
      // remount setelah tiap submit supaya defaultValue = nilai yang dikirim
      key={state.version ?? 0}
      state={state}
      action={action}
      eventId={eventId}
      readOnly={readOnly}
    />
  );
}

function EventFormFields({
  state,
  action,
  eventId,
  readOnly,
}: {
  state: EventFormState;
  action: (fd: FormData) => void;
  eventId?: string;
  readOnly?: boolean;
}) {
  const v = state.values;
  const e = state.errors;
  const msgId = useId();

  const [live, setLive] = useState({
    title: v.title,
    startDate: v.startDate,
    image: v.image,
  });
  const track =
    (key: keyof typeof live) => (ev: ChangeEvent<HTMLInputElement>) => {
      const value = ev.currentTarget.value;
      setLive((p) => ({ ...p, [key]: value }));
    };

  return (
    <form
      action={action}
      aria-describedby={state.message ? msgId : undefined}
      noValidate
    >
      {eventId && <input type="hidden" name="id" value={eventId} />}
      <FormMessage id={msgId} message={state.message} />

      <fieldset
        disabled={readOnly}
        className="grid min-w-0 gap-x-10 lg:grid-cols-[minmax(0,1fr)_360px]"
      >
        {/* kiri: isi event */}
        <div className="min-w-0">
          <Section title="Info event">
            <Field
              name="title"
              label="Judul"
              errors={e}
              className="col-span-6"
              hint="mis. Open Pack Night"
            >
              {(a) => (
                <input
                  {...a}
                  required
                  defaultValue={v.title}
                  onChange={track("title")}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="summary"
              label="Ringkasan"
              errors={e}
              className="col-span-6"
              hint="Satu kalimat singkat di bawah judul"
            >
              {(a) => (
                <input {...a} defaultValue={v.summary} className={inputCls} />
              )}
            </Field>
            <Field
              name="kind"
              label="Jenis"
              errors={e}
              className="col-span-6 sm:col-span-3"
            >
              {(a) => (
                <select {...a} defaultValue={v.kind} className={inputCls}>
                  {Object.entries(EVENT_KIND).map(([k, { label }]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field
              name="location"
              label="Lokasi"
              errors={e}
              className="col-span-6 sm:col-span-3"
              hint="mis. Medan, Online via WhatsApp"
            >
              {(a) => (
                <input {...a} defaultValue={v.location} className={inputCls} />
              )}
            </Field>
          </Section>

          <Section
            title="Waktu"
            note="WIB · kosongkan jam untuk acara seharian"
          >
            <Field
              name="startDate"
              label="Tanggal mulai"
              errors={e}
              className="col-span-3"
            >
              {(a) => (
                <input
                  {...a}
                  type="date"
                  required
                  defaultValue={v.startDate}
                  onChange={track("startDate")}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="startTime"
              label="Jam mulai"
              errors={e}
              className="col-span-3"
            >
              {(a) => (
                <input
                  {...a}
                  type="time"
                  defaultValue={v.startTime}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="endDate"
              label="Tanggal selesai"
              errors={e}
              className="col-span-3"
              hint="Opsional, untuk acara/promo beberapa hari"
            >
              {(a) => (
                <input
                  {...a}
                  type="date"
                  defaultValue={v.endDate}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="endTime"
              label="Jam selesai"
              errors={e}
              className="col-span-3"
              hint="Tanpa tanggal selesai = hari yang sama"
            >
              {(a) => (
                <input
                  {...a}
                  type="time"
                  defaultValue={v.endTime}
                  className={inputCls}
                />
              )}
            </Field>
          </Section>

          <Section
            title="Tombol aksi"
            note="kosong = tombol “Daftar via WhatsApp”"
          >
            <Field
              name="ctaLabel"
              label="Label tombol"
              errors={e}
              className="col-span-6 sm:col-span-2"
              hint="mis. Lihat lot"
            >
              {(a) => (
                <input {...a} defaultValue={v.ctaLabel} className={inputCls} />
              )}
            </Field>
            <Field
              name="ctaHref"
              label="Link"
              errors={e}
              className="col-span-6 sm:col-span-4"
              hint="Internal (/katalog?era=vintage) atau URL https"
            >
              {(a) => (
                <input
                  {...a}
                  defaultValue={v.ctaHref}
                  placeholder="/katalog…"
                  className={inputCls}
                />
              )}
            </Field>
          </Section>
        </div>

        {/* kanan: tayang & tampilan */}
        <aside aria-label="Status, banner, dan URL" className="min-w-0">
          <Section title="Status">
            <Field
              name="status"
              label="Status"
              errors={e}
              className="col-span-4"
              hint="Event tayang hilang otomatis setelah selesai."
            >
              {(a) => (
                <select {...a} defaultValue={v.status} className={inputCls}>
                  {Object.entries(EVENT_STATUS_LABEL).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field
              name="order"
              label="Urutan"
              errors={e}
              className="col-span-2"
              hint="Kecil = duluan"
            >
              {(a) => (
                <input
                  {...a}
                  inputMode="numeric"
                  defaultValue={v.order}
                  className={inputCls}
                />
              )}
            </Field>
          </Section>

          <Section title="Banner" note="4:5 feed Instagram, ideal 1080×1350">
            <div className="col-span-6">
              <ImagePreview
                src={live.image}
                label="Banner"
                aspect="aspect-[4/5]"
                emptyText="kosong = ilustrasi bawaan"
              />
              <Field
                name="image"
                label="Foto banner"
                errors={e}
                className="mt-2"
              >
                {(a) => (
                  <input
                    {...a}
                    value={live.image}
                    onChange={track("image")}
                    placeholder="/events/…, https://…, atau upload"
                    className={inputCls}
                  />
                )}
              </Field>
              <ImageUpload
                folder="events"
                disabled={readOnly}
                onUploaded={(url) => setLive((p) => ({ ...p, image: url }))}
              />
            </div>
          </Section>

          <Section title="URL">
            <Field
              name="slug"
              label="Slug"
              errors={e}
              className="col-span-6"
              hint="Kosongkan untuk dibuat otomatis."
            >
              {(a) => (
                <input
                  {...a}
                  defaultValue={v.slug}
                  placeholder={
                    suggestEventSlug(live.title, live.startDate) || "otomatis"
                  }
                  className={`${inputCls} font-mono text-sm`}
                />
              )}
            </Field>
          </Section>
        </aside>
      </fieldset>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t-[1.5px] border-ink bg-paper/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        {!readOnly && (
          <SubmitButton label={eventId ? "Simpan perubahan" : "Simpan event"} />
        )}
        <Link href="/admin/event">{readOnly ? "Kembali" : "Batal"}</Link>
      </div>
    </form>
  );
}
