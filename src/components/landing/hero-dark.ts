/** Atribut di <html> saat hero gelap tampil (dipakai CSS header transparan). */
export const HERO_DARK_ATTR = "data-hero-dark";

/** Path yang punya hero gelap. Tambahkan di sini kalau halaman lain memakai <Hero>. */
export const HERO_DARK_PATHS = ["/"];

/**
 * Script awal (root layout, next/script beforeInteractive): pasang atribut
 * sebelum paint pertama saat halaman ber-hero dibuka langsung, supaya header
 * tidak berkedip dari solid ke transparan. Navigasi di browser ditangani
 * useEffect di HeroDarkMarker.
 */
export const heroDarkInitScript = `(function(){var p=${JSON.stringify(
  HERO_DARK_PATHS,
)};if(p.indexOf(location.pathname)>-1)document.documentElement.setAttribute(${JSON.stringify(
  HERO_DARK_ATTR,
)},"")})();`;
