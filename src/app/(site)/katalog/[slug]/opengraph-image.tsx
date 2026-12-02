import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { getCardBySlug } from "@/lib/catalog";
import { conditionShort, lotCode, setLine } from "@/lib/catalog/labels";
import type { Card } from "@/lib/catalog/types";
import { rupiah } from "@/lib/format/currency";
import { C, CtaPill, Frame, LOGO, LOGO_RATIO, OG_SIZE, loadPhoto, siteHost } from "@/lib/seo/og";

export const alt = `Lot kartu Pokémon di ${site.name}`;
export const size = OG_SIZE;
export const contentType = "image/png";

const STATUS: Record<Card["status"], { label: string; color: string }> = {
  available: { label: "TERSEDIA", color: "#4fbf6b" },
  booked: { label: "DIBOOKING", color: C.gold },
  sold: { label: "TERJUAL", color: C.rust },
  draft: { label: "DRAFT", color: C.mist },
};

const PHOTO = { w: 330, h: 461 }; // rasio kartu 63:88

/** Ukuran font nama kartu: muat di kolom ±630 px dalam paling banyak 2 baris. */
function nameSize(name: string): number {
  const n = name.length;
  if (n <= 18) return 62;
  if (n <= 26) return 52;
  if (n <= 36) return 44;
  return 38;
}

/** Gambar share halaman lot: foto kartu + nama, set, kondisi, harga. */
export default async function Image(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const card = await getCardBySlug(slug);
  const photo = card ? await loadPhoto(card.images.front) : null;
  const status = card ? STATUS[card.status] : null;
  const logoW = 190;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: `radial-gradient(circle at 24% 50%, ${C.inkSoft} 0%, ${C.ink} 58%)`,
          color: C.cream,
          fontFamily: "Geist",
          padding: "0 72px 0 84px",
          alignItems: "center",
          gap: 64,
        }}
      >
        <Frame />

        {/* foto kartu (atau bingkai kosong kalau foto tidak bisa dipakai) */}
        <div
          style={{
            display: "flex",
            width: PHOTO.w + 16,
            height: PHOTO.h + 16,
            padding: 8,
            borderRadius: 22,
            background: `linear-gradient(160deg, ${C.gold}, #8a6212)`,
            boxShadow: "0 30px 60px rgba(0,0,0,0.45)",
            flexShrink: 0,
          }}
        >
          {photo ? (
             
            <img
              src={photo}
              alt=""
              width={PHOTO.w}
              height={PHOTO.h}
              style={{ borderRadius: 16, objectFit: "cover" }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                width: PHOTO.w,
                height: PHOTO.h,
                borderRadius: 16,
                background: C.inkSoft,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img src={LOGO} alt="" width={240} height={Math.round(240 / LOGO_RATIO)} />
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            height: 520,
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <img src={LOGO} alt="" width={logoW} height={Math.round(logoW / LOGO_RATIO)} />
            {card && status && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 20,
                  letterSpacing: 3,
                  color: status.color,
                  border: `2px solid ${status.color}`,
                  borderRadius: 999,
                  padding: "8px 18px",
                }}
              >
                {status.label}
              </div>
            )}
          </div>

          {card ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", fontSize: 22, letterSpacing: 5, color: C.gold }}>
                {lotCode(card.lotNumber)}
              </div>
              {/* ukuran turun mengikuti panjang nama, maksimal 2 baris (lebih = "…") */}
              <div
                style={{
                  display: "block",
                  lineClamp: 2,
                  fontSize: nameSize(card.name),
                  lineHeight: 1.08,
                  letterSpacing: -1,
                }}
              >
                {card.name}
              </div>
              <div style={{ display: "flex", fontSize: 26, color: C.mist }}>
                {setLine(card, { number: true })}
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
                {[conditionShort(card.condition), card.rarity, card.language]
                  .filter(Boolean)
                  .map((t) => (
                    <div
                      key={t}
                      style={{
                        display: "flex",
                        fontSize: 20,
                        color: C.paper,
                        background: "rgba(242,234,219,0.10)",
                        borderRadius: 8,
                        padding: "6px 14px",
                      }}
                    >
                      {t}
                    </div>
                  ))}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", fontSize: 54 }}>Kartu Pokémon original, dikurasi.</div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {card && (
              <div
                style={{
                  display: "flex",
                  fontSize: 56,
                  color: C.gold,
                  letterSpacing: -1,
                  whiteSpace: "nowrap",
                }}
              >
                {rupiah(card.price)}
              </div>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <CtaPill text="Booking via WhatsApp" />
              <div style={{ display: "flex", fontSize: 20, color: C.mist }}>{siteHost()}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
