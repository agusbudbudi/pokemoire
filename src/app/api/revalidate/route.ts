import { revalidateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { EVENTS_TAG } from "@/lib/events";

const TAGS = new Set([CATALOG_TAG, EVENTS_TAG]);

/**
 * Dipanggil backend admin setiap kali katalog berubah (phase 2).
 *
 *   POST /api/revalidate
 *   Authorization: Bearer <REVALIDATE_SECRET>
 *   body (opsional): { "slug": "lot-001-..." } atau { "tag": "events" }
 *
 * Kosong: seluruh katalog di-refresh. slug: hanya lot itu. tag: "catalog" | "events".
 */
export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let target = CATALOG_TAG;
  try {
    const body = (await request.json()) as { slug?: unknown; tag?: unknown };
    if (typeof body.slug === "string" && body.slug)
      target = `card:${body.slug}`;
    else if (typeof body.tag === "string") {
      if (!TAGS.has(body.tag))
        return Response.json(
          { ok: false, error: "tag tidak dikenal" },
          { status: 400 },
        );
      target = body.tag;
    }
  } catch {
    // body kosong = refresh katalog
  }

  revalidateTag(target, "max");
  return Response.json({ ok: true, revalidated: target });
}
