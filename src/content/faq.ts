import { site } from "@/config/site";

/**
 * Isi halaman /faq. Edit teks di sini saja.
 *
 * Jawaban yang masih mengandung "[ISI: ...]" adalah kebijakan toko yang
 * belum ditentukan. Selama masih ada, jawaban itu:
 * - tetap tampil (dengan penanda kuning) supaya kelihatan saat review,
 * - TIDAK dimasukkan ke data terstruktur Google (FAQPage).
 */
export interface FaqItem {
  q: string;
  /** satu string = satu paragraf */
  a: string[];
  link?: { href: string; label: string };
}

export interface FaqSection {
  id: string;
  title: string;
  items: FaqItem[];
}

export const PLACEHOLDER = /\[ISI:[^\]]*\]/;

export const FAQ: FaqSection[] = [
  {
    id: "booking",
    title: "Booking & pembayaran",
    items: [
      {
        q: "Bagaimana cara booking kartu?",
        a: [
          "Pilih lot di katalog, lalu tekan Masukkan Keranjang. Kamu bisa mengumpulkan beberapa lot sekaligus.",
          "Buka keranjang, isi slip booking (nama, kota, cara pengiriman, dan alamat kalau pakai ekspedisi), lalu tekan Kirim booking ke WhatsApp. Pesannya tersusun otomatis, kamu tinggal menekan kirim di WhatsApp.",
        ],
        link: { href: "/katalog", label: "Buka katalog" },
      },
      {
        q: "Apakah harus daftar akun?",
        a: [
          "Tidak. Semua booking berjalan lewat WhatsApp, tanpa akun dan tanpa password.",
        ],
      },
      {
        q: "Kapan kartu saya aman dan tidak diambil orang lain?",
        a: [
          `Setelah admin membalas dan mengonfirmasi stok di WhatsApp, kartu ditahan untukmu selama ${site.holdDuration}.`,
          "Kalau pembayaran belum masuk sampai batas itu, booking batal dan lot kembali tersedia di katalog.",
        ],
      },
      {
        q: "Metode pembayaran apa saja yang diterima?",
        a: [
          "Transfer bank dan QRIS (bisa dibayar dari m-banking atau e-wallet apa pun). Detail rekening dan kode QRIS dikirim admin di WhatsApp setelah stok dikonfirmasi.",
          "Pembayaran dilakukan penuh (harga lot + ongkir), tanpa DP. Kirim bukti transfer di chat yang sama supaya kartu langsung diproses.",
        ],
      },
      {
        q: "Apakah harga bisa dinego?",
        a: [
          "Harga di katalog adalah harga nett, belum termasuk ongkir.",
          "Harga per lot sudah harga pas. Untuk pembelian beberapa lot sekaligus, tanyakan ke admin, kadang ada potongan atau promo yang sedang berjalan.",
        ],
      },
      {
        q: "Lot bertanda DIBOOKING, masih bisa saya ambil?",
        a: [
          "Lot itu sedang ditahan untuk pembeli lain. Kalau pembeli tersebut batal, lot kembali tersedia. Chat admin untuk masuk daftar tunggu.",
        ],
      },
    ],
  },
  {
    id: "pengiriman",
    title: "Pengiriman",
    items: [
      {
        q: "Kartu dikirim dari mana?",
        a: [`Semua kartu dikirim dari ${site.city} ke seluruh Indonesia.`],
      },
      {
        q: "Ekspedisi apa yang dipakai?",
        a: [
          "JNE, J&T, atau SiCepat, dan kamu boleh memilih. Tulis pilihanmu di kolom catatan slip booking; kalau kosong, admin memilih yang paling aman dan cepat ke kotamu.",
          `Untuk area ${site.city}, bisa juga kurir instan (GoSend / GrabExpress) dengan ongkir sesuai aplikasi.`,
        ],
      },
      {
        q: "Berapa ongkos kirimnya?",
        a: [
          "Ongkir dihitung admin berdasarkan kota dan alamat di slip booking, lalu diinformasikan di WhatsApp sebelum kamu membayar.",
        ],
      },
      {
        q: "Bagaimana kartu dikemas?",
        a: [
          "Kartu raw: penny sleeve, toploader, lalu diapit karton tebal supaya tidak tertekuk, dibungkus bubble wrap, dan dimasukkan ke kardus.",
          "Kartu graded: slab dibungkus bubble wrap berlapis dan dikirim dalam kardus. Produk sealed tetap dalam plastik segel pabrik, ditambah bubble wrap dan kardus.",
        ],
      },
      {
        q: "Bisa COD atau ketemuan?",
        a: [
          `Bisa, untuk area ${site.city}. Pilih COD / ketemuan di slip booking, lalu lokasi dan waktunya disepakati di WhatsApp.`,
        ],
      },
      {
        q: "Apakah pengiriman diasuransikan?",
        a: [
          "Asuransi wajib untuk paket bernilai di atas Rp1.000.000 dan opsional untuk paket di bawahnya. Biayanya mengikuti tarif ekspedisi dan diinformasikan bersama ongkir sebelum kamu membayar.",
          "Tanpa asuransi, kerusakan atau kehilangan oleh ekspedisi tidak bisa diganti penuh.",
        ],
      },
    ],
  },
  {
    id: "keaslian",
    title: "Keaslian & kondisi",
    items: [
      {
        q: "Apakah semua kartu original?",
        a: [
          "Ya. Setiap kartu dicek manual satu per satu sebelum masuk katalog.",
          "Garansi keaslian: kalau kartu terbukti tidak original, uang kembali 100% termasuk ongkir. Kartunya dikembalikan dalam kondisi seperti saat diterima.",
        ],
      },
      {
        q: "Apa arti NM, LP, PSA 8, dan label kondisi lainnya?",
        a: [
          "Label kondisi menunjukkan seberapa mulus kartunya. Lihat panduan lengkap di bawah halaman ini.",
        ],
        link: { href: "#kondisi", label: "Lihat panduan kondisi" },
      },
      {
        q: "Apakah foto di katalog adalah kartu yang dijual?",
        a: [
          "Ya, foto di halaman lot adalah kartu yang akan kamu terima, bukan foto contoh. Klik fotonya untuk memperbesar dan melihat sudut serta permukaan kartu.",
          "Butuh foto atau video tambahan? Tulis di kolom catatan slip booking, atau tanya admin.",
        ],
      },
      {
        q: "Bagaimana cara mengecek kartu graded?",
        a: [
          "Kartu graded dinilai lembaga independen (PSA, BGS, atau CGC) dan disegel dalam slab bernomor. Nomor sertifikat bisa dicek di situs resmi lembaga tersebut. Nomor cert tiap lot tertera di halaman detailnya, atau tanyakan ke admin.",
        ],
      },
    ],
  },
  {
    id: "retur",
    title: "Retur & komplain",
    items: [
      {
        q: "Bagaimana kalau kartu rusak saat pengiriman?",
        a: [
          "Rekam video unboxing tanpa jeda, mulai dari paket yang masih tersegel sampai kartu terlihat jelas. Video ini syarat klaim.",
          "Laporkan ke admin di WhatsApp maksimal 1x24 jam setelah paket diterima, sertakan video dan foto kerusakan. Admin membantu proses klaim ke ekspedisi (dan asuransi, kalau dipakai).",
        ],
      },
      {
        q: "Apakah bisa retur atau tukar?",
        a: [
          "Retur hanya berlaku kalau kartu tidak sesuai foto atau deskripsi kondisi di katalog, dilaporkan maksimal 1x24 jam setelah diterima dengan video unboxing.",
          "Retur yang disetujui: uang kembali penuh atau tukar dengan lot lain, ongkir retur ditanggung toko. Retur karena berubah pikiran tidak bisa diterima.",
        ],
      },
    ],
  },
];

/** Panduan kondisi kartu mentah (raw), dari yang terbaik. */
export const RAW_CONDITIONS = [
  {
    code: "NM",
    name: "Near Mint",
    desc: "Nyaris sempurna. Paling banyak goresan halus atau titik putih kecil di tepi yang baru terlihat dari dekat.",
  },
  {
    code: "LP",
    name: "Lightly Played",
    desc: "Pemakaian ringan. Ada sedikit putih di tepi atau sudut, atau goresan tipis di permukaan. Tidak ada lipatan.",
  },
  {
    code: "MP",
    name: "Moderately Played",
    desc: "Pemakaian sedang. Putih di tepi dan sudut terlihat jelas, permukaan tergores, mungkin sedikit melengkung.",
  },
  {
    code: "HP",
    name: "Heavily Played",
    desc: "Pemakaian berat. Tepi aus, goresan banyak, bisa ada lipatan kecil. Masih utuh dan bisa dipajang.",
  },
  {
    code: "DMG",
    name: "Damaged",
    desc: "Rusak: sobek, lipatan besar, bekas air, atau coretan. Biasanya untuk kartu langka yang sulit dicari.",
  },
];

/** Skala nilai lembaga grading yang paling sering ditemui. */
export const GRADED_SCALE = [
  {
    grade: "10",
    psa: "Gem Mint",
    bgs: "Pristine (10) · Gem Mint (9.5)",
    cgc: "Pristine / Gem Mint",
  },
  { grade: "9", psa: "Mint", bgs: "Mint", cgc: "Mint" },
  { grade: "8", psa: "NM-MT", bgs: "NM-MT", cgc: "NM/Mint" },
  { grade: "7", psa: "NM", bgs: "Near Mint", cgc: "Near Mint" },
  {
    grade: "≤6",
    psa: "EX-MT ke bawah",
    bgs: "EX-MT ke bawah",
    cgc: "EX/NM ke bawah",
  },
];

export function isFilled(item: FaqItem): boolean {
  return !item.a.some((p) => PLACEHOLDER.test(p));
}
