"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Illustration } from "@/components/ui/Illustration";
import { waLink } from "@/config/site";
import { dateBadge, dateLine, EVENT_KIND } from "@/lib/events/format";
import type { UpcomingEvent } from "@/lib/events";
import type { StoreEvent } from "@/lib/events/types";

function EventCta({ event }: { event: StoreEvent }) {
  const cls =
    "inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border-[1.5px] border-ink px-4 text-sm font-semibold text-ink no-underline transition-colors hover:bg-ink hover:text-paper";
  if (!event.cta) {
    return (
      <a
        href={waLink(
          `Halo Pokémoire, saya mau ikut event: ${event.title} (${dateLine(event)})`,
        )}
        target="_blank"
        rel="noopener"
        className={cls}
      >
        Daftar via WhatsApp →
      </a>
    );
  }
  const external = /^https?:\/\//.test(event.cta.href);
  return external ? (
    <a href={event.cta.href} target="_blank" rel="noopener" className={cls}>
      {event.cta.label} →
    </a>
  ) : (
    <Link href={event.cta.href} className={cls}>
      {event.cta.label} →
    </Link>
  );
}

function EventCard({ event }: { event: UpcomingEvent }) {
  const kind = EVENT_KIND[event.kind];
  const badge = dateBadge(event);
  return (
    <article className="flex h-full flex-col gap-4">
      {/* banner 4:5, ukuran feed Instagram (1080×1350) */}
      <div className="relative aspect-[4/5] overflow-hidden border-[1.5px] border-ink bg-ink">
        {event.image ? (
          <Image
            src={event.image}
            alt={event.title}
            fill
            sizes="(max-width: 640px) 80vw, 320px"
            className="object-cover"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center p-6"
            style={{
              backgroundImage:
                "radial-gradient(rgba(242,234,219,.10) 1.2px, transparent 1.6px), radial-gradient(circle at 50% 55%, rgba(226,182,92,.45), transparent 70%)",
              backgroundSize: "9px 9px, 100% 100%",
            }}
          >
            <Illustration
              name={kind.art}
              width={kind.art === "chest" ? 220 : 260}
            />
          </div>
        )}
        <div className="absolute top-3 left-3 flex min-w-[58px] flex-col items-center border-[1.5px] border-ink bg-cream px-2 py-1.5 text-ink shadow-[3px_3px_0_var(--color-ink)]">
          <span className="font-serif text-[28px] leading-none">
            {badge.day}
          </span>
          <span className="font-mono text-[11px] tracking-[1.5px]">
            {badge.month}
          </span>
        </div>
        {event.comingSoon && (
          <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-ink/85 py-2.5 font-mono text-[12px] tracking-[3px] text-gold backdrop-blur-[2px]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
            COMING SOON
          </span>
        )}
        <span className="absolute top-3 right-3 bg-gold px-2 py-1 font-mono text-[11px] tracking-[1.5px] text-ink">
          {kind.label.toUpperCase()}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <h3 className="font-serif text-[26px] leading-tight font-normal">
          {event.title}
        </h3>
        {event.summary && (
          <p className="text-[15px] leading-relaxed text-muted">
            {event.summary}
          </p>
        )}
        <p className="mt-auto flex flex-col gap-0.5 pt-1 font-mono text-xs tracking-[1px] text-ink-soft">
          <span>{dateLine(event).toUpperCase()}</span>
          {event.location && <span>{event.location.toUpperCase()}</span>}
        </p>
      </div>
      <div>
        <EventCta event={event} />
      </div>
    </article>
  );
}

/** Slider horizontal (scroll-snap). Geser dengan swipe, trackpad, atau tombol ‹ ›. */
export function EventSlider({ events }: { events: UpcomingEvent[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setEdges({
      start: el.scrollLeft <= 4,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    // ResizeObserver memanggil measure saat pertama diamati & saat ukuran berubah
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  function scrollByCard(dir: 1 | -1) {
    const el = trackRef.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 24;
    el.scrollBy({
      left: dir * (card.getBoundingClientRect().width + gap),
      behavior: "smooth",
    });
  }

  const navBtn =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-[2px] border-[1.5px] border-ink bg-cream text-lg text-ink transition-shadow hover:shadow-[3px_3px_0_var(--color-ink)] disabled:cursor-default disabled:opacity-30 disabled:hover:shadow-none";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Daftar event"
    >
      <div className="mb-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => scrollByCard(-1)}
          disabled={edges.start}
          aria-label="Event sebelumnya"
          className={navBtn}
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => scrollByCard(1)}
          disabled={edges.end}
          aria-label="Event berikutnya"
          className={navBtn}
        >
          ›
        </button>
      </div>
      <ul
        ref={trackRef}
        onScroll={measure}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-6 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {events.map((e, i) => (
          <li
            key={e.id}
            aria-roledescription="slide"
            aria-label={`${i + 1} dari ${events.length}: ${e.title}`}
            className="w-[min(80vw,320px)] flex-none snap-start"
          >
            <EventCard event={e} />
          </li>
        ))}
      </ul>
    </div>
  );
}
