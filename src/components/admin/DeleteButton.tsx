"use client";

import { type ReactNode, useState } from "react";
import { useFormStatus } from "react-dom";

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="cursor-pointer rounded-[2px] bg-rust px-4 py-2 font-semibold text-paper disabled:opacity-60"
    >
      {pending ? "Menghapus…" : "Ya, hapus permanen"}
    </button>
  );
}

/** Hapus dengan konfirmasi dua langkah (tanpa dialog browser). */
export function DeleteButton({
  id,
  label,
  action,
  children,
}: {
  id: string;
  /** teks tombol awal, mis. "Hapus lot" */
  label: string;
  /** Server Action yang menerima FormData { id } */
  action: (fd: FormData) => Promise<void>;
  /** kalimat konfirmasi */
  children: ReactNode;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="cursor-pointer rounded-[2px] border-[1.5px] border-rust px-4 py-2 font-semibold text-rust hover:bg-rust hover:text-paper"
      >
        {label}
      </button>
    );
  }
  return (
    <form
      action={action}
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-[2px] border-[1.5px] border-rust bg-ivory p-3"
    >
      <input type="hidden" name="id" value={id} />
      <span className="text-sm">{children}</span>
      <ConfirmButton />
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="cursor-pointer px-2 py-2 underline"
      >
        Batal
      </button>
    </form>
  );
}
