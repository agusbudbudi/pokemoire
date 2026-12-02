"use server";

import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { requireAdmin } from "@/lib/admin/auth";

export type UploadResult = { url: string } | { error: string };

const MAX_BYTES = 4 * 1024 * 1024; // batas body function Vercel ±4,5 MB
const TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const FOLDERS = new Set(["cards", "events"]);

/** Upload foto lot / banner event ke Vercel Blob. Butuh BLOB_READ_WRITE_TOKEN. */
export async function uploadImage(formData: FormData): Promise<UploadResult> {
  await requireAdmin();

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return {
      error:
        "Upload belum aktif: buat Blob store di Vercel (BLOB_READ_WRITE_TOKEN). Sementara isi path/URL manual.",
    };
  }

  const file = formData.get("file");
  const folder = String(formData.get("folder") ?? "");
  if (!(file instanceof File) || file.size === 0)
    return { error: "File kosong." };
  if (!FOLDERS.has(folder)) return { error: "Folder tidak dikenal." };
  const ext = TYPES[file.type];
  if (!ext) return { error: "Format harus JPG, PNG, WebP, atau AVIF." };
  if (file.size > MAX_BYTES) return { error: "Maksimal 4 MB per foto." };

  try {
    const blob = await put(`${folder}/${randomUUID()}.${ext}`, file, {
      access: "public",
      contentType: file.type,
    });
    return { url: blob.url };
  } catch (err) {
    console.error("[upload]", err);
    return { error: "Upload gagal. Coba lagi." };
  }
}
