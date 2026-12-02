import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { C, CtaPill, Frame, LOGO, LOGO_RATIO, OG_SIZE, siteHost } from "@/lib/seo/og";

export const alt = `${site.name} - kartu Pokémon original, dikurasi satu per satu. Booking via WhatsApp.`;
export const size = OG_SIZE;
export const contentType = "image/png";

/** Gambar share default (beranda, katalog, FAQ, dan halaman tanpa gambar sendiri). */
export default function Image() {
  const logoW = 471; // ukuran asli logo, tidak di-upscale
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 64px 0 84px",
          // sorotan lembut di belakang logo
          background: `radial-gradient(circle at 76% 50%, ${C.inkSoft} 0%, ${C.ink} 55%)`,
          color: C.cream,
          fontFamily: "Geist",
        }}
      >
        <Frame />

        {/* kiri: pesan promosi */}
        <div style={{ display: "flex", flexDirection: "column", width: 600, gap: 22 }}>
          <div style={{ display: "flex", fontSize: 19, letterSpacing: 5, color: C.gold }}>
            KOLEKSI DIKURASI · {site.city.toUpperCase()}
          </div>
          {/* dua baris tetap supaya patahan kalimat rapi */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 54,
              lineHeight: 1.1,
              letterSpacing: -1.5,
            }}
          >
            <div style={{ display: "flex" }}>Kartu Pokémon original,</div>
            <div style={{ display: "flex", color: C.gold }}>dicek & difoto asli.</div>
          </div>
          <div style={{ display: "flex", fontSize: 25, color: C.mist }}>
            Vintage · Holo · Graded · Sealed
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 18 }}>
            <CtaPill text="Booking via WhatsApp" />
            <div style={{ display: "flex", fontSize: 21, color: C.mist }}>{siteHost()}</div>
          </div>
        </div>

        {/* kanan: logo besar */}
        <img src={LOGO} alt="" width={logoW} height={Math.round(logoW / LOGO_RATIO)} />
      </div>
    ),
    OG_SIZE,
  );
}
