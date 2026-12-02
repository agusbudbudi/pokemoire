import type { NextConfig } from "next";

/**
 * Host gambar kartu yang diizinkan (CDN/storage admin), dipisah koma.
 * Contoh: CATALOG_IMAGE_HOSTS=abcd.supabase.co,res.cloudinary.com
 */
const imageHosts = (process.env.CATALOG_IMAGE_HOSTS ?? "")
  .split(",")
  .map((h) => h.trim())
  .filter(Boolean);

/** Foto yang di-upload dari admin (Vercel Blob, public store). */
const BLOB_HOST = "*.public.blob.vercel-storage.com";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: [BLOB_HOST, ...imageHosts].map((hostname) => ({
      protocol: "https" as const,
      hostname,
    })),
  },
  experimental: {
    // upload foto admin lewat Server Action (foto besar dikecilkan di browser)
    serverActions: { bodySizeLimit: "4.5mb" },
  },
};

export default nextConfig;
