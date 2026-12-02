"use client";

import { useEffect, useRef } from "react";

const THRESHOLD = 10;

/**
 * Menandai <header> induknya dengan data-scrolled saat halaman sudah di-scroll.
 * Dipakai CSS di globals.css: di halaman dengan hero gelap, header transparan
 * sampai data-scrolled muncul. Tidak me-render apa pun yang terlihat.
 */
export function HeaderScrollState() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const header = ref.current?.closest("header");
    if (!header) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      header.toggleAttribute("data-scrolled", window.scrollY > THRESHOLD);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return <span ref={ref} hidden />;
}
