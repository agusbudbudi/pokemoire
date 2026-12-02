import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { site } from "@/config/site";

/**
 * Gambar Open Graph (preview saat link dibagikan di WhatsApp, IG, FB, X).
 * Dirender lewat next/og (Satori): hanya flexbox, font TTF, gambar JPG/PNG
 * (foto WebP/AVIF dikonversi dulu, lihat photoDataUrl).
 * Aset brand dibaca sekali di module scope (budget total ±500 KB).
 */

export const OG_SIZE = { width: 1200, height: 630 };

export const C = {
  ink: "#16182b",
  inkSoft: "#22253c",
  paper: "#f2eadb",
  cream: "#fffcf5",
  gold: "#e2b65c",
  mist: "#c9c2b0",
  rust: "#b23a26",
};

const ASSETS = path.join(process.cwd(), "src/assets/og");
const dataUrl = (buf: Buffer, mime: string) =>
  `data:${mime};base64,${buf.toString("base64")}`;

export const LOGO = dataUrl(await readFile(path.join(ASSETS, "logo.png")), "image/png");
export const LOGO_RATIO = 471 / 372; // lebar / tinggi logo.png

/** Domain tanpa protokol untuk footer gambar, mis. "pokemoire.id". */
export function siteHost(): string {
  try {
    return new URL(site.url).host.replace(/^www\./, "");
  } catch {
    return site.name;
  }
}

function sniffMime(buf: Uint8Array): string | null {
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e) return "image/png";
  return null;
}

const MAX_BYTES = 6 * 1024 * 1024;

/** Ambil byte foto. MELEMPAR saat gagal jaringan supaya kegagalan tidak ikut di-cache. */
async function readPhotoBytes(src: string): Promise<Uint8Array | null> {
  if (src.startsWith("https://")) {
    const res = await fetch(src, { signal: AbortSignal.timeout(8000) });
    if (res.status === 404) return null; // memang tidak ada: aman di-cache
    if (!res.ok) throw new Error(`foto ${res.status}`);
    return new Uint8Array(await res.arrayBuffer());
  }
  if (/^\/(?![/\\])/.test(src)) {
    // path di public/: ada di disk saat build; di Vercel runtime public/ tidak
    // ikut dibundel ke function, jadi ambil lewat URL situs
    try {
      return await readFile(path.join(process.cwd(), "public", path.normalize(src)));
    } catch {
      const res = await fetch(new URL(src, site.url), { signal: AbortSignal.timeout(8000) });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`foto ${res.status}`);
      return new Uint8Array(await res.arrayBuffer());
    }
  }
  return null;
}

/**
 * Foto sebagai data URL JPG/PNG (format yang didukung Satori). WebP/AVIF
 * (mis. foto lama hasil upload admin) dikonversi ke JPEG lewat sharp.
 * Hasil sukses di-cache berhari-hari; error jaringan dilempar dari dalam
 * cache sehingga TIDAK tersimpan dan dicoba lagi di request berikutnya.
 */
async function photoDataUrl(src: string): Promise<string | null> {
  "use cache";
  cacheLife("days");
  const buf = await readPhotoBytes(src);
  if (!buf || buf.byteLength > MAX_BYTES) return null;
  const mime = sniffMime(buf);
  if (mime) return dataUrl(Buffer.from(buf), mime);
  try {
    const { default: sharp } = await import("sharp");
    const jpg = await sharp(buf)
      .resize({ width: 800, height: 1100, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 85 })
      .toBuffer();
    return dataUrl(jpg, "image/jpeg");
  } catch {
    return null; // bukan gambar yang bisa dibaca
  }
}

/** Foto kartu untuk gambar OG, null kalau tidak ada / gagal (tampil logo). */
export async function loadPhoto(src: string | undefined): Promise<string | null> {
  if (!src) return null;
  try {
    return await photoDataUrl(src);
  } catch {
    return null;
  }
}

/** Pil tombol ajakan, sama untuk semua gambar. */
export function CtaPill({ text }: { text: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: C.gold,
        color: C.ink,
        fontSize: 26,
        padding: "14px 26px",
        borderRadius: 999,
      }}
    >
      <div
        style={{
          display: "flex",
          width: 14,
          height: 14,
          borderRadius: 999,
          background: "#25D366",
        }}
      />
      {text}
    </div>
  );
}

/** Garis emas tipis di tepi gambar, memberi kesan bingkai kartu. */
export function Frame() {
  return (
    <div
      style={{
        position: "absolute",
        top: 18,
        left: 18,
        right: 18,
        bottom: 18,
        border: `2px solid ${C.gold}55`,
        borderRadius: 18,
        display: "flex",
      }}
    />
  );
}
