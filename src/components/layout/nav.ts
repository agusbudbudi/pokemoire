import { catalogHref } from "@/lib/catalog/query";

export interface NavItem {
  href: string;
  label: string;
  /** penanda aktif berdasarkan pathname */
  match?: (pathname: string) => boolean;
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/katalog",
    label: "Katalog",
    match: (p) => p.startsWith("/katalog"),
  },
  { href: catalogHref({ era: ["vintage"] }), label: "Vintage" },
  { href: catalogHref({ condition: ["graded"] }), label: "Graded" },
  { href: "/#cara", label: "Cara Booking" },
  { href: "/faq", label: "FAQ", match: (p) => p.startsWith("/faq") },
];
