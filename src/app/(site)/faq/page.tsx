import type { Metadata } from "next";
import Link from "next/link";
import { waLink } from "@/config/site";
import {
  FAQ,
  type FaqItem,
  GRADED_SCALE,
  isFilled,
  PLACEHOLDER,
  RAW_CONDITIONS,
} from "@/content/faq";
import { jsonLd } from "@/lib/seo/jsonld";
import { pageMeta } from "@/lib/seo/meta";

export const metadata: Metadata = pageMeta({
  title: "Tanya Jawab",
  description:
    "Cara booking, pembayaran, pengiriman, keaslian, dan panduan kondisi kartu Pokémon (NM, LP, PSA, BGS, CGC) di Pokémoire.",
  path: "/faq",
});

/** Data terstruktur FAQPage. Jawaban yang belum diisi ([ISI: ...]) tidak dimasukkan. */
function faqLd() {
  const items = FAQ.flatMap((s) => s.items).filter(isFilled);
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a.join(" ") },
    })),
  };
}

function Paragraph({ text }: { text: string }) {
  // tandai placeholder supaya jelas belum diisi saat review
  if (PLACEHOLDER.test(text)) {
    return (
      <p>
        <mark className="bg-gold/40 px-1 font-mono text-[13px] text-ink">
          {text}
        </mark>
      </p>
    );
  }
  return <p>{text}</p>;
}

function Question({ item }: { item: FaqItem }) {
  return (
    <details className="group border-b border-ink/30 [&_summary::-webkit-details-marker]:hidden">
      <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-4 font-serif text-[21px] leading-snug hover:text-rust sm:text-[23px]">
        {item.q}
        <span
          aria-hidden="true"
          className="flex h-9 w-9 flex-none items-center justify-center rounded-full border-[1.5px] border-ink font-sans text-lg transition-transform duration-300 group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="flex max-w-[680px] flex-col gap-3 pb-6 text-[16px] leading-relaxed text-ink-soft">
        {item.a.map((p, i) => (
          <Paragraph key={i} text={p} />
        ))}
        {item.link && (
          <Link href={item.link.href} className="self-start font-mono text-sm">
            {item.link.label.toUpperCase()} →
          </Link>
        )}
      </div>
    </details>
  );
}

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-[1280px] px-4 pt-12 pb-24 sm:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqLd()) }}
      />

      <div className="mb-3 font-mono text-xs tracking-[2px] text-rust">
        <Link href="/" className="text-inherit">
          BERANDA
        </Link>{" "}
        / TANYA JAWAB
      </div>
      <h1 className="font-serif text-[clamp(52px,7vw,76px)] leading-[0.95] font-normal tracking-[-2px]">
        Tanya <i className="text-ochre">jawab</i>
      </h1>
      <p className="mt-6 max-w-[560px] text-lg leading-relaxed text-muted">
        Semua yang perlu kamu tahu sebelum booking: pembayaran, pengiriman,
        keaslian, dan arti label kondisi kartu.
      </p>

      <div className="mt-12 flex flex-wrap items-start gap-12 lg:gap-16">
        <nav
          aria-label="Topik"
          className="w-full md:sticky md:top-[104px] md:w-auto md:flex-[0_0_220px]"
        >
          <ol className="flex flex-wrap gap-2 md:flex-col md:gap-0">
            {[
              ...FAQ.map((s) => ({ id: s.id, title: s.title })),
              { id: "kondisi", title: "Panduan kondisi" },
            ].map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="flex min-h-[44px] items-center gap-3 border-[1.5px] border-ink/30 px-3 text-[15px] no-underline hover:border-ink md:border-0 md:border-b md:px-0"
                >
                  <span className="font-mono text-xs text-rust">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="flex min-w-0 flex-[1_1_560px] flex-col gap-16">
          {FAQ.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}>
              <h2
                id={`${s.id}-title`}
                className="border-b-[1.5px] border-ink pb-3 font-mono text-xs tracking-[2px]"
              >
                {s.title.toUpperCase()}
              </h2>
              {s.items.map((item) => (
                <Question key={item.q} item={item} />
              ))}
            </section>
          ))}

          <section id="kondisi" aria-labelledby="kondisi-title">
            <h2
              id="kondisi-title"
              className="font-serif text-[44px] leading-none font-normal tracking-[-1px]"
            >
              Panduan <i className="text-ochre">kondisi</i>
            </h2>
            <p className="mt-4 max-w-[640px] text-[16px] leading-relaxed text-muted">
              Kartu mentah (raw) dinilai sendiri oleh kami saat pengecekan.
              Kartu graded dinilai lembaga independen dan disegel di slab,
              angkanya tidak bisa diubah.
            </p>

            <h3 className="mt-10 border-b-[1.5px] border-ink pb-3 font-mono text-xs tracking-[2px]">
              KARTU RAW
            </h3>
            <dl>
              {RAW_CONDITIONS.map((c) => (
                <div
                  key={c.code}
                  className="flex flex-wrap gap-x-6 gap-y-1 border-b border-ink/30 py-4"
                >
                  <dt className="flex w-[180px] flex-none items-baseline gap-3">
                    <span className="w-12 font-mono text-[15px] font-medium text-rust">
                      {c.code}
                    </span>
                    <span className="font-serif text-lg">{c.name}</span>
                  </dt>
                  <dd className="min-w-0 flex-[1_1_280px] text-[15px] leading-relaxed text-ink-soft">
                    {c.desc}
                  </dd>
                </div>
              ))}
            </dl>

            <h3 className="mt-12 border-b-[1.5px] border-ink pb-3 font-mono text-xs tracking-[2px]">
              KARTU GRADED · PSA / BGS / CGC
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-left text-[15px]">
                <thead>
                  <tr className="border-b border-ink font-mono text-xs tracking-[1.5px] text-muted">
                    <th scope="col" className="py-3 pr-4 font-normal">
                      NILAI
                    </th>
                    <th scope="col" className="py-3 pr-4 font-normal">
                      PSA
                    </th>
                    <th scope="col" className="py-3 pr-4 font-normal">
                      BGS
                    </th>
                    <th scope="col" className="py-3 font-normal">
                      CGC
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {GRADED_SCALE.map((g) => (
                    <tr key={g.grade} className="border-b border-ink/30">
                      <th
                        scope="row"
                        className="py-3.5 pr-4 font-serif text-2xl font-normal text-rust"
                      >
                        {g.grade}
                      </th>
                      <td className="py-3.5 pr-4">{g.psa}</td>
                      <td className="py-3.5 pr-4">{g.bgs}</td>
                      <td className="py-3.5">{g.cgc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-muted">
              Label resmi tiap lembaga bisa sedikit berbeda antar edisi. Yang
              menentukan adalah angka dan label di slab.
            </p>
          </section>

          <section className="border-[1.5px] border-ink bg-cream p-6 shadow-[6px_6px_0_var(--color-ink)] sm:p-8">
            <h2 className="font-serif text-[32px] leading-tight font-normal">
              Masih ada <i className="text-ochre">pertanyaan</i>?
            </h2>
            <p className="mt-2 text-muted">Admin membalas lewat WhatsApp.</p>
            <a
              href={waLink("Halo Pokémoire, saya mau tanya: ")}
              target="_blank"
              rel="noopener"
              className="mt-5 inline-flex min-h-[52px] items-center rounded-[2px] bg-ink px-6 font-semibold text-paper no-underline hover:text-gold"
            >
              Tanya admin di WhatsApp
            </a>
          </section>
        </div>
      </div>
    </main>
  );
}
