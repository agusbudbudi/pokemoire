"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

/** Komponen form admin bersama (lot & event). */

export const inputCls =
  "w-full rounded-[2px] border-[1.5px] border-ink/70 bg-cream px-3 py-2 text-base md:text-[15px] aria-[invalid=true]:border-rust disabled:opacity-60";

export function Field<K extends string>({
  name,
  label,
  hint,
  errors,
  className = "",
  children,
}: {
  name: K;
  label: string;
  hint?: ReactNode;
  errors: Partial<Record<K, string>>;
  className?: string;
  /** render-prop: terima id & atribut aria supaya label/pesan error terhubung */
  children: (a: {
    id: string;
    name: string;
    "aria-invalid": boolean;
    "aria-describedby"?: string;
  }) => ReactNode;
}) {
  const id = `f-${name}`;
  const err = errors[name];
  const descId = err || hint ? `${id}-desc` : undefined;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
      </label>
      {children({
        id,
        name,
        "aria-invalid": !!err,
        "aria-describedby": descId,
      })}
      {(err || hint) && (
        <p
          id={descId}
          className={`mt-1 text-xs ${err ? "text-rust" : "text-muted"}`}
        >
          {err ?? hint}
        </p>
      )}
    </div>
  );
}

export function Section({
  title,
  children,
  note,
}: {
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="grid grid-cols-6 gap-x-4 gap-y-4 border-t-[1.5px] border-ink pt-5 pb-8">
      <legend className="float-left col-span-6 mb-1 w-full font-serif text-2xl">
        {title}
        {note && (
          <span className="ml-3 align-middle font-sans text-xs text-muted">
            {note}
          </span>
        )}
      </legend>
      {children}
    </fieldset>
  );
}

export function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="cursor-pointer rounded-[2px] bg-ink px-6 py-3 font-semibold text-paper hover:text-gold disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Menyimpan…" : label}
    </button>
  );
}

/** Pratinjau foto dari URL bebas. `aspect` = kelas Tailwind rasio. */
export function ImagePreview({
  src,
  label,
  aspect = "aspect-[63/88]",
  emptyText = "kosong = placeholder",
}: {
  src: string;
  label: string;
  aspect?: string;
  emptyText?: string;
}) {
  // satu "/" saja: "//host" = URL host lain, jangan dipratinjau
  const ok = /^\/(?![/\\])/.test(src) || src.startsWith("https://");
  return (
    <div
      className={`flex ${aspect} w-full items-center justify-center overflow-hidden rounded-[2px] border border-dashed border-mist bg-sand/60`}
    >
      {ok ? (
        // pratinjau URL bebas dari admin; next/image butuh host terdaftar
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={`Pratinjau ${label}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="px-2 text-center font-mono text-[10px] tracking-[1px] text-muted">
          {label.toUpperCase()}
          <br />
          {emptyText}
        </span>
      )}
    </div>
  );
}

/** Pesan error umum di atas form. */
export function FormMessage({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p
      id={id}
      role="alert"
      className="mb-6 rounded-[2px] border-[1.5px] border-rust bg-ivory px-4 py-3 text-sm text-rust"
    >
      {message}
    </p>
  );
}
