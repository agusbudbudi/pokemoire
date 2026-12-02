import Link from "next/link";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { Illustration } from "@/components/ui/Illustration";

export default function NotFound() {
  return (
    <SiteChrome>
      <main className="mx-auto flex max-w-[1280px] flex-col items-center px-4 py-20 text-center sm:px-8">
        <Illustration
          name="cards"
          width={420}
          className="mb-6 opacity-90 grayscale-[35%]"
        />
        <div className="font-mono text-[13px] tracking-[2px] text-rust">
          404 / ARSIP KOSONG
        </div>
        <h1 className="mt-4 mb-8 font-serif text-[clamp(44px,6vw,64px)] leading-none font-normal tracking-[-1.5px]">
          Lot ini <i className="text-ochre">tidak ada</i> di arsip.
        </h1>
        <Link
          href="/katalog"
          className="inline-block rounded-[2px] bg-ink px-[30px] py-[18px] font-semibold text-paper no-underline hover:text-gold"
        >
          Kembali ke katalog
        </Link>
      </main>
    </SiteChrome>
  );
}
