import type { Metadata } from "next";
import { Suspense } from "react";
import { LotDetail, LotDetailSkeleton } from "@/components/lot/LotDetail";
import { getCardBySlug, listSlugs } from "@/lib/catalog";
import { conditionShort, lotCode, setLine } from "@/lib/catalog/labels";
import { rupiah } from "@/lib/format/currency";
import { pageMeta } from "@/lib/seo/meta";

/** Prerender semua lot yang ada saat build; lot baru dari admin dirender on-demand. */
export async function generateStaticParams() {
  const slugs = await listSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/katalog/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const card = await getCardBySlug(slug);
  if (!card) return { title: "Lot tidak ditemukan", robots: { index: false } };
  const title = `${card.name} · ${lotCode(card.lotNumber)}`;
  const parts = [setLine(card), conditionShort(card.condition), card.rarity, card.language]
    .filter(Boolean)
    .join(" · ");
  const status = card.status === "sold" ? "Sudah terjual." : card.status === "booked" ? "Sedang dibooking." : "Booking lewat WhatsApp.";
  const description = `${card.name} ${parts} · ${rupiah(card.price)}. Kartu original, foto asli kartu yang dijual. ${status}`;
  // gambar share: ./opengraph-image.tsx (foto kartu + harga + logo)
  return pageMeta({ title, description, path: `/katalog/${card.slug}` });
}

export default function LotPage(props: PageProps<"/katalog/[slug]">) {
  return (
    <main className="mx-auto max-w-[1280px] px-4 pt-10 pb-24 sm:px-8">
      <Suspense fallback={<LotDetailSkeleton />}>
        <LotDetail params={props.params} />
      </Suspense>
    </main>
  );
}
