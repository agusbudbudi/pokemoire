/**
 * Konfigurasi toko. Isi lewat environment variable (lihat .env.example).
 * Nilai default berupa placeholder yang jelas terlihat kalau lupa di-set.
 */
function vercelUrl(): string | undefined {
  const host =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_URL;
  return host ? `https://${host}` : undefined;
}

export const site = {
  name: "Pokémoire",
  tagline: "Memories in every card",
  /**
   * URL utama situs untuk link kanonis, sitemap, dan gambar share.
   * Kosong di Vercel → production: domain produksi project; preview: URL
   * deployment itu sendiri (supaya gambar share preview menunjuk ke preview,
   * bukan ke produksi yang belum punya perubahannya).
   */
  url: process.env.NEXT_PUBLIC_SITE_URL || vercelUrl() || "http://localhost:3000",
  /** format internasional tanpa +, mis. 6281234567890 */
  whatsapp: process.env.NEXT_PUBLIC_WA_NUMBER ?? "62XXXXXXXXXX",
  instagram: process.env.NEXT_PUBLIC_IG_HANDLE ?? "@pokemoire",
  city: process.env.NEXT_PUBLIC_CITY ?? "Medan",
  /** label edisi di strip atas beranda */
  edition:
    process.env.NEXT_PUBLIC_EDITION_LABEL ?? "VOL. 07 / KATALOG DESEMBER 2026",
  /** lama kartu ditahan setelah admin konfirmasi */
  holdDuration: "1x24 jam",
  /** tahun berdiri, untuk © di footer (statis: tahun "sekarang" butuh render dinamis) */
  since: 2026,
};

export function instagramLink(): string {
  return `https://instagram.com/${site.instagram.replace(/^@/, "")}`;
}

export function waLink(text?: string): string {
  const base = `https://wa.me/${site.whatsapp}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
