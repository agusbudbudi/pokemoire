import Image from "next/image";
import Link from "next/link";
import { instagramLink, site, waLink } from "@/config/site";
import { catalogHref } from "@/lib/catalog/query";

const GROUPS = [
  {
    title: "JELAJAHI",
    links: [
      { href: "/katalog", label: "Semua lot" },
      { href: catalogHref({ era: ["vintage"] }), label: "Vintage" },
      { href: catalogHref({ condition: ["graded"] }), label: "Graded" },
      { href: catalogHref({ category: ["sealed"] }), label: "Sealed" },
    ],
  },
  {
    title: "BANTUAN",
    links: [
      { href: "/#cara", label: "Cara booking" },
      { href: "/faq", label: "Tanya jawab" },
      { href: "/faq#kondisi", label: "Panduan kondisi" },
      { href: "/keranjang", label: "Keranjang" },
    ],
  },
];

function ContactIcon({ kind }: { kind: "wa" | "ig" | "pin" }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "flex-none text-gold",
  };
  if (kind === "wa")
    return (
      <svg {...common}>
        <path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.1-4.2A8.5 8.5 0 1 1 20.5 12Z" />
        <path d="M9.3 8.4c.3 1.9 2.2 4.1 4.1 4.9l1-.9 1.6.7-.3 1.4c-2.9.4-6.6-3.1-6.9-6l1.3-.4.7 1.5-.9 1" />
      </svg>
    );
  if (kind === "ig")
    return (
      <svg {...common}>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

const linkCls =
  "inline-flex min-h-[32px] items-center text-paper/85 no-underline hover:text-gold";
const titleCls = "mb-3 font-mono text-[11px] tracking-[2px] text-gold";

/**
 * Footer: brand | jelajahi | bantuan | kontak (desktop 4 kolom),
 * HP: brand, lalu jelajahi+bantuan berdampingan, lalu kontak.
 */
export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-6 gap-y-10 px-4 pt-14 pb-10 sm:px-8 md:grid-cols-[1.6fr_1fr_1fr_1.2fr] md:gap-x-10">
        {/* brand */}
        <div className="col-span-2 flex flex-col gap-4 md:col-span-1">
          <Link
            href="/"
            aria-label="Pokémoire, ke beranda"
            className="self-start"
          >
            <Image
              src="/brand/logo-transparent.png"
              alt="Pokémoire"
              width={471}
              height={372}
              className="h-[64px] w-auto"
            />
          </Link>
          <p className="max-w-[320px] text-[15px] leading-relaxed text-mist">
            Kartu Pokémon original, dicek satu per satu dan dicatat seperti
            barang lelang. Booking cukup lewat WhatsApp.
          </p>
          <span className="font-hand text-[22px] text-gold">
            {site.tagline.toLowerCase()}
          </span>
        </div>

        {/* link */}
        {GROUPS.map((g) => (
          <nav
            key={g.title}
            aria-label={g.title.toLowerCase()}
            className="flex flex-col"
          >
            <h2 className={titleCls}>{g.title}</h2>
            <ul className="flex flex-col">
              {g.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* kontak */}
        <div className="col-span-2 flex flex-col md:col-span-1">
          <h2 className={titleCls}>KONTAK</h2>
          <ul className="flex flex-col gap-1">
            <li>
              <a
                href={waLink()}
                target="_blank"
                rel="noopener"
                className={`${linkCls} gap-2.5`}
              >
                <ContactIcon kind="wa" />
                WhatsApp {site.whatsapp}
              </a>
            </li>
            <li>
              <a
                href={instagramLink()}
                target="_blank"
                rel="noopener"
                className={`${linkCls} gap-2.5`}
              >
                <ContactIcon kind="ig" />
                Instagram {site.instagram}
              </a>
            </li>
            <li className="inline-flex min-h-[32px] items-center gap-2.5 text-paper/85">
              <ContactIcon kind="pin" />
              {site.city}, kirim ke seluruh Indonesia
            </li>
          </ul>
          <a
            href={waLink("Halo Pokémoire, saya mau tanya: ")}
            target="_blank"
            rel="noopener"
            className="mt-5 inline-flex min-h-[44px] items-center justify-center self-start rounded-[2px] bg-gold px-5 text-sm font-semibold text-ink no-underline transition-transform hover:-translate-y-0.5 hover:text-ink"
          >
            Chat admin →
          </a>
        </div>
      </div>

      {/* baris bawah */}
      <div className="border-t border-paper/15">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-2 px-4 py-5 font-mono text-[11px] tracking-[1px] text-paper/60 sm:px-8 md:flex-row md:items-center md:justify-between">
          <span>
            © {site.since} {site.name.toUpperCase()} · MEMORIES IN EVERY CARD
          </span>
          <span className="max-w-[560px] normal-case tracking-normal md:text-right">
            Pokémon adalah merek dagang Nintendo, Creatures, dan GAME FREAK.
            Pokémoire toko kartu independen dan tidak berafiliasi dengan
            pemegang merek.
          </span>
        </div>
      </div>
    </footer>
  );
}
