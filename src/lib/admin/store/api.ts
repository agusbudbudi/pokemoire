import "server-only";
import type { Card } from "@/lib/catalog/types";
import { type AdminCardStore, ConflictError, NotFoundError } from "./types";

/**
 * CATALOG_SOURCE=api: admin menulis ke backend terpisah.
 * Endpoint: bagian "Endpoint admin" di docs/API_CONTRACT.md.
 * Kunci: ADMIN_API_KEY (fallback CATALOG_API_KEY).
 */
function baseUrl(): string {
  const url = process.env.CATALOG_API_URL;
  if (!url) throw new Error("CATALOG_API_URL belum di-set");
  return url.replace(/\/+$/, "");
}

/** Panggilan ke endpoint admin backend (dipakai store lot & event). */
export async function adminApiCall<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const key = process.env.ADMIN_API_KEY ?? process.env.CATALOG_API_KEY;
  if (key) headers.Authorization = `Bearer ${key}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const res = await fetch(`${baseUrl()}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (res.status === 404) throw new NotFoundError(path, "Data");
  if (res.status === 409) {
    const err = (await res.json().catch(() => ({}))) as {
      field?: "slug" | "lotNumber";
      message?: string;
    };
    throw new ConflictError(
      err.field ?? "slug",
      err.message ?? "Data bentrok dengan lot lain",
    );
  }
  if (!res.ok)
    throw new Error(`Admin API ${res.status} pada ${method} ${path}`);
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

const id = (v: string) => encodeURIComponent(v);

export const apiStore: AdminCardStore = {
  writable: true,
  list: () => adminApiCall<Card[]>("GET", "/admin/cards"),
  async get(cardId) {
    try {
      return await adminApiCall<Card>("GET", `/admin/cards/${id(cardId)}`);
    } catch (err) {
      if (err instanceof NotFoundError) return null;
      throw err;
    }
  },
  create: (input) => adminApiCall<Card>("POST", "/admin/cards", input),
  update: (cardId, input) =>
    adminApiCall<Card>("PUT", `/admin/cards/${id(cardId)}`, input),
  setStatus: (cardId, status) =>
    adminApiCall<Card>("PATCH", `/admin/cards/${id(cardId)}`, { status }),
  remove: (cardId) => adminApiCall<void>("DELETE", `/admin/cards/${id(cardId)}`),
};
