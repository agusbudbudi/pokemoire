import Image from "next/image";
import { ENERGY } from "@/lib/catalog/labels";
import type { Card } from "@/lib/catalog/types";

export type ArtView = "front" | "back" | "slab";

/**
 * Isi "foto" kartu. Kalau admin sudah upload foto untuk view tsb, tampil
 * fotonya; kalau belum, tampil ilustrasi tiga kartu dengan pendar warna tipe energi.
 */
export function CardArt({
  card,
  view = "front",
  label,
  sizes = "(max-width: 640px) 50vw, 280px",
  priority,
  className = "",
}: {
  card: Pick<Card, "name" | "energyType" | "images">;
  view?: ArtView;
  /** teks kecil di pojok placeholder, mis. "FOTO KARTU" */
  label?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const src = card.images[view];
  if (src) {
    return (
      <div className={`relative h-full w-full overflow-hidden ${className}`}>
        <Image
          src={src}
          alt={`${card.name}, foto ${view}`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover"
        />
      </div>
    );
  }
  // Placeholder: ilustrasi tiga kartu di atas latar gelap + pendar warna tipe energi.
  const color = ENERGY[card.energyType].color;
  return (
    <div
      role="img"
      aria-label={`${card.name}, foto belum tersedia`}
      className={`relative flex h-full w-full items-end overflow-hidden p-2.5 font-mono text-[11px] tracking-[1px] text-ivory ${className}`}
      style={{
        backgroundColor: "var(--color-ink)",
        backgroundImage: `radial-gradient(rgba(242,234,219,.10) 1.2px, transparent 1.6px), radial-gradient(circle at 50% 45%, ${color}8c, transparent 72%)`,
        backgroundSize: "9px 9px, 100% 100%",
      }}
    >
      <Image
        src="/illustrations/cards.png"
        alt=""
        aria-hidden="true"
        width={1200}
        height={800}
        sizes={sizes}
        priority={priority}
        className="pointer-events-none absolute top-1/2 left-1/2 h-auto w-[92%] -translate-x-1/2 -translate-y-[56%] select-none"
      />
      {label && <span className="relative">{label}</span>}
    </div>
  );
}

/** Bingkai kartu: kertas krem, garis tinta, rasio kartu 63:88. */
export function CardFrame({
  children,
  pad = 10,
  className = "",
  style,
}: {
  children: React.ReactNode;
  pad?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`aspect-[63/88] border-[1.5px] border-ink bg-cream ${className}`}
      style={{ padding: pad, ...style }}
    >
      {children}
    </div>
  );
}
