import type { Metadata } from "next";
import {
  Caveat,
  Fraunces,
  IBM_Plex_Mono,
  Instrument_Sans,
} from "next/font/google";
import Script from "next/script";
import { heroDarkInitScript } from "@/components/landing/hero-dark";
import { site } from "@/config/site";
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

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} - Kartu Pokémon Original, Dikurasi`,
    template: `%s · ${site.name}`,
  },
  description:
    "Kartu Pokémon original dari era Base Set sampai rilis terbaru. Setiap kartu difoto, dicek kondisinya, dan dicatat seperti barang lelang. Booking lewat WhatsApp.",
  openGraph: {
    siteName: site.name,
    locale: "id_ID",
    type: "website",
  },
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
