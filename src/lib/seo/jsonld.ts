import { instagramLink, site } from "@/config/site";
import { conditionLong, lotCode, setLine } from "@/lib/catalog/labels";
import type { Card } from "@/lib/catalog/types";

const abs = (path: string) => new URL(path, site.url).toString();

/** Serialisasi aman untuk <script type="application/ld+json">. */
export function jsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": abs("/#store"),
    name: site.name,
    slogan: site.tagline,
    url: abs("/"),
    logo: abs("/brand/logo.jpg"),
    image: abs("/brand/logo.jpg"),
    address: {
      "@type": "PostalAddress",
      addressLocality: site.city,
      addressCountry: "ID",
    },
    sameAs: [instagramLink()],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      url: `https://wa.me/${site.whatsapp}`,
      availableLanguage: ["id"],
    },
  };
}

const AVAILABILITY: Record<Card["status"], string> = {
  available: "https://schema.org/InStock",
  booked: "https://schema.org/LimitedAvailability",
  sold: "https://schema.org/SoldOut",
  draft: "https://schema.org/Discontinued",
};

/** Jejak halaman lot (Beranda › Katalog › lot) untuk hasil pencarian Google. */
export function breadcrumbLd(card: Card) {
  const items = [
    { name: "Beranda", url: abs("/") },
    { name: "Katalog", url: abs("/katalog") },
    { name: `${card.name} · ${lotCode(card.lotNumber)}`, url: abs(`/katalog/${card.slug}`) },
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/** Data terstruktur Product untuk halaman detail lot (harga & stok di hasil Google). */
export function productLd(card: Card) {
  const url = abs(`/katalog/${card.slug}`);
  const images = [card.images.front, card.images.back, card.images.slab]
    .filter(Boolean)
    .map((i) => abs(i!));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: card.name,
    sku: lotCode(card.lotNumber),
    url,
    image: images.length ? images : [abs("/brand/logo.jpg")],
    description:
      card.description ??
      `${card.name} · ${setLine(card)} · ${conditionLong(card.condition)}`,
    category: "Kartu Pokémon TCG",
    brand: { "@type": "Brand", name: "Pokémon TCG" },
    additionalProperty: [
      { "@type": "PropertyValue", name: "Set", value: card.setName },
      { "@type": "PropertyValue", name: "Tahun", value: card.releaseYear },
      {
        "@type": "PropertyValue",
        name: "Kondisi",
        value: conditionLong(card.condition),
      },
      ...(card.cardNumber
        ? [{ "@type": "PropertyValue", name: "Nomor", value: card.cardNumber }]
        : []),
    ],
    offers: {
      "@type": "Offer",
      url,
      price: card.price,
      priceCurrency: "IDR",
      availability: AVAILABILITY[card.status],
      // raw/graded = kartu bekas koleksi; sealed = baru tersegel
      itemCondition:
        card.condition.kind === "sealed"
          ? "https://schema.org/NewCondition"
          : "https://schema.org/UsedCondition",
      seller: { "@id": abs("/#store") },
    },
  };
}
