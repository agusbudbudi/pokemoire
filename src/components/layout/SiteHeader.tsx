import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CartButton } from "@/components/cart/CartButton";
import { DesktopNav, DesktopNavFallback, MobileMenu } from "./HeaderNav";
import { HeaderScrollState } from "./HeaderScrollState";
import {
  HeaderSearch,
  HeaderSearchFallback,
  HeaderSearchToggle,
} from "./HeaderSearch";

export function Logo({ height = 56 }: { height?: number }) {
  return (
    <Link
      href="/"
      className="flex items-center"
      aria-label="Pokémoire, ke beranda"
    >
      {/* logo berlatar transparan: tampil benar di header terang maupun di atas hero gelap */}
      <Image
        src="/brand/logo-transparent.png"
        alt="Pokémoire"
        width={471}
        height={372}
        priority
        className="hdr-logo"
        style={{ height, width: "auto" }}
      />
    </Link>
  );
}

/**
 * Header tunggal untuk semua halaman (dipasang di root layout), sticky.
 * Jangan render ulang di page; ubah di sini supaya konsisten.
 *
 * Saat hero gelap tampil (<html data-hero-dark>, dipasang HeroDarkMarker), header transparan
 * di atas hero lalu jadi solid setelah di-scroll. Aturannya di globals.css
 * (.site-header), status scroll dari <HeaderScrollState />.
 */
export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-40 border-b-[1.5px] border-ink bg-paper">
      <HeaderScrollState />
      <div className="relative mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-8">
        <Logo />
        <Suspense fallback={<DesktopNavFallback />}>
          <DesktopNav />
        </Suspense>
        <div className="flex items-center gap-3">
          <Suspense fallback={<HeaderSearchFallback />}>
            <HeaderSearch />
            <HeaderSearchToggle />
          </Suspense>
          <Link
            href="/katalog"
            className="hdr-cta hidden rounded-[2px] bg-ink px-[22px] py-[13px] text-sm font-semibold text-paper no-underline hover:text-gold sm:block"
          >
            Buka Katalog →
          </Link>
          <CartButton />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

/**
 * Ilustrasi mini WhatsApp (warna brand): gelembung krem, gagang merah bata, kilau emas.
 * Garis tepi = currentColor, jadi kontras di strip emas maupun hitam.
 */
function WhatsAppIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="flex-none"
    >
      {/* gelembung */}
      <path
        d="M12 3.2a8.6 8.6 0 0 0-7.43 12.93L3.4 20.6l4.6-1.15A8.6 8.6 0 1 0 12 3.2Z"
        fill="#FFFCF5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* kilau */}
      <path
        d="M7.2 8.1a5.6 5.6 0 0 1 3-2.6"
        fill="none"
        stroke="#E2B65C"
        strokeOpacity="1"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* gagang telepon */}
      <path
        d="M9.35 8.2c.2-.03.42 0 .53.27l.62 1.5c.07.17.04.37-.08.51l-.5.6c-.1.12-.12.29-.04.43.5.86 1.2 1.56 2.06 2.06.14.08.31.06.43-.04l.6-.5c.14-.12.34-.15.51-.08l1.5.62c.27.11.3.33.27.53-.12.9-.88 1.57-1.79 1.5-2.66-.2-4.83-2.37-5.03-5.03-.07-.91.6-1.67 1.5-1.79Z"
        fill="#B23A26"
      />
      {/* bintang kecil */}
      <path
        d="M19.6 2.6l.45 1.05 1.05.45-1.05.45-.45 1.05-.45-1.05-1.05-.45 1.05-.45Z"
        fill="#E2B65C"
        stroke="currentColor"
        strokeWidth=".5"
      />
    </svg>
  );
}

/**
 * Ilustrasi mini truk (warna brand): bak merah bata, kardus oker, kabin krem,
 * jendela & velg emas, roda tinta. Garis tepi = currentColor.
 */
function ShippingIcon() {
  return (
    <svg
      width="24"
      height="20"
      viewBox="0 0 28 22"
      aria-hidden="true"
      className="flex-none"
    >
      {/* garis kecepatan */}
      <path
        d="M1 8h3M2 11.5h2.5M1 15h3"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* kardus di bak */}
      <rect
        x="9"
        y="2.2"
        width="5.5"
        height="4.6"
        rx=".5"
        fill="#8A6212"
        stroke="currentColor"
        strokeWidth="1"
      />
      <path d="M11.75 2.2v4.6" stroke="currentColor" strokeWidth=".8" />
      {/* bak */}
      <rect
        x="6"
        y="6.8"
        width="12.5"
        height="9"
        rx="1"
        fill="#B23A26"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {/* kabin */}
      <path
        d="M18.5 9.2h4.2l3.3 3.6v3h-7.5Z"
        fill="#FFFCF5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path d="M20 10.6h2.2l1.8 2h-4Z" fill="#E2B65C" />
      {/* roda */}
      <circle
        cx="10.2"
        cy="17.4"
        r="2.4"
        fill="#16182B"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="10.2" cy="17.4" r=".9" fill="#E2B65C" />
      <circle
        cx="22"
        cy="17.4"
        r="2.4"
        fill="#16182B"
        stroke="currentColor"
        strokeWidth="1"
      />
      <circle cx="22" cy="17.4" r=".9" fill="#E2B65C" />
    </svg>
  );
}

function StripItems({ left }: { left: string }) {
  return (
    <>
      <span className="flex items-center gap-1.5 whitespace-nowrap text-gold">
        <span aria-hidden="true" className="text-[13px] leading-none">
          🔥
        </span>
        {left}
      </span>
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <WhatsAppIcon />
        BOOKING VIA WHATSAPP
      </span>
      <span className="flex items-center gap-1.5 whitespace-nowrap">
        <ShippingIcon />
        KIRIM SELURUH INDONESIA
      </span>
    </>
  );
}

/**
 * Strip pengumuman: gelap & tenang, hanya label edisi yang disorot emas.
 * Desktop: kiri-kanan statis.
 * HP: satu baris berjalan (marquee); isi digandakan supaya putarannya mulus.
 */
export function TopStrip({ left }: { left: string }) {
  return (
    <div className="top-strip border-b border-gold/30 bg-[#1F2238] font-mono text-xs tracking-[1px] text-paper/75">
      {/* HP */}
      <div className="overflow-hidden py-2.5 sm:hidden">
        <div className="flex w-max animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused]">
          <div className="flex gap-8 pr-8 pl-4">
            <StripItems left={left} />
          </div>
          <div className="flex gap-8 pr-8 pl-4" aria-hidden="true">
            <StripItems left={left} />
          </div>
        </div>
      </div>
      {/* desktop */}
      <div className="mx-auto hidden max-w-[1280px] items-center justify-between gap-2 px-4 py-2.5 sm:flex sm:px-8">
        <span className="flex items-center gap-1.5 text-gold">
          <span aria-hidden="true" className="text-[13px] leading-none">
            🔥
          </span>
          {left}
        </span>
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5">
            <WhatsAppIcon />
            BOOKING VIA WHATSAPP
          </span>
          <span aria-hidden="true">·</span>
          <span className="flex items-center gap-1.5">
            <ShippingIcon />
            KIRIM SELURUH INDONESIA
          </span>
        </span>
      </div>
    </div>
  );
}
