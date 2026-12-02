"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export interface LightboxPhoto {
  key: string;
  label: string;
  src: string;
}

const ZOOM = 2.4;

/**
 * Foto layar penuh dengan zoom. Klik/tap foto = zoom di titik itu,
 * gerakkan pointer (atau geser jari) untuk melihat bagian lain, klik lagi = kembali.
 * <dialog> native: Esc menutup, fokus terkunci di dalam.
 */
export function PhotoLightbox({
  photos,
  index,
  title,
  onIndex,
  onClose,
}: {
  photos: LightboxPhoto[];
  /** null = tertutup */
  index: number | null;
  title: string;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const open = index !== null;
  const photo = open ? photos[index] : null;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  function pointAt(e: React.MouseEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({
      x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)),
    });
  }

  function go(i: number) {
    setZoomed(false);
    onIndex(i);
  }

  function close() {
    setZoomed(false);
    onClose();
  }

  return (
    <dialog
      ref={ref}
      aria-label={`Foto ${title}`}
      onClose={close}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/95 p-0 backdrop:bg-ink/60"
    >
      {photo && (
        <div className="flex h-full flex-col text-paper">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-8">
            <span className="font-mono text-xs tracking-[1.5px]">
              {title.toUpperCase()} · FOTO {photo.label.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={close}
              aria-label="Tutup foto"
              className="flex h-11 w-11 cursor-pointer items-center justify-center text-3xl text-paper hover:text-gold"
            >
              ×
            </button>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center px-4 pb-2">
            <button
              type="button"
              aria-label={zoomed ? "Perkecil foto" : "Perbesar foto"}
              onClick={(e) => {
                // detail 0 = diaktifkan keyboard: zoom dari tengah
                if (!zoomed) {
                  if (e.detail === 0) setOrigin({ x: 50, y: 50 });
                  else pointAt(e);
                }
                setZoomed((z) => !z);
              }}
              onPointerMove={(e) => zoomed && pointAt(e)}
              className={`relative aspect-[63/88] h-full max-h-full max-w-full touch-none overflow-hidden bg-cream ${
                zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
              }`}
            >
              <Image
                src={photo.src}
                alt={`${title}, foto ${photo.label}`}
                fill
                unoptimized
                draggable={false}
                className="object-contain transition-transform duration-200 ease-out select-none"
                style={{
                  transform: zoomed ? `scale(${ZOOM})` : "scale(1)",
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                }}
              />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 px-4 pt-2 pb-5">
            {photos.length > 1 && (
              <div
                role="group"
                aria-label="Pilih foto"
                className="flex rounded-[2px] border-[1.5px] border-paper/60"
              >
                {photos.map((p, i) => (
                  <button
                    key={p.key}
                    type="button"
                    aria-pressed={i === index}
                    onClick={() => go(i)}
                    className={`min-h-[44px] cursor-pointer px-4 text-sm font-semibold ${
                      i === index
                        ? "bg-paper text-ink"
                        : "text-paper hover:text-gold"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
            <span className="font-hand text-xl text-gold">
              {zoomed
                ? "geser untuk melihat detail, klik untuk kembali"
                : "klik foto untuk perbesar"}
            </span>
          </div>
        </div>
      )}
    </dialog>
  );
}
