import Link from "next/link";
import { catalogHref } from "@/lib/catalog/query";

const CATS = [
  {
    n: "I.",
    name: "Vintage",
    desc: "Base Set, Jungle, Fossil, Neo. Era yang dulu ditukar di sekolah.",
    href: catalogHref({ era: ["vintage"] }),
  },
  {
    n: "II.",
    name: "Holo & Rare",
    desc: "Kartu berkilau, alt art, dan special illustration rare.",
    href: catalogHref({ category: ["holo-rare"] }),
  },
  {
    n: "III.",
    name: "Graded",
    desc: "Tersertifikasi PSA, BGS, dan CGC, lengkap dengan nomor cert.",
    href: catalogHref({ condition: ["graded"] }),
  },
  {
    n: "IV.",
    name: "Sealed",
    desc: "Booster pack dan box yang masih tersegel.",
    href: catalogHref({ category: ["sealed"] }),
  },
];

export function CategoryRows() {
  return (
    <section aria-label="Kategori" className="border-y-[1.5px] border-ink">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
        {CATS.map((c) => (
          <Link
            key={c.name}
            href={c.href}
            className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-3 gap-y-1.5 border-b border-ink/25 px-2 py-5 text-inherit no-underline transition-colors last:border-b-0 hover:bg-ink hover:text-paper md:flex md:flex-wrap md:gap-x-6 md:gap-y-2 md:px-4 md:py-[26px]"
          >
            <span className="font-mono text-[13px] md:w-12">{c.n}</span>
            <span className="font-serif text-[clamp(30px,5vw,44px)] leading-none tracking-[-1px] md:flex-[1_1_280px]">
              {c.name}
            </span>
            <span
              aria-hidden="true"
              className="text-[24px] transition-transform duration-300 group-hover:translate-x-2 md:order-last md:text-[28px]"
            >
              →
            </span>
            <span className="col-start-2 col-end-4 text-[14px] opacity-80 md:flex-[1_1_260px] md:text-[15px]">
              {c.desc}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
