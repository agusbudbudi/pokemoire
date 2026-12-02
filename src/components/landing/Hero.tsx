import Image from "next/image";
import Link from "next/link";
import { CardArt, CardFrame } from "@/components/lot/CardArt";
import { lotHref } from "@/components/lot/LotCard";
import { HeroDarkMarker } from "./HeroDarkMarker";
import { conditionShort, lotCode } from "@/lib/catalog/labels";
import type { Card } from "@/lib/catalog/types";

/** Posisi tiga kartu bertumpuk; index = urutan heroOrder (1, 2, 3). */
const SLOTS = [
  { left: "4%", top: 60, rotate: -9, z: 1 },
  { left: "52%", top: 40, rotate: 8, z: 1 },
  { left: "27%", top: 110, rotate: -1, z: 2 },
];

type Cloud = {
  n: number;
  w: number;
  h: number;
  /** posisi + ukuran (CSS) */
  style: React.CSSProperties;
  /** durasi drift (detik) & arah */
  drift: number;
  className?: string;
};

/** Ukuran asli file public/illustrations/clouds/cloud-N.png */
const CLOUD_SIZE: Record<number, [number, number]> = {
  0: [899, 391],
};

function CloudImg({
  n,
  style,
  drift,
  className = "",
  sizes,
}: Omit<Cloud, "w" | "h"> & { sizes?: string }) {
  const [w, h] = CLOUD_SIZE[n];
  return (
    <Image
      src={`/illustrations/clouds/cloud-${n}.png`}
      alt=""
      aria-hidden="true"
      width={w}
      height={h}
      sizes={sizes ?? (typeof style.width === "string" ? style.width : "400px")}
      className={`pointer-events-none absolute h-auto select-none animate-[cloud-drift_var(--d)_ease-in-out_infinite_alternate] ${className}`}
      style={{ ...style, ["--d" as string]: `${drift}s` }}
    />
  );
}

function Stamp() {
  return (
    <svg
      className="absolute right-0 bottom-2.5 z-10 h-[110px] w-[110px] animate-spin-slow sm:h-[150px] sm:w-[150px]"
      viewBox="0 0 150 150"
      role="img"
      aria-label="Stempel: 100% original, dicek manual, Pokémoire"
    >
      <defs>
        <path
          id="stamp-circle"
          d="M75 75 m-56 0 a56 56 0 1 1 112 0 a56 56 0 1 1 -112 0"
        />
      </defs>
      <circle
        cx="75"
        cy="75"
        r="72"
        fill="var(--color-ink)"
        stroke="var(--color-gold)"
        strokeWidth="2"
      />
      <circle
        cx="75"
        cy="75"
        r="40"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="1.5"
      />
      <text
        fontFamily="var(--font-plex-mono)"
        fontSize="12.5"
        letterSpacing="3"
        fill="var(--color-gold)"
      >
        <textPath href="#stamp-circle">
          100% ORIGINAL · DICEK MANUAL · POKÉMOIRE ·
        </textPath>
      </text>
      <path
        d="M60 76l10 10 20-22"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Hero({ cards }: { cards: Card[] }) {
  return (
    // -mt/pt: hero naik ke bawah header sticky (tinggi 72px + border).
    <div className="-mt-[73.5px] overflow-y-clip bg-ink pt-[73.5px] text-paper">
      <HeroDarkMarker />
      <section className="relative mx-auto flex max-w-[1280px] flex-wrap items-center gap-12 px-4 pt-12 pb-20 sm:px-8 sm:pt-[72px] sm:pb-24">
        {/* awan terbesar, terpotong di garis bawah hero.
            HP: rata tengah & sedikit lebih tinggi. Desktop (md+): pojok kanan bawah.
            Pemusatan pakai left 50% + margin negatif (bukan transform, dipakai animasi). */}
        <CloudImg
          n={0}
          drift={24}
          sizes="(max-width: 767px) 480px, 56vw"
          className="bottom-[-70px] left-1/2 -ml-[240px] w-[480px] md:right-[-12%] md:bottom-[-110px] md:left-auto md:ml-0 md:w-[clamp(420px,56vw,820px)]"
          style={{}}
        />

        <div className="relative z-10 min-w-0 flex-[1_1_520px] text-center md:text-left">
          <div className="mb-7 font-mono text-[13px] tracking-[2px] text-gold">
            № 001 / ARSIP KOLEKTOR
          </div>
          <h1 className="m-0 font-serif text-[clamp(52px,7vw,104px)] leading-[0.95] font-normal tracking-[-2px]">
            Kenangan,
            <br />
            <i className="text-gold">dikurasi</i> kartu
            <br />
            demi kartu.
          </h1>
          <p className="mx-auto mt-8 max-w-[480px] text-lg leading-relaxed text-mist md:mx-0">
            Kartu Pokémon original dari era Base Set sampai rilis terbaru.
            Setiap kartu kami foto, cek kondisinya, dan catat seperti barang
            lelang. Kamu tinggal pilih, lalu booking lewat WhatsApp.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 md:justify-start">
            <Link
              href="/katalog"
              className="rounded-[2px] bg-rust px-[30px] py-[18px] text-base font-semibold text-ivory no-underline shadow-[4px_4px_0_var(--color-gold)] transition-transform hover:-translate-y-0.5 hover:text-ivory"
            >
              Lihat Lot Minggu Ini
            </Link>
            <Link
              href="#cara"
              className="text-base font-semibold text-paper underline-offset-[6px] hover:text-gold"
            >
              Cara booking
            </Link>
          </div>
        </div>

        <div className="relative z-10 h-[420px] min-w-0 flex-[1_1_460px] sm:h-[520px]">
          {cards.slice(0, 3).map((card, i) => {
            const s = SLOTS[i];
            return (
              <Link
                key={card.id}
                href={lotHref(card)}
                aria-label={`${lotCode(card.lotNumber)}, ${card.name}`}
                className="absolute block w-[clamp(150px,44%,230px)] no-underline transition-transform duration-[400ms] ease-snap hover:!-translate-y-2.5 hover:!rotate-0"
                style={{
                  left: s.left,
                  top: s.top,
                  transform: `rotate(${s.rotate}deg)`,
                  zIndex: s.z,
                }}
              >
                <CardFrame className="flex flex-col gap-2 shadow-[8px_10px_0_rgba(0,0,0,.35)]">
                  <div className="min-h-0 flex-1">
                    <CardArt
                      card={card}
                      label="FOTO KARTU"
                      priority
                      sizes="230px"
                    />
                  </div>
                  <div className="flex justify-between font-mono text-[11px] text-ink">
                    <span>{lotCode(card.lotNumber)}</span>
                    <span>{conditionShort(card.condition)}</span>
                  </div>
                </CardFrame>
              </Link>
            );
          })}
          <Stamp />
          <span className="absolute top-0 left-0 z-10 -rotate-[4deg] font-hand text-[26px] text-gold sm:text-[28px]">
            kondisi dicek satu-satu ↘
          </span>
        </div>
      </section>
    </div>
  );
}
