"use client";

import { type ChangeEvent, useId, useState, useTransition } from "react";
import { uploadImage } from "@/app/admin/upload-actions";

const MAX_EDGE = 1600;
const SHRINK_ABOVE_BYTES = 1.5 * 1024 * 1024;

/**
 * Tombol upload foto ke Vercel Blob. Bukan <form> (tidak boleh bersarang di
 * form lot/event): file dikirim langsung ke Server Action, URL hasilnya
 * diteruskan lewat onUploaded untuk mengisi input path/URL.
 * Foto besar (mis. dari kamera HP) dikecilkan dulu di browser ke sisi
 * terpanjang 1600 px WebP, supaya muat di batas body function Vercel.
 */
export function ImageUpload({
  folder,
  onUploaded,
  disabled,
}: {
  folder: "cards" | "events";
  onUploaded: (url: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function onChange(ev: ChangeEvent<HTMLInputElement>) {
    const input = ev.currentTarget;
    const file = input.files?.[0];
    input.value = ""; // pilih file yang sama lagi tetap memicu onChange
    if (!file) return;
    setError(undefined);
    startTransition(async () => {
      try {
        const fd = new FormData();
        fd.set("folder", folder);
        fd.set("file", await shrink(file));
        const res = await uploadImage(fd);
        if ("error" in res) setError(res.error);
        else onUploaded(res.url);
      } catch {
        setError("Upload gagal. Coba lagi.");
      }
    });
  }

  return (
    <div className="mt-1.5">
      <label
        htmlFor={id}
        aria-disabled={disabled || pending}
        className="inline-block cursor-pointer font-mono text-[11px] tracking-[1.5px] text-rust hover:underline aria-disabled:cursor-wait aria-disabled:opacity-60"
      >
        {pending ? "MENGUNGGAH…" : "↑ UPLOAD FOTO"}
      </label>
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={onChange}
        disabled={disabled || pending}
        className="sr-only"
      />
      {error && (
        <p role="alert" className="mt-1 text-xs text-rust">
          {error}
        </p>
      )}
    </div>
  );
}

async function shrink(file: File): Promise<File> {
  if (file.size <= SHRINK_ABOVE_BYTES) return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) =>
    canvas.toBlob(r, "image/webp", 0.86),
  );
  if (!blob) return file;
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".webp", {
    type: "image/webp",
  });
}
