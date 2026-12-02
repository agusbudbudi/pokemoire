"use client";

import { useId, useRef, useState } from "react";
import { site } from "@/config/site";
import {
  buildCheckoutMessage,
  type CheckoutForm as CheckoutFormData,
  type MessageItem,
  needsAddress,
  SHIPPING_OPTIONS,
  type ShippingOption,
} from "@/lib/booking/whatsapp";

const SHIPPING_HINT: Record<ShippingOption, string> = {
  Ekspedisi: "Dikirim ke alamatmu, ongkir dihitung admin",
  "COD / ketemuan": `Ketemu langsung di ${site.city}`,
};

const inputCls =
  "h-12 w-full rounded-[2px] border-[1.5px] border-ink/70 bg-white px-3.5 text-base text-ink outline-none transition-[border-color,box-shadow] placeholder:text-muted/60 hover:border-ink focus:border-rust focus:shadow-[0_0_0_3px_rgba(178,58,38,.18)] aria-[invalid=true]:border-rust";

function Field({
  id,
  label,
  optional,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="flex items-baseline gap-2 text-[15px] font-semibold text-ink"
      >
        {label}
        {optional ? (
          <span className="text-[13px] font-normal text-muted">(opsional)</span>
        ) : (
          <span aria-hidden="true" className="text-rust">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <span
          id={`${id}-msg`}
          className="flex items-center gap-1.5 text-[13px] text-rust"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
            <circle
              cx="8"
              cy="8"
              r="7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M8 4.5v4M8 11v.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          {error}
        </span>
      ) : hint ? (
        <span id={`${id}-msg`} className="text-[13px] text-muted">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/** Slip booking: form data pembeli + pratinjau pesan WhatsApp. */
export function CheckoutForm({
  items,
  count,
  busy = false,
  onSubmit,
}: {
  items: MessageItem[];
  count: number;
  /** true selama stok dicek ulang; kirim ditahan sebentar */
  busy?: boolean;
  onSubmit: (message: string, data: CheckoutFormData) => void;
}) {
  const uid = useId();
  const ids = {
    name: `${uid}-name`,
    city: `${uid}-city`,
    address: `${uid}-address`,
    note: `${uid}-note`,
    ship: `${uid}-ship`,
  };
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [shipping, setShipping] = useState<ShippingOption>("Ekspedisi");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState({
    name: false,
    city: false,
    address: false,
  });
  const [showPreview, setShowPreview] = useState(true);
  const nameRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const addressRef = useRef<HTMLTextAreaElement>(null);

  const withAddress = needsAddress(shipping);
  // alamat hanya dikirim kalau ekspedisi; isi tetap disimpan kalau user bolak-balik pilihan
  const data: CheckoutFormData = {
    name,
    city,
    shipping,
    address: withAddress ? address : undefined,
    note,
  };
  const msg = buildCheckoutMessage(items, data);
  const errors = {
    name: touched.name && !name.trim() ? "Nama wajib diisi" : undefined,
    city: touched.city && !city.trim() ? "Kota wajib diisi" : undefined,
    address:
      withAddress && touched.address && !address.trim()
        ? "Alamat wajib diisi untuk pengiriman ekspedisi"
        : undefined,
  };
  const required = [name, city, ...(withAddress ? [address] : [])];
  const filled = required.filter((v) => v.trim()).length;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched({ name: true, city: true, address: true });
    if (!name.trim()) return nameRef.current?.focus();
    if (!city.trim()) return cityRef.current?.focus();
    if (withAddress && !address.trim()) return addressRef.current?.focus();
    if (busy) return;
    onSubmit(msg, data);
  }

  return (
    <form
      id="slip"
      onSubmit={submit}
      noValidate
      aria-labelledby={`${uid}-title`}
      className="relative flex min-w-0 scroll-mt-24 flex-[1_1_440px] flex-col gap-6 border-[1.5px] border-ink bg-cream px-5 pt-8 pb-7 shadow-[8px_8px_0_var(--color-ink)] sm:px-7"
    >
      <div
        aria-hidden="true"
        className="ticket-edge absolute inset-x-0 -top-[1.5px] h-2.5"
      />

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="font-mono text-xs tracking-[1.5px] text-rust">
            LANGKAH 2 · SLIP BOOKING
          </span>
          <span
            className="font-mono text-xs tracking-[1.5px] text-muted"
            aria-live="polite"
          >
            {filled}/{required.length} WAJIB TERISI
          </span>
        </div>
        <h2
          id={`${uid}-title`}
          className="font-serif text-[32px] leading-tight font-normal"
        >
          Isi data <i className="text-ochre">pembeli</i>
        </h2>
        <p className="text-[15px] text-muted">
          Cukup beberapa kolom, tanpa daftar akun. Data ini masuk ke pesan
          WhatsApp untuk {count} kartu di keranjangmu.
        </p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-x-5 gap-y-5">
        <Field id={ids.name} label="Nama" error={errors.name}>
          <input
            ref={nameRef}
            id={ids.name}
            className={inputCls}
            type="text"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            placeholder="mis. Rina Wulandari"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${ids.name}-msg` : undefined}
          />
        </Field>
        <Field
          id={ids.city}
          label="Kota"
          error={errors.city}
          hint="Untuk hitung ongkir"
        >
          <input
            ref={cityRef}
            id={ids.city}
            className={inputCls}
            type="text"
            name="city"
            autoComplete="address-level2"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, city: true }))}
            placeholder="mis. Jakarta Barat"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={`${ids.city}-msg`}
          />
        </Field>
      </div>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2 flex items-baseline gap-2 text-[15px] font-semibold">
          Pengiriman
          <span aria-hidden="true" className="text-rust">
            *
          </span>
        </legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
          {SHIPPING_OPTIONS.map((o) => {
            const on = shipping === o;
            return (
              <label
                key={o}
                className={`flex min-h-[64px] cursor-pointer items-start gap-3 rounded-[2px] border-[1.5px] p-3.5 transition-colors has-[:focus-visible]:shadow-[0_0_0_3px_rgba(178,58,38,.25)] ${
                  on
                    ? "border-ink bg-white shadow-[3px_3px_0_var(--color-ink)]"
                    : "border-ink/40 bg-white/50 hover:border-ink"
                }`}
              >
                <input
                  type="radio"
                  name={ids.ship}
                  value={o}
                  checked={on}
                  onChange={() => setShipping(o)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 flex-none items-center justify-center rounded-full border-[1.5px] border-ink ${on ? "bg-ink" : "bg-white"}`}
                >
                  {on && <span className="h-2 w-2 rounded-full bg-paper" />}
                </span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-semibold">{o}</span>
                  <span className="text-[13px] text-muted">
                    {SHIPPING_HINT[o]}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
        {withAddress && (
          <div className="mt-2 animate-[field-in_.22s_var(--ease-snap)] border-l-[3px] border-ink/20 pl-4">
            <Field
              id={ids.address}
              label="Alamat lengkap"
              error={errors.address}
              hint="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kode pos"
            >
              <textarea
                ref={addressRef}
                id={ids.address}
                name="address"
                rows={3}
                autoComplete="street-address"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                onBlur={() => setTouched((t) => ({ ...t, address: true }))}
                placeholder="mis. Jl. Melati No. 12, RT 03/RW 05, Kebon Jeruk, 11530"
                aria-invalid={Boolean(errors.address)}
                aria-describedby={`${ids.address}-msg`}
                className={`${inputCls} h-auto min-h-[96px] resize-y py-3`}
              />
            </Field>
          </div>
        )}
      </fieldset>

      <Field id={ids.note} label="Catatan" optional>
        <textarea
          id={ids.note}
          name="note"
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="mis. minta foto tambahan atau video kondisi"
          className={`${inputCls} h-auto min-h-[72px] resize-y py-3`}
        />
      </Field>

      <div className="flex flex-col gap-2 border-t-[1.5px] border-dashed border-ink/50 pt-4">
        <button
          type="button"
          aria-expanded={showPreview}
          aria-controls={`${uid}-preview`}
          onClick={() => setShowPreview((v) => !v)}
          className="flex cursor-pointer items-center justify-between font-mono text-[11px] tracking-[1.5px] text-muted hover:text-ink"
        >
          PRATINJAU PESAN WHATSAPP
          <span aria-hidden="true">
            {showPreview ? "SEMBUNYIKAN −" : "LIHAT +"}
          </span>
        </button>
        {showPreview && (
          <output
            id={`${uid}-preview`}
            className="max-w-[92%] self-end rounded-[14px_14px_4px_14px] bg-bubble/70 px-3.5 py-3 text-[13px] leading-[1.55] whitespace-pre-line text-ink-soft"
          >
            {msg}
          </output>
        )}
      </div>

      <button
        type="submit"
        aria-disabled={busy}
        className="flex min-h-[56px] cursor-pointer aria-disabled:cursor-wait aria-disabled:opacity-70 items-center justify-center gap-2.5 rounded-[2px] bg-ink p-[18px] text-[17px] font-semibold text-paper transition-transform hover:-translate-y-0.5"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-wa)"
          strokeWidth="2.2"
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 0 1-13.5 7.8L3 21l1.2-4.4A9 9 0 1 1 21 12z" />
        </svg>
        {busy ? "Memeriksa stok terbaru…" : "Kirim booking ke WhatsApp"}
      </button>
      <span className="text-center font-hand text-[22px] text-rust">
        kartu ditahan {site.holdDuration} setelah admin konfirmasi
      </span>
    </form>
  );
}

const STEPS = [
  { label: "Pilih lot", short: "Pilih lot" },
  { label: "Isi data pembeli", short: "Data pembeli" },
  { label: "Kirim di WhatsApp", short: "Kirim WA" },
];

/**
 * Penanda alur checkout. `current` mulai 0.
 * HP: 3 kolom sama lebar (lingkaran di atas, label pendek di bawah, garis penghubung).
 * sm+: satu baris lingkaran + label + garis.
 */
export function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol
      aria-label="Langkah booking"
      className="mb-10 grid grid-cols-3 sm:flex sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-2"
    >
      {STEPS.map((s, i) => {
        const done = i < current;
        const now = i === current;
        const last = i === STEPS.length - 1;
        return (
          <li
            key={s.label}
            aria-current={now ? "step" : undefined}
            className="relative flex flex-col items-center gap-1.5 sm:flex-row sm:gap-3"
          >
            {/* garis penghubung HP: dari tengah lingkaran ini ke tengah lingkaran berikutnya */}
            {!last && (
              <span
                aria-hidden="true"
                className={`absolute top-4 left-[calc(50%+20px)] h-px w-[calc(100%-40px)] sm:hidden ${done ? "bg-ink" : "bg-ink/30"}`}
              />
            )}
            <span
              className={`relative flex h-8 w-8 flex-none items-center justify-center rounded-full border-[1.5px] font-mono text-[13px] ${
                done
                  ? "border-ink bg-ink text-paper"
                  : now
                    ? "border-rust bg-rust text-ivory"
                    : "border-ink/40 bg-paper text-muted"
              }`}
            >
              {done ? "✓" : i + 1}
            </span>
            <span
              className={`text-center text-[12px] leading-tight sm:text-left sm:text-[15px] ${now ? "font-semibold text-ink" : done ? "text-ink" : "text-muted"}`}
            >
              <span className="sm:hidden">{s.short}</span>
              <span className="hidden sm:inline">{s.label}</span>
              {done && <span className="sr-only"> (selesai)</span>}
            </span>
            {!last && (
              <span
                aria-hidden="true"
                className="hidden h-px w-14 bg-ink/40 sm:block"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
