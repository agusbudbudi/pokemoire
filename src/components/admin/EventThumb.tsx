import Image from "next/image";
import { EVENT_KIND } from "@/lib/events/format";
import type { StoreEvent } from "@/lib/events/types";

const ART = {
  cards: { src: "/illustrations/cards.png", w: 1200, h: 800 },
  chest: { src: "/illustrations/chest.png", w: 1000, h: 979 },
} as const;

/** Thumbnail banner event (4:5, feed Instagram). Tanpa foto = ilustrasi bawaan jenis event, seperti di beranda. */
export function EventThumb({
  event,
}: {
  event: Pick<StoreEvent, "title" | "image" | "kind">;
}) {
  const art = ART[EVENT_KIND[event.kind].art];
  return (
    <div className="relative flex aspect-[4/5] w-12 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-ink/20 bg-ink">
      {event.image ? (
        <Image
          src={event.image}
          alt=""
          fill
          sizes="48px"
          className="object-cover"
        />
      ) : (
        <Image
          src={art.src}
          alt=""
          width={art.w}
          height={art.h}
          sizes="40px"
          className="h-auto w-[85%]"
        />
      )}
    </div>
  );
}
