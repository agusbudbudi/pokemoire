import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // keranjang = data per pengunjung; api & admin = internal
      disallow: ["/keranjang", "/api/", "/admin"],
    },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
