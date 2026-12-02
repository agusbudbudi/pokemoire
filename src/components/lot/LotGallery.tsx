"use client";

import { useState } from "react";
import type { Card } from "@/lib/catalog/types";
import { type ArtView, CardArt } from "./CardArt";
import { type LightboxPhoto, PhotoLightbox } from "./PhotoLightbox";

const VIEW_LABEL: Record<ArtView, string> = {
  front: "Depan",
  back: "Belakang",
  slab: "Slab",
};

export function LotGallery({
  card,
}: {
  card: Pick<Card, "name" | "energyType" | "images" | "condition">;
}) {
  const views: ArtView[] =
    card.condition.kind === "graded"
      ? ["front", "back", "slab"]
      : ["front", "back"];
  const [view, setView] = useState<ArtView>("front");
  const c = card.condition;
  const hasAnyPhoto = Boolean(
    card.images.front || card.images.back || card.images.slab,
  );
  const photos: LightboxPhoto[] = views.flatMap((v) =>
    card.images[v]
      ? [{ key: v, label: VIEW_LABEL[v], src: card.images[v]! }]
      : [],
  );
  const currentPhoto = photos.findIndex((p) => p.key === view);
  const [lightbox, setLightbox] = useState<number | null>(null);

  const art = (
    <CardArt
      card={card}
      view={view}
      label={`FOTO ${VIEW_LABEL[view].toUpperCase()}`}
      priority
      sizes="(max-width: 640px) 90vw, 420px"
      className="!p-4 !text-[13px]"
    />
  );

  return (
    <div className="flex min-w-0 flex-[1_1_440px] flex-col items-center gap-6">
      <div className="relative w-full max-w-[420px] py-6">
        <div className="group aspect-[63/88] -rotate-3 border-[1.5px] border-ink bg-cream p-3.5 shadow-[14px_16px_0_rgba(22,24,43,.14)] transition-transform duration-500 ease-snap hover:scale-[1.02] hover:rotate-0">
          {currentPhoto >= 0 ? (
            <button
              type="button"
              onClick={() => setLightbox(currentPhoto)}
              aria-label={`Perbesar foto ${VIEW_LABEL[view].toLowerCase()} ${card.name}`}
              className="relative block h-full w-full cursor-zoom-in"
            >
              {art}
              <span
                aria-hidden="true"
                className="absolute right-2 bottom-2 flex h-10 w-10 items-center justify-center rounded-full border-[1.5px] border-ink bg-cream/95 text-ink shadow-[2px_2px_0_var(--color-ink)] transition-transform group-hover:scale-110"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5M11 8v6M8 11h6" />
                </svg>
              </span>
            </button>
          ) : (
            art
          )}
        </div>
        {c.kind === "graded" && (
          <div className="absolute top-0 right-0 flex h-[100px] w-[100px] rotate-[14deg] flex-col items-center justify-center rounded-full border-[2.5px] border-rust bg-paper/85 text-center font-mono text-rust sm:-right-6 sm:h-[120px] sm:w-[120px]">
            <span className="text-[10px] tracking-[2px]">GRADED</span>
            <span className="font-serif text-[34px] leading-none sm:text-[40px]">
              {c.grade}
            </span>
            <span className="text-[10px] tracking-[1.5px]">
              {c.company}
              {c.label ? ` · ${c.label}` : ""}
            </span>
          </div>
        )}
      </div>
      <div
        role="group"
        aria-label="Pilih foto"
        className="flex rounded-[2px] border-[1.5px] border-ink"
      >
        {views.map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => setView(v)}
            className={`cursor-pointer px-[18px] py-2.5 text-sm font-semibold ${view === v ? "bg-ink text-paper" : "text-ink hover:text-rust"}`}
          >
            {VIEW_LABEL[v]}
          </button>
        ))}
      </div>
      {!hasAnyPhoto ? (
        <span className="font-hand text-[22px] text-ochre">
          foto asli kartu segera menyusul
        </span>
      ) : currentPhoto >= 0 ? (
        <span className="font-hand text-[22px] text-ochre">
          klik foto untuk lihat detail kondisi
        </span>
      ) : (
        <span className="font-hand text-[22px] text-ochre">
          foto {VIEW_LABEL[view].toLowerCase()} segera menyusul
        </span>
      )}
      <PhotoLightbox
        photos={photos}
        index={lightbox}
        title={card.name}
        onIndex={(i) => {
          setLightbox(i);
          setView(photos[i].key as ArtView);
        }}
        onClose={() => setLightbox(null)}
      />
    </div>
  );
}
