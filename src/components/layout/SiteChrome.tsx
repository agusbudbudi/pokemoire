import { type ReactNode, Suspense } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartStickyBar } from "@/components/cart/CartStickyBar";
import { HideOnPaths } from "@/components/layout/HideOnPaths";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader, TopStrip } from "@/components/layout/SiteHeader";
import { site } from "@/config/site";
import { jsonLd, organizationLd } from "@/lib/seo/jsonld";

/**
 * Bingkai halaman publik (strip atas, header, footer, keranjang).
 * Dipakai layout `(site)` dan `app/not-found.tsx`; admin punya bingkai sendiri.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#konten"
        className="sr-only z-50 bg-ink px-4 py-3 text-paper focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Lewati ke konten
      </a>
      <TopStrip left={site.edition} />
      <SiteHeader />
      <div id="konten" className="overflow-x-clip">
        {children}
      </div>
      {/* footer disembunyikan di keranjang: fokus ke CTA kirim booking.
          Suspense: usePathname menunggu di route dengan param dinamis; fallback = footer biasa. */}
      <Suspense fallback={<SiteFooter />}>
        <HideOnPaths paths={["/keranjang"]}>
          <SiteFooter />
        </HideOnPaths>
      </Suspense>
      <CartDrawer />
      <Suspense fallback={null}>
        <CartStickyBar />
      </Suspense>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(organizationLd()) }}
      />
    </>
  );
}
