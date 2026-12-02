"use client";

import Link from "next/link";
import { type ChangeEvent, useActionState, useId, useState } from "react";
import { saveCard } from "@/app/admin/actions";
import {
  type CardFormState,
  type CardFormValues,
  CONDITION_KIND_LABEL,
  CONDITION_KINDS,
  GRADING_COMPANIES,
  RAW_GRADES,
  STATUS_LABEL,
  suggestSlug,
} from "@/lib/admin/form";
import { CATEGORY_LABEL, ENERGY, ERA_LABEL } from "@/lib/catalog/labels";
import {
  Field,
  FormMessage,
  ImagePreview,
  inputCls,
  Section,
  SubmitButton,
} from "./FormParts";
import { ImageUpload } from "./ImageUpload";

export function CardForm({
  initial,
  cardId,
  slugLocked,
  readOnly,
}: {
  initial: CardFormValues;
  /** terisi = edit lot */
  cardId?: string;
  /** lot sudah pernah publik: slug tidak boleh diubah */
  slugLocked?: boolean;
  /** CATALOG_SOURCE=static */
  readOnly?: boolean;
}) {
  const [state, action] = useActionState(saveCard, {
    values: initial,
    errors: {},
  });
  return (
    <CardFormFields
      // remount setelah tiap submit supaya defaultValue = nilai yang dikirim
      key={state.version ?? 0}
      state={state}
      action={action}
      cardId={cardId}
      slugLocked={slugLocked}
      readOnly={readOnly}
    />
  );
}

function CardFormFields({
  state,
  action,
  cardId,
  slugLocked,
  readOnly,
}: {
  state: CardFormState;
  action: (fd: FormData) => void;
  cardId?: string;
  slugLocked?: boolean;
  readOnly?: boolean;
}) {
  const v = state.values;
  const e = state.errors;
  const msgId = useId();

  // field yang memengaruhi tampilan form secara langsung
  const [kind, setKind] = useState(v.conditionKind);
  const [slugParts, setSlugParts] = useState({
    lotNumber: v.lotNumber,
    name: v.name,
    setName: v.setName,
  });
  const [images, setImages] = useState({
    imageFront: v.imageFront,
    imageBack: v.imageBack,
    imageSlab: v.imageSlab,
  });

  const onSlugPart =
    (key: keyof typeof slugParts) => (ev: ChangeEvent<HTMLInputElement>) => {
      const value = ev.currentTarget.value;
      setSlugParts((p) => ({ ...p, [key]: value }));
    };
  const onImage =
    (key: keyof typeof images) => (ev: ChangeEvent<HTMLInputElement>) => {
      const value = ev.currentTarget.value;
      setImages((p) => ({ ...p, [key]: value }));
    };

  return (
    <form
      action={action}
      aria-describedby={state.message ? msgId : undefined}
      noValidate
    >
      {cardId && <input type="hidden" name="id" value={cardId} />}

      <FormMessage id={msgId} message={state.message} />

      <fieldset
        disabled={readOnly}
        className="grid min-w-0 gap-x-10 lg:grid-cols-[minmax(0,1fr)_360px]"
      >
        {/* kiri: data kartu */}
        <div className="min-w-0">
          <Section title="Identitas kartu">
            <Field
              name="lotNumber"
              label="Nomor lot"
              errors={e}
              className="col-span-6 sm:col-span-1"
            >
              {(a) => (
                <input
                  {...a}
                  inputMode="numeric"
                  defaultValue={v.lotNumber}
                  onChange={onSlugPart("lotNumber")}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="name"
              label="Nama"
              errors={e}
              className="col-span-6 sm:col-span-3"
              hint="mis. Charizard Holo"
            >
              {(a) => (
                <input
                  {...a}
                  required
                  defaultValue={v.name}
                  onChange={onSlugPart("name")}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="nameAccent"
              label="Akhiran miring"
              errors={e}
              className="col-span-6 sm:col-span-2"
              hint="Opsional, akhiran nama, mis. Holo"
            >
              {(a) => (
                <input
                  {...a}
                  defaultValue={v.nameAccent}
                  className={inputCls}
                />
              )}
            </Field>

            <Field
              name="setName"
              label="Set"
              errors={e}
              className="col-span-6 sm:col-span-3"
              hint="mis. Base Set"
            >
              {(a) => (
                <input
                  {...a}
                  required
                  defaultValue={v.setName}
                  onChange={onSlugPart("setName")}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="setVariant"
              label="Varian set"
              errors={e}
              className="col-span-6 sm:col-span-3"
              hint="mis. Unlimited, 1st Edition, Shadowless"
            >
              {(a) => (
                <input
                  {...a}
                  defaultValue={v.setVariant}
                  className={inputCls}
                />
              )}
            </Field>

            <Field
              name="releaseYear"
              label="Tahun rilis"
              errors={e}
              className="col-span-6 sm:col-span-2"
            >
              {(a) => (
                <input
                  {...a}
                  inputMode="numeric"
                  defaultValue={v.releaseYear}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="cardNumber"
              label="Nomor kartu"
              errors={e}
              className="col-span-6 sm:col-span-2"
              hint="mis. 4/102"
            >
              {(a) => (
                <input
                  {...a}
                  defaultValue={v.cardNumber}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="language"
              label="Bahasa"
              errors={e}
              className="col-span-6 sm:col-span-2"
            >
              {(a) => (
                <input {...a} defaultValue={v.language} className={inputCls} />
              )}
            </Field>
            <Field
              name="rarity"
              label="Rarity"
              errors={e}
              className="col-span-6 sm:col-span-3"
              hint="mis. Rare Holo, SIR"
            >
              {(a) => (
                <input {...a} defaultValue={v.rarity} className={inputCls} />
              )}
            </Field>
          </Section>

          <Section title="Klasifikasi" note="dipakai filter katalog">
            <Field
              name="era"
              label="Era"
              errors={e}
              className="col-span-6 sm:col-span-2"
            >
              {(a) => (
                <select {...a} defaultValue={v.era} className={inputCls}>
                  {Object.entries(ERA_LABEL).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field
              name="energyType"
              label="Tipe energi"
              errors={e}
              className="col-span-6 sm:col-span-2"
            >
              {(a) => (
                <select {...a} defaultValue={v.energyType} className={inputCls}>
                  {Object.entries(ENERGY).map(([k, { label }]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            <Field
              name="category"
              label="Kategori"
              errors={e}
              className="col-span-6 sm:col-span-2"
            >
              {(a) => (
                <select {...a} defaultValue={v.category} className={inputCls}>
                  {Object.entries(CATEGORY_LABEL).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </Section>

          <Section title="Kondisi">
            <Field
              name="conditionKind"
              label="Jenis"
              errors={e}
              className="col-span-6 sm:col-span-2"
            >
              {(a) => (
                <select
                  {...a}
                  defaultValue={v.conditionKind}
                  onChange={(ev) => setKind(ev.currentTarget.value)}
                  className={inputCls}
                >
                  {CONDITION_KINDS.map((k) => (
                    <option key={k} value={k}>
                      {CONDITION_KIND_LABEL[k]}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            {kind === "raw" && (
              <Field
                name="rawGrade"
                label="Grade"
                errors={e}
                className="col-span-6 sm:col-span-2"
              >
                {(a) => (
                  <select {...a} defaultValue={v.rawGrade} className={inputCls}>
                    {RAW_GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            )}
            {kind === "graded" && (
              <>
                <Field
                  name="gradingCompany"
                  label="Perusahaan"
                  errors={e}
                  className="col-span-6 sm:col-span-2"
                >
                  {(a) => (
                    <select
                      {...a}
                      defaultValue={v.gradingCompany}
                      className={inputCls}
                    >
                      {GRADING_COMPANIES.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field
                  name="grade"
                  label="Grade"
                  errors={e}
                  className="col-span-6 sm:col-span-2"
                  hint="mis. 8, 9.5, 10"
                >
                  {(a) => (
                    <input {...a} defaultValue={v.grade} className={inputCls} />
                  )}
                </Field>
                <Field
                  name="gradeLabel"
                  label="Label grade"
                  errors={e}
                  className="col-span-6 sm:col-span-3"
                  hint="Opsional, mis. NM-MT, GEM MINT"
                >
                  {(a) => (
                    <input
                      {...a}
                      defaultValue={v.gradeLabel}
                      className={inputCls}
                    />
                  )}
                </Field>
                <Field
                  name="certNumber"
                  label="Nomor sertifikat"
                  errors={e}
                  className="col-span-6 sm:col-span-3"
                >
                  {(a) => (
                    <input
                      {...a}
                      defaultValue={v.certNumber}
                      className={inputCls}
                    />
                  )}
                </Field>
              </>
            )}
          </Section>

          <Section title="Deskripsi & URL">
            <Field
              name="description"
              label="Deskripsi"
              errors={e}
              className="col-span-6"
            >
              {(a) => (
                <textarea
                  {...a}
                  rows={4}
                  defaultValue={v.description}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="slug"
              label="Slug URL"
              errors={e}
              className="col-span-6"
              hint={
                slugLocked
                  ? "Dikunci karena lot sudah pernah tampil publik (link lama tidak boleh putus)."
                  : "Kosongkan untuk dibuat otomatis. Jangan diubah setelah publish."
              }
            >
              {(a) => (
                <div className="flex items-center gap-1 font-mono text-sm">
                  <span className="text-muted">/katalog/</span>
                  <input
                    {...a}
                    defaultValue={v.slug}
                    readOnly={slugLocked}
                    placeholder={suggestSlug(
                      slugParts.lotNumber,
                      slugParts.name,
                      slugParts.setName,
                    )}
                    className={`${inputCls} font-mono read-only:bg-sand`}
                  />
                </div>
              )}
            </Field>
          </Section>
        </div>

        {/* kanan: jualan & tampilan di situs */}
        <aside aria-label="Harga, foto, dan tampilan" className="min-w-0">
          <Section title="Harga & status">
            <Field
              name="price"
              label="Harga (Rp)"
              errors={e}
              className="col-span-4"
              hint="Boleh pakai titik: 12.500.000"
            >
              {(a) => (
                <input
                  {...a}
                  inputMode="numeric"
                  defaultValue={v.price}
                  className={inputCls}
                />
              )}
            </Field>
            <Field name="stock" label="Stok" errors={e} className="col-span-2">
              {(a) => (
                <input
                  {...a}
                  inputMode="numeric"
                  defaultValue={v.stock}
                  className={inputCls}
                />
              )}
            </Field>
            <Field
              name="status"
              label="Status"
              errors={e}
              className="col-span-6"
              hint="Draft = tersembunyi. Terjual = hilang dari katalog, halaman detail tetap ada."
            >
              {(a) => (
                <select {...a} defaultValue={v.status} className={inputCls}>
                  {Object.entries(STATUS_LABEL).map(([k, l]) => (
                    <option key={k} value={k}>
                      {l}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          </Section>

          <Section
            title="Foto"
            note="upload, path /cards/…, atau URL https (host di CATALOG_IMAGE_HOSTS)"
          >
            {(
              [
                ["imageFront", "Depan"],
                ["imageBack", "Belakang"],
                ["imageSlab", "Slab"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="col-span-2">
                <ImagePreview src={images[key]} label={label} />
                <Field name={key} label={label} errors={e} className="mt-2">
                  {(a) => (
                    <input
                      {...a}
                      value={images[key]}
                      onChange={onImage(key)}
                      placeholder="/cards/… atau upload"
                      className={inputCls}
                    />
                  )}
                </Field>
                <ImageUpload
                  folder="cards"
                  disabled={readOnly}
                  onUploaded={(url) => setImages((p) => ({ ...p, [key]: url }))}
                />
              </div>
            ))}
          </Section>

          <Section title="Beranda">
            <div className="col-span-6 flex items-center gap-3">
              <input
                id="f-featured"
                name="featured"
                type="checkbox"
                defaultChecked={v.featured === "on"}
                className="h-5 w-5 accent-ink"
              />
              <label htmlFor="f-featured" className="text-sm">
                <span className="font-semibold">Lot pilihan</span>
                <span className="block text-xs text-muted">
                  4 lot pilihan pertama (urut nomor lot) tampil di beranda
                </span>
              </label>
            </div>
            <Field
              name="heroOrder"
              label="Slot hero"
              errors={e}
              className="col-span-6"
              hint="Mengisi slot yang sudah terpakai akan memindahkan lot lama keluar dari hero."
            >
              {(a) => (
                <select {...a} defaultValue={v.heroOrder} className={inputCls}>
                  <option value="">Tidak tampil di hero</option>
                  <option value="1">Slot 1</option>
                  <option value="2">Slot 2</option>
                  <option value="3">Slot 3</option>
                </select>
              )}
            </Field>
          </Section>
        </aside>
      </fieldset>

      <div className="sticky bottom-0 -mx-4 flex items-center gap-4 border-t-[1.5px] border-ink bg-paper/95 px-4 py-4 backdrop-blur sm:-mx-8 sm:px-8">
        {!readOnly && (
          <SubmitButton label={cardId ? "Simpan perubahan" : "Simpan lot"} />
        )}
        <Link href="/admin/lot">{readOnly ? "Kembali" : "Batal"}</Link>
      </div>
    </form>
  );
}
