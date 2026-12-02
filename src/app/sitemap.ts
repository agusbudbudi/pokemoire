import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { listSitemap } from "@/lib/catalog";

const abs = (path: string) => new URL(path, site.url).toString();

/**
 * /sitemap.xml: beranda, katalog, dan setiap lot publik.
 * URL katalog dengan filter tidak dimasukkan (duplikat konten).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lots = await listSitemap();
  const latest = lots.reduce(
    (max, l) => (l.updatedAt > max ? l.updatedAt : max),
    "1970-01-01T00:00:00Z",
  );

  return [
    {
      url: abs("/"),
      lastModified: latest,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: abs("/katalog"),
      lastModified: latest,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: abs("/faq"),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    ...lots.map((l) => ({
      url: abs(`/katalog/${l.slug}`),
      lastModified: l.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: l.image ? [abs(l.image)] : undefined,
    })),
  ];
}
