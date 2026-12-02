import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EventsSection } from "@/components/events/EventsSection";
import { CategoryRows } from "@/components/landing/CategoryRows";
import { Hero } from "@/components/landing/Hero";
import { HowToBook } from "@/components/landing/HowToBook";
import { LotCard } from "@/components/lot/LotCard";
import { waLink } from "@/config/site";
import { getFeatured, getHeroCards } from "@/lib/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function Home() {
  const [hero, featured] = await Promise.all([getHeroCards(), getFeatured(4)]);

  return (
    <main>
      <Hero cards={hero} />
      <CategoryRows />

      <section className="mx-auto max-w-[1280px] px-4 py-20 sm:px-8 sm:py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-[clamp(44px,6vw,64px)] leading-none font-normal tracking-[-1.5px]">
            Lot <i className="text-ochre">pilihan</i>
          </h2>
          <Link href="/katalog" className="font-mono text-sm">
            SEMUA LOT (KATALOG) →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] sm:gap-x-8 sm:gap-y-12">
          {featured.map((card) => (
            <LotCard key={card.id} card={card} size="lg" />
          ))}
        </div>
      </section>

      <EventsSection />

      <HowToBook />

      <section className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-16 gap-y-10 px-4 py-20 sm:px-8 sm:py-24">
        <div className="min-w-0 flex-[1_1_480px] lg:flex-[1_1_760px]">
          <div className="font-mono text-[13px] tracking-[2px] text-rust">
            WISHLIST
          </div>
          <h2 className="mt-4 mb-6 max-w-[640px] font-serif lg:max-w-[860px] text-[clamp(38px,5vw,60px)] leading-[1.02] font-normal tracking-[-1.5px]">
            Kartu incaranmu belum ada di katalog?{" "}
            <i className="text-ochre">Kami carikan.</i>
          </h2>
          <p className="mb-8 max-w-[480px] text-lg leading-relaxed text-muted">
            Kirim nama kartu, set, dan kondisi yang kamu cari lewat WhatsApp.
            Kalau ketemu, kami kabari.
          </p>
          <a
            href={waLink("Halo Pokémoire, saya cari kartu: ")}
            target="_blank"
            rel="noopener"
            className="inline-block rounded-[2px] bg-ink px-[30px] py-[18px] text-base font-semibold text-paper no-underline shadow-[4px_4px_0_var(--color-rust)] transition-transform hover:-translate-y-0.5 hover:text-gold"
          >
            Kirim wishlist ke WhatsApp
          </a>
        </div>
        <div className="relative flex min-w-0 flex-[1_1_360px] justify-center lg:flex-[0_1_300px]">
          <Image
            src="/illustrations/chest.png"
            alt="Peti harta berisi kartu-kartu berkilau"
            width={1000}
            height={979}
            sizes="(max-width: 768px) 80vw, 360px"
            className="relative h-auto w-full max-w-[260px] drop-shadow-[0_24px_40px_rgba(138,98,18,.35)] sm:max-w-[360px] lg:max-w-[300px]"
          />
          <span className="absolute -bottom-6 left-0 z-10 -rotate-[4deg] font-hand text-[22px] text-ochre sm:bottom-2 sm:left-4 sm:text-[26px] lg:inset-x-0 lg:-bottom-10 lg:text-center lg:text-[24px]">
            harta karun berikutnya ↗
          </span>
        </div>
      </section>
    </main>
  );
}
