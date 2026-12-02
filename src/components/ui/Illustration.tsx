import Image from "next/image";

const SRC = {
  cards: { src: "/illustrations/cards.png", w: 1200, h: 800 },
  chest: { src: "/illustrations/chest.png", w: 1000, h: 979 },
} as const;

/** Ilustrasi dekoratif (alt kosong) untuk tampilan kosong / 404. */
export function Illustration({
  name,
  width,
  className = "",
}: {
  name: keyof typeof SRC;
  /** lebar tampil maksimum dalam px */
  width: number;
  className?: string;
}) {
  const s = SRC[name];
  return (
    <Image
      src={s.src}
      alt=""
      width={s.w}
      height={s.h}
      sizes={`${width}px`}
      className={`h-auto w-full ${className}`}
      style={{ maxWidth: width }}
    />
  );
}
