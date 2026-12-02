import type { Metadata } from "next";
import { Suspense } from "react";
import { LotDetail, LotDetailSkeleton } from "@/components/lot/LotDetail";
import { getCardBySlug, listSlugs } from "@/lib/catalog";
import { conditionShort, lotCode, setLine } from "@/lib/catalog/labels";
import { rupiah } from "@/lib/format/currency";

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
  if (!card) return { title: "Lot tidak ditemukan" };
  const title = `${card.name} · ${lotCode(card.lotNumber)}`;
  const description = `${setLine(card)} · ${conditionShort(card.condition)} · ${rupiah(card.price)}. Booking lewat WhatsApp.`;
  return {
    title,
    description,
    alternates: { canonical: `/katalog/${card.slug}` },
    openGraph: {
      title,
      description,
      images: card.images.front ? [card.images.front] : undefined,
    },
  };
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
