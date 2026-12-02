import type { Metadata, Viewport } from "next";
import {
  Caveat,
  Fraunces,
  IBM_Plex_Mono,
  Instrument_Sans,
} from "next/font/google";
import Script from "next/script";
import { heroDarkInitScript } from "@/components/landing/hero-dark";
import { site } from "@/config/site";
import { OG_BASE } from "@/lib/seo/meta";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: "600",
});

const DEFAULT_TITLE = `${site.name} - Kartu Pokémon Original, Dikurasi`;
const DEFAULT_DESCRIPTION =
  "Kartu Pokémon original dari era Base Set sampai rilis terbaru. Setiap kartu difoto, dicek kondisinya, dan dicatat seperti barang lelang. Booking lewat WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  title: { default: DEFAULT_TITLE, template: `%s · ${site.name}` },
  description: DEFAULT_DESCRIPTION,
  keywords: [
    "kartu Pokémon",
    "Pokémon TCG",
    "jual kartu Pokémon",
    "kartu Pokémon original",
    "kartu Pokémon graded",
    "PSA",
    `kartu Pokémon ${site.city}`,
  ],
  // title/description og & twitter TIDAK diisi di sini: Next mengisinya dari
  // title/description halaman masing-masing. Halaman jangan mengisi openGraph
  // sendiri (menggantikan objek ini, gambar root ikut hilang), lihat pageMeta.
  openGraph: { ...OG_BASE },
  twitter: { card: "summary_large_image" },
  // nomor harga/lot jangan dijadikan link telepon otomatis di Safari iOS
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#16182b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      // atribut data-hero-dark dipasang script hero-dark-init sebelum hidrasi
      suppressHydrationWarning
      className={`${fraunces.variable} ${plexMono.variable} ${instrument.variable} ${caveat.variable}`}
    >
      {/* ekstensi browser (mis. ColorZilla: cz-shortcut-listen) suka nyuntik atribut ke body */}
      <body className="min-h-screen bg-paper text-ink" suppressHydrationWarning>
        {/* tandai hero gelap sebelum paint pertama (header transparan tanpa kedip) */}
        <Script id="hero-dark-init" strategy="beforeInteractive">
          {heroDarkInitScript}
        </Script>
        {children}
      </body>
    </html>
  );
}
