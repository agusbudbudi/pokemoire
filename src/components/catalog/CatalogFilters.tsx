import { listCards } from "@/lib/catalog";
import { parseCatalogQuery } from "@/lib/catalog/query";
import { FilterSidebar } from "./FilterSidebar";

type RawParams = Record<string, string | string[] | undefined>;

/** Ambil jumlah per opsi filter di server, lalu render sidebar (client). */
export async function CatalogFilters({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const query = parseCatalogQuery(await searchParams);
  // query sama dengan CatalogResults -> kena cache yang sama
  const { facets } = await listCards(query);
  return <FilterSidebar facets={facets} />;
}
