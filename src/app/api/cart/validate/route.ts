import { getCardsByIds } from "@/lib/catalog";
import type { CartFreshMap } from "@/lib/cart/types";

const MAX_IDS = 50;

/**
 * Cek ulang isi keranjang terhadap data katalog terbaru.
 *
 *   POST /api/cart/validate   { "ids": ["c_001", "c_010"] }
 *   -> { "items": { "c_001": { status, price, stock }, "c_999": null } }
 *
 * null = lot sudah tidak ada / disembunyikan.
 */
export async function POST(request: Request) {
  let ids: string[];
  try {
    const body = (await request.json()) as { ids?: unknown };
    if (!Array.isArray(body.ids)) throw new Error();
    ids = Array.from(
      new Set(
        body.ids.filter(
          (x): x is string => typeof x === "string" && x.length <= 64,
        ),
      ),
    );
  } catch {
    return Response.json(
      { error: "body harus { ids: string[] }" },
      { status: 400 },
    );
  }
  if (ids.length > MAX_IDS)
    return Response.json({ error: `maksimal ${MAX_IDS} id` }, { status: 400 });

  const cards = await getCardsByIds(ids);
  const byId = new Map(cards.map((c) => [c.id, c]));
  const items: CartFreshMap = {};
  for (const id of ids) {
    const c = byId.get(id);
    items[id] = c ? { status: c.status, price: c.price, stock: c.stock } : null;
  }
  return Response.json({ items }, { headers: { "Cache-Control": "no-store" } });
}
