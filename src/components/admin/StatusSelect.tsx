"use client";

import { useTransition } from "react";

/** Ganti status langsung dari tabel; tersimpan begitu pilihan berubah. */
export function StatusSelect({
  id,
  status,
  label,
  options,
  action,
}: {
  id: string;
  status: string;
  /** nama item, untuk label aksesibel */
  label: string;
  /** value → label */
  options: Record<string, string>;
  /** Server Action yang menerima FormData { id, status } */
  action: (fd: FormData) => Promise<void>;
}) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label={`Status ${label}`}
      defaultValue={status}
      disabled={pending}
      onChange={(e) => {
        const fd = new FormData();
        fd.set("id", id);
        fd.set("status", e.currentTarget.value);
        start(() => action(fd));
      }}
      className="cursor-pointer rounded-[2px] border border-mist bg-cream px-2 py-1 font-mono text-xs disabled:opacity-50"
    >
      {Object.entries(options).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </select>
  );
}
