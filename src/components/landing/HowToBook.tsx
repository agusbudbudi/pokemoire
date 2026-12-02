import { site } from "@/config/site";
import { PhoneMockup } from "./PhoneMockup";

const STEPS = [
  {
    n: "01",
    t: "Pilih lot",
    d: "Telusuri katalog, saring berdasarkan era, tipe, kondisi, dan harga. Masukkan ke keranjang, boleh lebih dari satu.",
  },
  {
    n: "02",
    t: "Isi slip booking",
    d: "Satu slip untuk semua lot di keranjang: nama, kota, dan cara pengiriman. Tidak perlu daftar akun.",
  },
  {
    n: "03",
    t: "Lanjut di WhatsApp",
    d: "Pesan tersusun otomatis. Admin konfirmasi stok, pembayaran, dan ongkir.",
  },
];

export function HowToBook() {
  return (
    <section
      id="cara"
      className="scroll-mt-4 overflow-hidden bg-ink text-paper"
    >
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-16 px-4 py-20 sm:px-8 sm:py-24">
        <div className="min-w-0 flex-[1_1_480px]">
          <h2 className="mb-12 font-serif text-[clamp(40px,5vw,56px)] leading-none font-normal tracking-[-1px]">
            Booking tanpa akun,
            <br />
            <i className="text-gold">cukup satu chat.</i>
          </h2>
          <ol>
            {STEPS.map((s) => (
              <li
                key={s.n}
                className="flex gap-6 border-t border-paper/25 py-[22px]"
              >
                <span className="w-14 shrink-0 font-serif text-[44px] leading-none text-gold">
                  {s.n}
                </span>
                <div className="flex flex-col gap-1.5">
                  <b className="text-[19px] font-semibold">{s.t}</b>
                  <span className="text-[15px] leading-relaxed text-mist">
                    {s.d}
                  </span>
                </div>
              </li>
            ))}
          </ol>
          <span className="mt-6 hidden -rotate-[3deg] font-hand text-[26px] text-gold md:inline-block">
            pesan tersusun otomatis dari form →
          </span>
        </div>

        {/* ponsel menempel ke tepi bawah section dan terpotong di sana */}
        <div className="relative -mb-20 flex h-[505px] min-w-0 flex-[1_1_380px] items-start justify-center self-end overflow-hidden sm:-mb-24 sm:h-[580px]">
          <PhoneMockup holdDuration={site.holdDuration} />
        </div>
      </div>
    </section>
  );
}
