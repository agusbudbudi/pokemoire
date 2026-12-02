import Image from "next/image";
import type { ReactNode } from "react";

/* Warna khas UI WhatsApp iOS supaya mockup terasa asli. */
const WA = {
  header: "#F6F6F6",
  tint: "#007AFF",
  wallpaper: "#EFE7DD",
  out: "#DCF8C6",
  in: "#FFFFFF",
  tick: "#53BDEB",
  meta: "#667781",
};

function StatusBar() {
  return (
    <div className="relative flex h-[50px] items-end justify-between px-6 pb-2 sm:px-7 text-[15px] font-semibold text-black">
      <span className="tracking-tight">9:41</span>
      {/* Dynamic Island */}
      <span className="absolute top-[11px] left-1/2 h-[28px] w-[88px] -translate-x-1/2 sm:h-[30px] sm:w-[104px] rounded-full bg-black" />
      <span className="flex items-center gap-1.5">
        {/* sinyal */}
        <svg
          width="18"
          height="11"
          viewBox="0 0 18 11"
          fill="black"
          aria-hidden="true"
        >
          <rect x="0" y="7" width="3" height="4" rx="1" />
          <rect x="5" y="5" width="3" height="6" rx="1" />
          <rect x="10" y="2.5" width="3" height="8.5" rx="1" />
          <rect x="15" y="0" width="3" height="11" rx="1" />
        </svg>
        {/* wifi */}
        <svg
          width="16"
          height="11"
          viewBox="0 0 16 11"
          fill="none"
          stroke="black"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M1.5 4a9.5 9.5 0 0 1 13 0M4 6.6a6 6 0 0 1 8 0" />
          <circle cx="8" cy="9.4" r="1.1" fill="black" stroke="none" />
        </svg>
        {/* baterai */}
        <svg width="26" height="12" viewBox="0 0 26 12" aria-hidden="true">
          <rect
            x=".5"
            y=".5"
            width="22"
            height="11"
            rx="3.2"
            fill="none"
            stroke="black"
            strokeOpacity=".4"
          />
          <rect
            x="2.2"
            y="2.2"
            width="16.5"
            height="7.6"
            rx="1.8"
            fill="black"
          />
          <path
            d="M24 4v4c.8-.3 1.3-1.1 1.3-2S24.8 4.3 24 4Z"
            fill="black"
            fillOpacity=".45"
          />
        </svg>
      </span>
    </div>
  );
}

function ChatHeader() {
  return (
    <div
      className="flex items-center gap-2.5 border-b border-black/10 px-3 pt-1 pb-2"
      style={{ background: WA.header }}
    >
      <span
        className="flex items-center text-[17px]"
        style={{ color: WA.tint }}
      >
        <svg
          width="12"
          height="20"
          viewBox="0 0 12 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M10 2 2 10l8 8" />
        </svg>
        <span className="ml-1 hidden sm:inline">12</span>
      </span>
      <span className="flex h-9 w-9 flex-none items-center justify-center overflow-hidden rounded-full bg-ink">
        <Image
          src="/brand/logo-transparent.png"
          alt=""
          width={471}
          height={372}
          className="h-7 w-auto"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col leading-tight">
        <b className="truncate text-[15px] font-semibold text-black">
          Admin Pokémoire
        </b>
        <span className="text-[12px]" style={{ color: WA.meta }}>
          online
        </span>
      </span>
      <span
        className="flex items-center gap-4 sm:gap-5"
        style={{ color: WA.tint }}
      >
        <svg
          width="24"
          height="16"
          viewBox="0 0 24 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="1" y="1.5" width="15" height="13" rx="3" />
          <path d="m16 6 6-3.5v11L16 10" />
        </svg>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 3h3.5l1.7 4.3-2.4 1.5a11 11 0 0 0 5.4 5.4l1.5-2.4L19 13.5V17a2 2 0 0 1-2.2 2A16 16 0 0 1 3 5.2 2 2 0 0 1 5 3Z" />
        </svg>
      </span>
    </div>
  );
}

function Meta({ time, read }: { time: string; read?: boolean }) {
  return (
    <span
      className="float-right mt-1.5 ml-2 flex translate-y-1 items-center gap-0.5 text-[11px]"
      style={{ color: WA.meta }}
    >
      {time}
      {read && (
        <svg
          width="16"
          height="11"
          viewBox="0 0 16 11"
          fill="none"
          stroke={WA.tick}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m1 6 3 3 6-7M6.5 8.6 7 9l6-7" />
        </svg>
      )}
    </span>
  );
}

function Bubble({
  side,
  children,
  time,
  read,
}: {
  side: "in" | "out";
  children: ReactNode;
  time: string;
  read?: boolean;
}) {
  const out = side === "out";
  return (
    <div
      className={`relative max-w-[82%] rounded-[16px] px-3 py-2 text-[14px] leading-[1.4] text-black shadow-[0_1px_.5px_rgba(0,0,0,.13)] ${
        out ? "ml-auto rounded-br-[4px]" : "mr-auto rounded-bl-[4px]"
      }`}
      style={{ background: out ? WA.out : WA.in }}
    >
      {children}
      <Meta time={time} read={read} />
    </div>
  );
}

/**
 * Mockup iPhone berisi chat WhatsApp booking. Murni CSS/SVG (tanpa gambar ponsel).
 * Dirancang untuk dipotong bagian bawahnya oleh wadah (overflow hidden).
 */
export function PhoneMockup({ holdDuration }: { holdDuration: string }) {
  return (
    <div className="relative w-full max-w-[340px]" aria-hidden="true">
      {/* tombol samping */}
      <span className="absolute top-[118px] -left-[3px] h-[30px] w-[4px] rounded-l-sm bg-[#4a4c54]" />
      <span className="absolute top-[168px] -left-[3px] h-[58px] w-[4px] rounded-l-sm bg-[#4a4c54]" />
      <span className="absolute top-[236px] -left-[3px] h-[58px] w-[4px] rounded-l-sm bg-[#4a4c54]" />
      <span className="absolute top-[190px] -right-[3px] h-[92px] w-[4px] rounded-r-sm bg-[#4a4c54]" />

      {/* bingkai titanium */}
      <div className="rounded-[58px] bg-[linear-gradient(145deg,#5b5d66,#26272d_40%,#3c3e46_70%,#1d1e22)] p-[3px] shadow-[0_40px_80px_rgba(0,0,0,.55),0_0_0_1px_rgba(255,255,255,.06)_inset]">
        <div className="rounded-[55px] bg-black p-[9px]">
          {/* layar */}
          <div className="relative h-[640px] overflow-hidden rounded-[46px] bg-white sm:h-[700px]">
            <StatusBar />
            <ChatHeader />
            <div
              className="flex h-full flex-col gap-2 px-3 pt-3"
              style={{
                backgroundColor: WA.wallpaper,
                backgroundImage:
                  "radial-gradient(rgba(120,100,70,.10) 1px, transparent 1.4px), radial-gradient(rgba(120,100,70,.07) 1px, transparent 1.4px)",
                backgroundSize: "22px 22px, 22px 22px",
                backgroundPosition: "0 0, 11px 11px",
              }}
            >
              <span className="mx-auto my-1 rounded-lg bg-white/90 px-2.5 py-1 text-[12px] text-[#54656f] shadow-[0_1px_.5px_rgba(0,0,0,.1)]">
                Hari ini
              </span>
              <Bubble side="out" time="19.02" read>
                Halo Pokémoire, saya mau booking:
                <br />
                <b>LOT 001 · Charizard Holo</b>
                <br />
                Base Set 1999 · PSA 8 · Rp 12.500.000
                <br />
                <br />
                Nama: Rina
                <br />
                Kota: Bandung
                <br />
                Pengiriman: Ekspedisi
              </Bubble>
              <Bubble side="in" time="19.04">
                Siap kak, kartunya masih ada. Kami tahan {holdDuration} ya.
              </Bubble>
              <Bubble side="in" time="19.04">
                Detail pembayaran & ongkir kami kirim sebentar lagi.
              </Bubble>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
