"use client";

import { useEffect } from "react";
import { HERO_DARK_ATTR } from "./hero-dark";

/**
 * Menandai <html data-hero-dark> selama hero gelap sedang tampil.
 * CSS di globals.css memakai tanda ini untuk header transparan.
 *
 * Kenapa bukan `body:has(...)`: dengan Cache Components, halaman sebelumnya
 * tidak dibuang saat navigasi, hanya disembunyikan (<Activity>), jadi elemen
 * hero masih ada di DOM di halaman lain. Efek React dibersihkan saat halaman
 * disembunyikan, sehingga tanda ini ikut hilang.
 *
 * Load pertama (sebelum hidrasi) ditangani script beforeInteractive di root
 * layout (lihat hero-dark.ts), bukan <script> di sini: React tidak menjalankan
 * <script> yang dirender komponen di sisi client dan memberi peringatan.
 */
export function HeroDarkMarker() {
  useEffect(() => {
    document.documentElement.setAttribute(HERO_DARK_ATTR, "");
    return () => document.documentElement.removeAttribute(HERO_DARK_ATTR);
  }, []);

  return null;
}
